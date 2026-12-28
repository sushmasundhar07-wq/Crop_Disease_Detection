
import os
import sys
import json
import asyncio
import tempfile
from pathlib import Path
from datetime import datetime, timezone
from io import BytesIO

# ---------------------------------------------------------
# PROJECT PATHS
# ---------------------------------------------------------

BACKEND_DIR = Path(__file__).resolve().parent
PROJECT_DIR = BACKEND_DIR.parent

if str(PROJECT_DIR) not in sys.path:
    sys.path.insert(0, str(PROJECT_DIR))

FRONTEND_DIR = PROJECT_DIR / "frontend"
DATABASE_PATH = BACKEND_DIR / "crop_disease_users.db"

# ---------------------------------------------------------
# THIRD-PARTY IMPORTS
# ---------------------------------------------------------

from flask import (
    Flask,
    request,
    jsonify,
    send_from_directory,
    send_file,
)
from flask_sqlalchemy import SQLAlchemy
from flask_login import (
    LoginManager,
    UserMixin,
    login_user,
    logout_user,
    current_user,
)
from werkzeug.security import (
    generate_password_hash,
    check_password_hash,
)
from werkzeug.utils import secure_filename

from PIL import Image, UnidentifiedImageError

# ---------------------------------------------------------
# PROJECT IMPORTS
# ---------------------------------------------------------

from src.pipeline import CropDiseasePipeline

# ---------------------------------------------------------
# OPTIONAL FEATURES
# ---------------------------------------------------------

try:
    from deep_translator import GoogleTranslator
except ImportError:
    GoogleTranslator = None

try:
    import edge_tts
except ImportError:
    edge_tts = None

# ---------------------------------------------------------
# FLASK CONFIGURATION
# ---------------------------------------------------------

app = Flask(__name__, static_folder=None)

app.config["SECRET_KEY"] = os.environ.get(
    "CROPCARE_SECRET_KEY",
    "change-this-secret-before-public-deployment",
)

app.config["SQLALCHEMY_DATABASE_URI"] = (
    "sqlite:///" + DATABASE_PATH.as_posix()
)

app.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = False
app.config["MAX_CONTENT_LENGTH"] = 10 * 1024 * 1024

app.config["SESSION_COOKIE_HTTPONLY"] = True
app.config["SESSION_COOKIE_SAMESITE"] = "Lax"
app.config["SESSION_COOKIE_SECURE"] = (
    os.environ.get("COOKIE_SECURE", "false").lower() == "true"
)

db = SQLAlchemy(app)

login_manager = LoginManager()
login_manager.init_app(app)

# ---------------------------------------------------------
# LANGUAGE CONFIGURATION
# ---------------------------------------------------------

LANGUAGES = {
    "en": "English",
    "ta": "Tamil",
    "hi": "Hindi",
    "te": "Telugu",
    "ml": "Malayalam",
    "kn": "Kannada",
    "ja": "Japanese",
    "zh": "Chinese",
    "ms": "Malay",
}

LANGUAGE_CODES = {
    "en": "en",
    "ta": "ta",
    "hi": "hi",
    "te": "te",
    "ml": "ml",
    "kn": "kn",
    "ja": "ja",
    "zh": "zh-CN",
    "ms": "ms",
}

VOICE_LOCALES = {
    "en": "en-US",
    "ta": "ta-IN",
    "hi": "hi-IN",
    "te": "te-IN",
    "ml": "ml-IN",
    "kn": "kn-IN",
    "ja": "ja-JP",
    "zh": "zh-CN",
    "ms": "ms-MY",
}

VOICE_NAMES = {
    "en": "en-US-AriaNeural",
    "ta": "ta-IN-PallaviNeural",
    "hi": "hi-IN-SwaraNeural",
    "te": "te-IN-ShrutiNeural",
    "ml": "ml-IN-SobhanaNeural",
    "kn": "kn-IN-SapnaNeural",
    "ja": "ja-JP-NanamiNeural",
    "zh": "zh-CN-XiaoxiaoNeural",
    "ms": "ms-MY-YasminNeural",
}

ALLOWED_EXTENSIONS = {"jpg", "jpeg", "png"}

# ---------------------------------------------------------
# DATABASE MODELS
# Keep the existing table and column names.
# ---------------------------------------------------------

