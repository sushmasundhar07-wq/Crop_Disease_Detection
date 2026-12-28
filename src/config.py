
from pathlib import Path
import torch


# =====================================================
# PROJECT DIRECTORIES
# =====================================================

PROJECT_DIR = Path(__file__).resolve().parent.parent

DATA_DIR = PROJECT_DIR / "data"

RAW_DATA_DIR = DATA_DIR / "raw"

PROCESSED_DATA_DIR = DATA_DIR / "processed"

TRAIN_DIR = PROCESSED_DATA_DIR / "train"

VAL_DIR = PROCESSED_DATA_DIR / "val"

TEST_DIR = PROCESSED_DATA_DIR / "test"


# =====================================================
# MODEL DIRECTORIES
# =====================================================

MODEL_DIR = PROJECT_DIR / "models"

MODEL_PATH = MODEL_DIR / "crop_disease_mobilenetv3.pth"

CLASS_NAMES_PATH = MODEL_DIR / "class_names.json"


# =====================================================
# IMAGE CONFIGURATION
# =====================================================

IMAGE_SIZE = 224

IMAGE_CHANNELS = 3


# =====================================================
# TRAINING CONFIGURATION
# =====================================================

BATCH_SIZE = 32

LEARNING_RATE = 0.001

NUM_EPOCHS = 3

NUM_CLASSES = 38


# =====================================================
# DEVICE CONFIGURATION
# =====================================================

DEVICE = torch.device(
    "cuda" if torch.cuda.is_available() else "cpu"
)


# =====================================================
# MODEL CONFIGURATION
# =====================================================

MODEL_NAME = "MobileNetV3-Small"

SUPPORTED_IMAGE_FORMATS = (
    ".jpg",
    ".jpeg",
    ".png",
)

MAX_IMAGE_SIZE_MB = 10


# =====================================================
# PROJECT VALIDATION
# =====================================================

def validate_project_config():
    """
    Validate essential project configuration.

    This function checks configuration values and
    required model files without modifying the project.
    """

    if IMAGE_SIZE <= 0:
        raise ValueError(
            "IMAGE_SIZE must be greater than zero."
        )

    if BATCH_SIZE <= 0:
        raise ValueError(
            "BATCH_SIZE must be greater than zero."
        )

    if LEARNING_RATE <= 0:
        raise ValueError(
            "LEARNING_RATE must be greater than zero."
        )

    if NUM_EPOCHS <= 0:
        raise ValueError(
            "NUM_EPOCHS must be greater than zero."
        )

    if NUM_CLASSES <= 0:
        raise ValueError(
            "NUM_CLASSES must be greater than zero."
        )

    if not MODEL_DIR.exists():
        raise FileNotFoundError(
            f"Model directory not found: {MODEL_DIR}"
        )

    if not MODEL_PATH.exists():
        raise FileNotFoundError(
            f"Trained model not found: {MODEL_PATH}"
        )

    if not CLASS_NAMES_PATH.exists():
        raise FileNotFoundError(
            f"Class names file not found: {CLASS_NAMES_PATH}"
        )

    return True
