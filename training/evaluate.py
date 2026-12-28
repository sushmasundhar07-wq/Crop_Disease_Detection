
from pathlib import Path
import json

import numpy as np
import torch

from torch.utils.data import DataLoader
from torchvision.datasets import ImageFolder

from sklearn.metrics import (
    accuracy_score,
    classification_report,
    confusion_matrix,
)
import sys
from pathlib import Path

# Add project root to Python import path
PROJECT_ROOT = Path(__file__).resolve().parent.parent

sys.path.insert(
    0,
    str(PROJECT_ROOT)
)

from src.config import (
    CLASS_NAMES_PATH,
    DEVICE,
)

from src.preprocessing import get_validation_transform
from src.pipeline import CropDiseasePipeline


# ==========================================
# CONFIGURATION
# ==========================================

TEST_DIR = Path("data/processed/test")

BATCH_SIZE = 32

RESULTS_DIR = Path("results")


# ==========================================
# LOAD CLASS NAMES
# ==========================================

with open(
    CLASS_NAMES_PATH,
    "r",
    encoding="utf-8"
) as file:

    class_names = json.load(file)


# ==========================================
# LOAD TEST DATASET
# ==========================================

print("\nLoading test dataset...")

dataset = ImageFolder(
    root=str(TEST_DIR),
    transform=get_validation_transform()
)

if dataset.classes != class_names:
    raise ValueError(
        "Dataset class order does not match "
        "the model class_names.json file."
    )

loader = DataLoader(
    dataset,
    batch_size=BATCH_SIZE,
    shuffle=False,
    num_workers=0
)

print("Total test images:", len(dataset))
print("Number of classes:", len(class_names))


# ==========================================
# LOAD TRAINED MODEL
# ==========================================

print("\nLoading trained model...")

pipeline = CropDiseasePipeline()

model = pipeline.classifier.model

model.eval()

print("Model loaded successfully.")
print("Device:", DEVICE)


# ==========================================
# RUN EVALUATION
# ==========================================

all_predictions = []
all_labels = []

print("\nEvaluating test images...")

with torch.inference_mode():

    for batch_images, batch_labels in loader:

        batch_images = batch_images.to(DEVICE)

        outputs = model(batch_images)

        predictions = torch.argmax(
            outputs,
            dim=1
        )

        all_predictions.extend(
            predictions.cpu().numpy().tolist()
        )

        all_labels.extend(
            batch_labels.numpy().tolist()
        )


# ==========================================
# CALCULATE METRICS
# ==========================================

accuracy = accuracy_score(
    all_labels,
    all_predictions
)

report = classification_report(
    all_labels,
    all_predictions,
    labels=list(range(len(class_names))),
    target_names=class_names,
    zero_division=0
)

matrix = confusion_matrix(
    all_labels,
    all_predictions,
    labels=list(range(len(class_names)))
)


# ==========================================
# DISPLAY RESULTS
# ==========================================

print("\n" + "=" * 60)

print("CROP DISEASE MODEL EVALUATION")

print("=" * 60)

print("\nTotal test images:", len(all_labels))

print(
    "\nOverall Accuracy:",
    round(accuracy * 100, 2),
    "%"
)

print("\nCLASSIFICATION REPORT")

print(report)


# ==========================================
# SAVE RESULTS
# ==========================================

RESULTS_DIR.mkdir(
    parents=True,
    exist_ok=True
)

matrix_path = RESULTS_DIR / "confusion_matrix.csv"

np.savetxt(
    matrix_path,
    matrix,
    delimiter=",",
    fmt="%d"
)

report_path = RESULTS_DIR / "classification_report.txt"

with open(
    report_path,
    "w",
    encoding="utf-8"
) as file:

    file.write("CROP DISEASE MODEL EVALUATION\n\n")

    file.write(
        f"Test images: {len(all_labels)}\n"
    )

    file.write(
        f"Accuracy: {accuracy * 100:.2f}%\n\n"
    )

    file.write(report)


print("\nEvaluation completed.")

print("Saved confusion matrix:", matrix_path)

print("Saved classification report:", report_path)