class User(UserMixin, db.Model):
    id = db.Column(db.Integer, primary_key=True)

    full_name = db.Column(
        db.String(120),
        nullable=False,
    )

    email = db.Column(
        db.String(255),
        unique=True,
        nullable=False,
        index=True,
    )

    password_hash = db.Column(
        db.String(255),
        nullable=False,
    )

    preferred_language = db.Column(
        db.String(10),
        nullable=False,
        default="en",
    )

    created_at = db.Column(
        db.DateTime,
        default=datetime.utcnow,
    )

    predictions = db.relationship(
        "PredictionHistory",
        backref="user",
        lazy=True,
        cascade="all, delete-orphan",
    )

    def set_password(self, password):
        self.password_hash = generate_password_hash(password)

    def check_password(self, password):
        return check_password_hash(
            self.password_hash,
            password,
        )


class PredictionHistory(db.Model):
    id = db.Column(db.Integer, primary_key=True)

    user_id = db.Column(
        db.Integer,
        db.ForeignKey("user.id"),
        nullable=False,
        index=True,
    )

    disease = db.Column(
        db.String(150),
        nullable=False,
    )

    confidence = db.Column(
        db.Float,
        nullable=False,
    )

    result_json = db.Column(
        db.Text,
        nullable=False,
    )

    is_priority = db.Column(
        db.Boolean,
        nullable=False,
        default=False,
    )

    is_treated = db.Column(
        db.Boolean,
        nullable=False,
        default=False,
    )

    created_at = db.Column(
        db.DateTime,
        default=datetime.utcnow,
    )


# ---------------------------------------------------------
# DATABASE INITIALIZATION AND SAFE MIGRATION
# ---------------------------------------------------------

def initialize_database():
    with app.app_context():
        db.create_all()

        # Add status columns if an older database lacks them.
        inspector = db.inspect(db.engine)

        if "prediction_history" in inspector.get_table_names():
            columns = {
                column["name"]
                for column in inspector.get_columns(
                    "prediction_history"
                )
            }

            with db.engine.begin() as connection:
                if "is_priority" not in columns:
                    connection.exec_driver_sql(
                        "ALTER TABLE prediction_history "
                        "ADD COLUMN is_priority BOOLEAN "
                        "NOT NULL DEFAULT 0"
                    )

                if "is_treated" not in columns:
                    connection.exec_driver_sql(
                        "ALTER TABLE prediction_history "
                        "ADD COLUMN is_treated BOOLEAN "
                        "NOT NULL DEFAULT 0"
                    )


@login_manager.user_loader
def load_user(user_id):
    try:
        return db.session.get(User, int(user_id))
    except (TypeError, ValueError):
        return None


# ---------------------------------------------------------
# MODEL INITIALIZATION
# ---------------------------------------------------------

pipeline = None
pipeline_error = None

try:
    pipeline = CropDiseasePipeline()
    print("Crop disease prediction pipeline loaded.")
except Exception as error:
    pipeline_error = str(error)
    print("Pipeline initialization failed:", pipeline_error)


# ---------------------------------------------------------
# GENERAL HELPERS
# ---------------------------------------------------------

def api_error(message, status=400):
    return jsonify({
        "success": False,
        "message": message,
    }), status


def authenticated_api():
    if not current_user.is_authenticated:
        return api_error(
            "Please log in to continue.",
            401,
        )
    return None


def allowed_file(filename):
    return (
        "." in filename
        and filename.rsplit(".", 1)[1].lower()
        in ALLOWED_EXTENSIONS
    )


def get_number(form, key, default):
    raw_value = form.get(key, default)

    try:
        value = float(raw_value)
    except (TypeError, ValueError):
        raise ValueError(
            f"{key.replace('_', ' ').capitalize()} must be numeric."
        )

    if not (float("-inf") < value < float("inf")):
        raise ValueError(
            f"{key.replace('_', ' ').capitalize()} is invalid."
        )

    return value


def json_safe(value):
    if isinstance(value, dict):
        return {
            str(key): json_safe(item)
            for key, item in value.items()
        }

    if isinstance(value, (list, tuple)):
        return [json_safe(item) for item in value]

    if hasattr(value, "item"):
        try:
            return value.item()
        except (ValueError, TypeError):
            pass

    if isinstance(value, datetime):
        return value.isoformat()

    return value


