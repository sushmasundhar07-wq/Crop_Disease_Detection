
import json

from PIL import Image

from src.config import (
    DEVICE,
    MODEL_PATH,
    CLASS_NAMES_PATH
)

from src.preprocessing import get_validation_transform
from src.classifier import CropDiseaseClassifier
from src.severity import estimate_severity
from src.loss_model import estimate_loss
from src.spread_risk import estimate_spread_risk


class CropDiseasePipeline:

    def __init__(self):

        if not MODEL_PATH.exists():
            raise FileNotFoundError(
                f"Model not found:\n{MODEL_PATH}\n\n"
                "Please check your trained model."
            )

        if not CLASS_NAMES_PATH.exists():
            raise FileNotFoundError(
                f"Class names not found:\n{CLASS_NAMES_PATH}"
            )

        with open(
            CLASS_NAMES_PATH,
            "r",
            encoding="utf-8"
        ) as file:
            self.class_names = json.load(file)

        self.classifier = CropDiseaseClassifier(
            num_classes=len(self.class_names),
            device=DEVICE
        )

        self.classifier.load_weights(MODEL_PATH)

        self.transform = get_validation_transform()

    # ==========================================
    # DISEASE PREDICTION
    # ==========================================

    def predict_disease(self, image):

        if not isinstance(image, Image.Image):
            image = Image.fromarray(image)

        image = image.convert("RGB")

        image_tensor = self.transform(image).unsqueeze(0)

        disease, confidence = self.classifier.predict(
            image_tensor,
            self.class_names
        )

        return disease, confidence

    # ==========================================
    # URGENCY ESTIMATION
    # ==========================================

    def estimate_urgency(
        self,
        disease,
        severity,
        spread_risk_level
    ):

        disease_text = str(disease).lower()
        severity_text = str(severity).lower()
        spread_text = str(spread_risk_level).lower()

        # Healthy crops do not require disease treatment.
        if "healthy" in disease_text or severity_text == "healthy":
            return {
                "urgency": "Low",
                "urgency_reason": (
                    "The crop was classified as healthy. "
                    "Continue regular monitoring."
                )
            }

        # High urgency
        if (
            severity_text == "severe"
            or spread_text in ["high", "very high", "critical"]
        ):
            return {
                "urgency": "Critical",
                "urgency_reason": (
                    "Severe symptoms or high spread risk were detected. "
                    "Arrange prompt assessment by an agricultural expert."
                )
            }

        # Medium urgency
        elif (
            severity_text == "moderate"
            or spread_text == "medium"
        ):
            return {
                "urgency": "Medium",
                "urgency_reason": (
                    "Moderate symptoms or spread risk were detected. "
                    "Monitor the crop closely and seek local agricultural advice."
                )
            }

        # Low urgency
        else:
            return {
                "urgency": "Low",
                "urgency_reason": (
                    "The estimated severity and spread risk are relatively low. "
                    "Continue monitoring for changes."
                )
            }

    # ==========================================
    # DISEASE-SPECIFIC TREATMENT GUIDANCE
    # ==========================================

    def get_treatment_guidance(self, disease):

        disease_text = str(disease).lower()

        # Healthy crop
        if "healthy" in disease_text:
            return {
                "treatment_status": "Healthy",
                "farmer_message": (
                    "The model classified this crop as healthy. "
                    "Continue regular monitoring."
                ),
                "treatment_intro": (
                    "No disease-specific treatment is indicated."
                ),
                "treatment_plan": [
                    "Inspect crops regularly for new symptoms.",
                    "Maintain appropriate irrigation and field hygiene.",
                    "Use healthy planting material and monitor crop growth."
                ]
            }

        # Disease-specific treatment recommendations
        treatment_plans = {

            "apple scab": [
                "Remove fallen infected leaves and plant debris where practical.",
                "Prune appropriately to improve airflow through the canopy.",
                "Avoid prolonged leaf wetness where irrigation practices allow.",
                "Ask a local agricultural expert about approved disease-management options."
            ],

            "black rot": [
                "Remove and safely dispose of affected fruit and plant debris.",
                "Prune infected branches where appropriate.",
                "Improve canopy airflow and avoid unnecessary leaf wetness.",
                "Monitor the crop for new lesions and fruit symptoms."
            ],

            "cedar apple rust": [
                "Inspect leaves and fruit for additional rust symptoms.",
                "Remove severely affected plant material where appropriate.",
                "Improve orchard sanitation and monitor nearby host plants.",
                "Consult a local horticultural expert about suitable management."
            ],

            "powdery mildew": [
                "Remove severely affected leaves where appropriate.",
                "Improve airflow by maintaining suitable plant spacing.",
                "Avoid excessive nitrogen fertilization.",
                "Ask an agricultural expert about locally approved mildew-management options."
            ],

            "cercospora leaf spot gray leaf spot": [
                "Remove heavily infected crop residue where practical.",
                "Rotate crops with suitable non-host crops when possible.",
                "Maintain recommended plant spacing for better airflow.",
                "Monitor lower leaves for increasing lesions."
            ],

            "common rust": [
                "Inspect leaves regularly for new rust pustules.",
                "Monitor disease development across the field.",
                "Use resistant varieties in future planting where available.",
                "Consult an agricultural expert about locally approved management options."
            ],

            "northern leaf blight": [
                "Monitor leaves for expanding elongated lesions.",
                "Manage infected crop residue appropriately.",
                "Consider crop rotation and resistant varieties in future seasons.",
                "Seek local agricultural advice if symptoms continue spreading."
            ],

            "esca (black measles)": [
                "Prune affected grapevine parts only where appropriate.",
                "Remove severely damaged plant material safely.",
                "Avoid creating unnecessary pruning wounds.",
                "Consult a grapevine specialist for diagnosis and management."
            ],

            "leaf blight (isariopsis leaf spot)": [
                "Remove severely affected leaves where practical.",
                "Maintain suitable spacing and canopy airflow.",
                "Avoid overhead irrigation where possible.",
                "Monitor nearby grapevines for additional symptoms."
            ],

            "haunglongbing (citrus greening)": [
                "Arrange confirmation of the suspected disease with an agricultural expert.",
                "Inspect citrus trees for characteristic leaf and fruit symptoms.",
                "Monitor and manage psyllid insect vectors using locally recommended methods.",
                "Follow local agricultural guidance on affected tree management."
            ],

            "bacterial spot": [
                "Avoid handling plants while leaves are wet.",
                "Remove severely affected plant material where appropriate.",
                "Clean tools between affected and healthy plants.",
                "Use healthy seeds or planting material and consult an agricultural expert."
            ],

            "early blight": [
                "Remove heavily affected lower leaves where appropriate.",
                "Avoid overhead watering and prolonged leaf wetness.",
                "Maintain adequate plant spacing and field sanitation.",
                "Rotate crops with non-host crops where practical."
            ],

            "late blight": [
                "Arrange prompt confirmation because late blight can spread rapidly.",
                "Avoid handling wet plants and reduce leaf wetness.",
                "Remove severely affected plant material safely according to local guidance.",
                "Seek immediate advice from a local agricultural expert about suitable control measures."
            ],

            "leaf mold": [
                "Improve ventilation and airflow around plants.",
                "Avoid excessive humidity and prolonged leaf wetness.",
                "Remove severely affected leaves where appropriate.",
                "Monitor greenhouse or field conditions regularly."
            ],

            "septoria leaf spot": [
                "Remove infected lower leaves and crop debris where practical.",
                "Avoid splashing water onto leaves.",
                "Maintain suitable spacing for better airflow.",
                "Rotate crops and monitor new growth."
            ],

            "spider mites two-spotted spider mite": [
                "Inspect the undersides of leaves for mites and webbing.",
                "Monitor mite populations regularly.",
                "Protect beneficial predatory insects where possible.",
                "Consult an agricultural expert about appropriate locally approved mite-management options."
            ],

            "target spot": [
                "Remove severely affected leaves where appropriate.",
                "Improve airflow through suitable plant spacing.",
                "Avoid prolonged leaf wetness.",
                "Monitor nearby plants for expanding lesions."
            ],

            "tomato yellow leaf curl virus": [
                "Inspect plants for yellowing, curling and stunted growth.",
                "Monitor and manage whitefly vectors using locally recommended methods.",
                "Remove severely affected plants when advised by an agricultural expert.",
                "Use healthy planting material and suitable resistant varieties where available."
            ],

            "tomato mosaic virus": [
                "Remove severely affected plants when advised by an agricultural expert.",
                "Clean tools and hands after handling suspected infected plants.",
                "Avoid reusing contaminated plant material.",
                "Use certified healthy seeds and monitor nearby plants."
            ]
        }

        # Extract disease name from the model class
        disease_name = (
            disease_text.split("___")[-1]
            .replace("_", " ")
            .strip()
        )

        plan = treatment_plans.get(disease_name)

        # Fallback for an unrecognized disease
        if plan is None:
            plan = [
                "Inspect the affected crop and confirm the symptoms.",
                "Remove severely damaged plant material where appropriate.",
                "Maintain field hygiene and monitor nearby plants.",
                "Consult a local agricultural expert before selecting treatment."
            ]

        return {
            "treatment_status": "Guidance available",
            "farmer_message": (
                "The model detected possible disease symptoms. "
                "Confirm the diagnosis before taking treatment action."
            ),
            "treatment_intro": (
                "The following recommendations are specific to the "
                "predicted disease. Confirm the diagnosis with an "
                "agricultural expert before treatment."
            ),
            "treatment_plan": plan
        }

    # ==========================================
    # COMPLETE CROP ANALYSIS
    # ==========================================

    def analyze(
        self,
        image,
        field_area_acres=1,
        expected_yield_per_acre=2000,
        crop_price_per_kg=30,
        humidity_percent=70,
        nearby_infected_fields=0
    ):

        # Validate farm details
        field_area_acres = float(field_area_acres)
        expected_yield_per_acre = float(expected_yield_per_acre)
        crop_price_per_kg = float(crop_price_per_kg)
        humidity_percent = float(humidity_percent)
        nearby_infected_fields = int(nearby_infected_fields)

        if field_area_acres <= 0:
            raise ValueError("Field area must be greater than zero.")

        if expected_yield_per_acre < 0:
            raise ValueError("Expected yield cannot be negative.")

        if crop_price_per_kg < 0:
            raise ValueError("Crop price cannot be negative.")

        if not 0 <= humidity_percent <= 100:
            raise ValueError("Humidity must be between 0 and 100.")

        if nearby_infected_fields < 0:
            raise ValueError("Nearby infected fields cannot be negative.")

        # Disease prediction
        disease, confidence = self.predict_disease(image)

        # Severity, loss and spread estimation
        if "healthy" in str(disease).lower():

            severity = "Healthy"
            affected_area = 0.0

            yield_loss_percent = 0.0
            yield_loss_quantity = 0.0
            financial_loss = 0.0

            spread_score = 0.0
            spread_level = "Low"

        else:

            severity, affected_area = estimate_severity(image)

            loss = estimate_loss(
                severity=severity,
                field_area_acres=field_area_acres,
                expected_yield_per_acre=expected_yield_per_acre,
                crop_price_per_kg=crop_price_per_kg
            )

            yield_loss_percent = loss.yield_loss_percent
            yield_loss_quantity = loss.yield_loss_quantity
            financial_loss = loss.financial_loss

            spread_score, spread_level = estimate_spread_risk(
                severity=severity,
                affected_area_percent=affected_area,
                humidity_percent=humidity_percent,
                nearby_infected_fields=nearby_infected_fields
            )

        # Urgency estimation
        urgency_result = self.estimate_urgency(
            disease=disease,
            severity=severity,
            spread_risk_level=spread_level
        )

        # Treatment guidance
        treatment_result = self.get_treatment_guidance(disease)

        # Final analysis result
        return {
            "disease": disease,
            "confidence": confidence,

            "severity": severity,
            "affected_area_percent": round(float(affected_area), 2),

            "yield_loss_percent": round(float(yield_loss_percent), 2),
            "yield_loss_quantity": round(float(yield_loss_quantity), 2),
            "financial_loss": round(float(financial_loss), 2),

            "spread_risk_score": spread_score,
            "spread_risk_level": spread_level,

            "urgency": urgency_result["urgency"],
            "urgency_reason": urgency_result["urgency_reason"],

            "treatment_status": treatment_result["treatment_status"],
            "farmer_message": treatment_result["farmer_message"],
            "treatment_intro": treatment_result["treatment_intro"],
            "treatment_plan": treatment_result["treatment_plan"]
        }