def get_crop_name(disease):
    if "___" in disease:
        return disease.split("___", 1)[0].replace("_", " ")

    return "Unknown"


def serialize_prediction(record):
    try:
        result = json.loads(record.result_json)
    except (TypeError, json.JSONDecodeError):
        result = {}

    return {
        "id": record.id,
        "prediction_id": record.id,
        "disease": record.disease,
        "confidence": record.confidence,
        "result": result,
        "result_json": record.result_json,
        "is_priority": bool(record.is_priority),
        "is_treated": bool(record.is_treated),
        "created_at": (
            record.created_at.isoformat()
            if record.created_at
            else None
        ),
    }


def get_owned_prediction(prediction_id):
    try:
        prediction_id = int(prediction_id)
    except (TypeError, ValueError):
        return None

    return PredictionHistory.query.filter_by(
        id=prediction_id,
        user_id=current_user.id,
    ).first()


# ---------------------------------------------------------
# FRONTEND ROUTES
# ---------------------------------------------------------

@app.route("/")
@app.route("/login")
@app.route("/register")
def index():
    return send_from_directory(
        FRONTEND_DIR,
        "index.html",
    )


@app.route("/dashboard")
def dashboard():
    if not current_user.is_authenticated:
        return send_from_directory(
            FRONTEND_DIR,
            "index.html",
        )

    return send_from_directory(
        FRONTEND_DIR,
        "index.html",
    )


@app.route("/style.css")
def stylesheet():
    return send_from_directory(
        FRONTEND_DIR,
        "style.css",
    )


@app.route("/script.js")
def javascript():
    return send_from_directory(
        FRONTEND_DIR,
        "script.js",
    )


# ---------------------------------------------------------
# REGISTRATION
# ---------------------------------------------------------

@app.route("/api/register", methods=["POST"])
def register():
    data = request.get_json(silent=True) or {}

    full_name = str(
        data.get("name", data.get("full_name", ""))
    ).strip()

    email = str(data.get("email", "")).strip().lower()
    password = str(data.get("password", ""))
    language = str(
    data.get(
        "preferred_language",
        data.get("language", "en")
    )
).strip()

    if not full_name:
        return api_error("Please enter your full name.")

    if len(full_name) > 120:
        return api_error("Your name is too long.")

    if not email or "@" not in email:
        return api_error("Please enter a valid email address.")

    if len(email) > 255:
        return api_error("Email address is too long.")

    if len(password) < 8:
        return api_error(
            "Password must contain at least 8 characters."
        )

    if language not in LANGUAGES:
        language = "en"

    existing_user = User.query.filter_by(email=email).first()

    if existing_user:
        return api_error(
            "An account with this email already exists.",
            409,
        )

    user = User(
        full_name=full_name,
        email=email,
        preferred_language=language,
    )

    user.set_password(password)

    try:
        db.session.add(user)
        db.session.commit()

        login_user(user)

        return jsonify({
            "success": True,
            "message": "Account created successfully.",
            "user": {
                "id": user.id,
                "name": user.full_name,
                "full_name": user.full_name,
                "email": user.email,
                "preferred_language": user.preferred_language,
            },
        })

    except Exception:
        db.session.rollback()
        app.logger.exception("Registration failed.")
        return api_error(
            "Could not create your account. Please try again.",
            500,
        )


# ---------------------------------------------------------
# LOGIN
# ---------------------------------------------------------

@app.route("/api/login", methods=["POST"])
def login():
    data = request.get_json(silent=True) or {}

    email = str(data.get("email", "")).strip().lower()
    password = str(data.get("password", ""))

    if not email or not password:
        return api_error(
            "Please enter your email and password."
        )

    user = User.query.filter_by(email=email).first()

    if user is None or not user.check_password(password):
        return api_error(
            "Incorrect email or password.",
            401,
        )

    login_user(user)

    return jsonify({
        "success": True,
        "message": "Login successful.",
        "user": {
            "id": user.id,
            "name": user.full_name,
            "full_name": user.full_name,
            "email": user.email,
            "preferred_language": user.preferred_language,
        },
    })


# ---------------------------------------------------------
# LOGOUT
# ---------------------------------------------------------

@app.route("/api/logout", methods=["POST"])
def logout():
    if current_user.is_authenticated:
        logout_user()

    return jsonify({
        "success": True,
        "message": "Logged out successfully.",
    })


# ---------------------------------------------------------
# CURRENT SESSION
# ---------------------------------------------------------

@app.route("/api/me", methods=["GET"])
def current_session():
    if not current_user.is_authenticated:
        return jsonify({
            "success": True,
            "authenticated": False,
            "user": None,
        })

    return jsonify({
        "success": True,
        "authenticated": True,
        "user": {
            "id": current_user.id,
            "name": current_user.full_name,
            "full_name": current_user.full_name,
            "email": current_user.email,
            "preferred_language": (
                current_user.preferred_language
            ),
        },
    })


# ---------------------------------------------------------
# CHANGE PREFERRED LANGUAGE
# ---------------------------------------------------------

@app.route("/api/language", methods=["POST"])
def change_language():
    auth_error = authenticated_api()
    if auth_error:
        return auth_error

    data = request.get_json(silent=True) or {}
    language = str(data.get("language", "")).strip()

    if language not in LANGUAGES:
        return api_error("Unsupported language.")

    current_user.preferred_language = language
    db.session.commit()

    return jsonify({
        "success": True,
        "language": language,
        "message": "Language preference updated.",
    })


# ---------------------------------------------------------
# TEXT TRANSLATION API
# ---------------------------------------------------------

@app.route("/api/translate", methods=["POST"])
def translate_text():
    auth_error = authenticated_api()
    if auth_error:
        return auth_error

    data = request.get_json(silent=True) or {}

    text = str(data.get("text", "")).strip()
    language = str(
        data.get(
            "language",
            current_user.preferred_language,
        )
    ).strip()

    if not text:
        return api_error("No text was provided.")

    if len(text) > 5000:
        return api_error("Text is too long to translate.")

    if language not in LANGUAGES:
        return api_error("Unsupported language.")

    if language == "en":
        return jsonify({
            "success": True,
            "translated_text": text,
        })

    if GoogleTranslator is None:
        return api_error(
            "Translation service is unavailable.",
            503,
        )

    try:
        translated = GoogleTranslator(
            source="auto",
            target=LANGUAGE_CODES[language],
        ).translate(text)

        return jsonify({
            "success": True,
            "translated_text": translated or text,
        })

    except Exception:
        app.logger.exception("Translation failed.")
        return api_error(
            "Translation is temporarily unavailable.",
            503,
        )


# ---------------------------------------------------------
# TEXT-TO-SPEECH API
# ---------------------------------------------------------

@app.route("/api/speech", methods=["POST"])
def speech():
    auth_error = authenticated_api()
    if auth_error:
        return auth_error

    if edge_tts is None:
        return api_error(
            "Speech service is unavailable.",
            503,
        )

    data = request.get_json(silent=True) or {}

    text = str(data.get("text", "")).strip()
    language = str(
        data.get(
            "language",
            current_user.preferred_language,
        )
    ).strip()

    if not text:
        return api_error("No speech text was provided.")

    if len(text) > 3000:
        return api_error("Speech text is too long.")

    if language not in LANGUAGES:
        language = "en"

    async def generate_audio():
        communicator = edge_tts.Communicate(
            text,
            VOICE_NAMES[language],
        )

        audio_data = bytearray()

        async for chunk in communicator.stream():
            if chunk["type"] == "audio":
                audio_data.extend(chunk["data"])

        return bytes(audio_data)

    try:
        audio_bytes = asyncio.run(generate_audio())

        if not audio_bytes:
            return api_error(
                "Could not generate speech.",
                503,
            )

        return send_file(
            BytesIO(audio_bytes),
            mimetype="audio/mpeg",
            as_attachment=False,
            download_name="cropcare_speech.mp3",
        )

    except Exception:
        app.logger.exception("Speech generation failed.")
        return api_error(
            "Speech generation is temporarily unavailable.",
            503,
        )


# ---------------------------------------------------------
# CROP IMAGE PREDICTION
# ---------------------------------------------------------

@app.route("/predict", methods=["POST"])
def predict():
    auth_error = authenticated_api()
    if auth_error:
        return auth_error

    if pipeline is None:
        return api_error(
            "The prediction model could not be loaded: "
            + str(pipeline_error),
            503,
        )

    if "image" not in request.files:
        return api_error("Please select a crop image.")

    uploaded_file = request.files["image"]

    if not uploaded_file or not uploaded_file.filename:
        return api_error("Please select an image.")

    filename = secure_filename(uploaded_file.filename)

    if not allowed_file(filename):
        return api_error(
            "Only JPG, JPEG, and PNG images are supported."
        )

    try:
        field_area = get_number(
            request.form,
            "field_area_acres",
            1,
        )

        expected_yield = get_number(
            request.form,
            "expected_yield_per_acre",
            1000,
        )

        crop_price = get_number(
            request.form,
            "crop_price_per_kg",
            20,
        )

        humidity = get_number(
            request.form,
            "humidity_percent",
            60,
        )

        nearby_fields = get_number(
            request.form,
            "nearby_infected_fields",
            0,
        )

        if field_area <= 0:
            raise ValueError("Field area must be greater than zero.")

        if expected_yield < 0 or crop_price < 0:
            raise ValueError(
                "Yield and crop price cannot be negative."
            )

        if not 0 <= humidity <= 100:
            raise ValueError(
                "Humidity must be between 0 and 100."
            )

        if (
            nearby_fields < 0
            or not nearby_fields.is_integer()
        ):
            raise ValueError(
                "Nearby infected fields must be a non-negative whole number."
            )

        # Verify the uploaded file is a real image.
        image_bytes = uploaded_file.read()

        if not image_bytes:
            return api_error("The uploaded image is empty.")

        if len(image_bytes) > 10 * 1024 * 1024:
            return api_error(
                "Image size must not exceed 10 MB."
            )

        try:
            image = Image.open(BytesIO(image_bytes))
            image.verify()

            image = Image.open(BytesIO(image_bytes))
            image.load()
            image = image.convert("RGB")

        except (UnidentifiedImageError, OSError, ValueError):
            return api_error(
                "The uploaded file is not a valid image."
            )

        # Run the existing trained model and analysis pipeline.
        analysis = pipeline.analyze(
            image=image,
            field_area_acres=field_area,
            expected_yield_per_acre=expected_yield,
            crop_price_per_kg=crop_price,
            humidity_percent=humidity,
            nearby_infected_fields=int(nearby_fields),
        )

        analysis = json_safe(analysis)

        disease = str(
            analysis.get("disease", "Unknown")
        )

        confidence = float(
            analysis.get("confidence", 0)
        )

        if not 0 <= confidence <= 100:
            return api_error(
                "The model returned an invalid confidence value.",
                500,
            )

        analysis["crop"] = get_crop_name(disease)

        record = PredictionHistory(
            user_id=current_user.id,
            disease=disease,
            confidence=confidence,
            result_json=json.dumps(
                analysis,
                ensure_ascii=False,
            ),
            is_priority=False,
            is_treated=False,
        )

        db.session.add(record)
        db.session.commit()

        return jsonify({
            "success": True,
            "message": "Crop analysis completed.",
            "prediction_id": record.id,
            "result": analysis,
        })

    except ValueError as error:
        db.session.rollback()
        return api_error(str(error))

    except Exception:
        db.session.rollback()
        app.logger.exception("Crop prediction failed.")

        return api_error(
            "An error occurred while analyzing the image. "
            "Please try again.",
            500,
        )


# ---------------------------------------------------------
# GET PREDICTION HISTORY
# ---------------------------------------------------------

@app.route("/api/predictions", methods=["GET"])
def get_predictions():
    auth_error = authenticated_api()
    if auth_error:
        return auth_error

    records = (
        PredictionHistory.query
        .filter_by(user_id=current_user.id)
        .order_by(PredictionHistory.created_at.desc())
        .all()
    )

    predictions = [
        serialize_prediction(record)
        for record in records
    ]

    return jsonify({
        "success": True,
        "predictions": predictions,
        "history": predictions,
    })


# ---------------------------------------------------------
# GET ONE PREDICTION
# ---------------------------------------------------------

@app.route(
    "/api/predictions/<int:prediction_id>",
    methods=["GET"],
)
def get_prediction(prediction_id):
    auth_error = authenticated_api()
    if auth_error:
        return auth_error

    record = get_owned_prediction(prediction_id)

    if record is None:
        return api_error("Prediction not found.", 404)

    return jsonify({
        "success": True,
        "prediction": serialize_prediction(record),
    })


# ---------------------------------------------------------
# DELETE A PREDICTION
# ---------------------------------------------------------

@app.route(
    "/api/predictions/<int:prediction_id>",
    methods=["DELETE"],
)
def delete_prediction(prediction_id):
    auth_error = authenticated_api()
    if auth_error:
        return auth_error

    record = get_owned_prediction(prediction_id)

    if record is None:
        return api_error("Prediction not found.", 404)

    try:
        db.session.delete(record)
        db.session.commit()

        return jsonify({
            "success": True,
            "message": "Prediction deleted successfully.",
        })

    except Exception:
        db.session.rollback()
        app.logger.exception("Prediction deletion failed.")
        return api_error(
            "Could not delete this prediction.",
            500,
        )


# ---------------------------------------------------------
# UPDATE PRIORITY STATUS
# ---------------------------------------------------------

@app.route(
    "/api/predictions/<int:prediction_id>/priority",
    methods=["POST", "PATCH"],
)
def update_priority(prediction_id):
    auth_error = authenticated_api()
    if auth_error:
        return auth_error

    record = get_owned_prediction(prediction_id)

    if record is None:
        return api_error("Prediction not found.", 404)

    data = request.get_json(silent=True) or {}

    value = data.get("value", True)

    if not isinstance(value, bool):
        return api_error("Priority value must be true or false.")

    record.is_priority = value
    db.session.commit()

    return jsonify({
        "success": True,
        "is_priority": record.is_priority,
        "message": "Priority status updated.",
    })


# ---------------------------------------------------------
# UPDATE TREATED STATUS
# ---------------------------------------------------------

@app.route(
    "/api/predictions/<int:prediction_id>/treated",
    methods=["POST", "PATCH"],
)
def update_treated(prediction_id):
    auth_error = authenticated_api()
    if auth_error:
        return auth_error

    record = get_owned_prediction(prediction_id)

    if record is None:
        return api_error("Prediction not found.", 404)

    data = request.get_json(silent=True) or {}

    value = data.get("value", True)

    if not isinstance(value, bool):
        return api_error("Treated value must be true or false.")

    record.is_treated = value
    db.session.commit()

    return jsonify({
        "success": True,
        "is_treated": record.is_treated,
        "message": "Treatment status updated.",
    })


# ---------------------------------------------------------
# HEALTH CHECK
# ---------------------------------------------------------

@app.route("/health", methods=["GET"])
def health():
    return jsonify({
        "success": True,
        "application": "CropCare",
        "status": "running",
        "model_loaded": pipeline is not None,
        "model_error": pipeline_error,
    })


# ---------------------------------------------------------
# ERROR HANDLERS
# ---------------------------------------------------------

@app.errorhandler(404)
def not_found(error):
    if request.path.startswith("/api/") or request.path == "/predict":
        return api_error("Requested resource was not found.", 404)

    return "Page not found.", 404


@app.errorhandler(413)
def file_too_large(error):
    return api_error(
        "Uploaded file is too large. Maximum size is 10 MB.",
        413,
    )


@app.errorhandler(500)
def internal_error(error):
    db.session.rollback()
    app.logger.exception("Internal server error.")
    return api_error(
        "An unexpected server error occurred.",
        500,
    )


# ---------------------------------------------------------
# APPLICATION STARTUP
# ---------------------------------------------------------

initialize_database()


if __name__ == "__main__":
    print("=" * 55)
    print("CropCare - Crop Disease Detection")
    print("=" * 55)
    print("Project directory:", PROJECT_DIR)
    print("Database:", DATABASE_PATH)
    print("Frontend directory:", FRONTEND_DIR)
    print("Model loaded:", pipeline is not None)

    if pipeline_error:
        print("Model loading error:", pipeline_error)

    print("Open: http://127.0.0.1:5000")

    app.run(
        host="127.0.0.1",
        port=5000,
        debug=False,
    )
