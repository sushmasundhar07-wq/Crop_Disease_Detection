
import sys
import json
from pathlib import Path

import numpy as np


# Add project root to Python path.
PROJECT_ROOT = Path(__file__).resolve().parent.parent

sys.path.insert(0, str(PROJECT_ROOT))


# File paths.
RESULTS_DIR = PROJECT_ROOT / "results"

MATRIX_PATH = RESULTS_DIR / "confusion_matrix.csv"

CLASS_NAMES_PATH = PROJECT_ROOT / "models" / "class_names.json"


# Load class names.
with open(
    CLASS_NAMES_PATH,
    "r",
    encoding="utf-8"
) as file:
    class_names = json.load(file)


# Load confusion matrix.
matrix = np.loadtxt(
    MATRIX_PATH,
    delimiter=",",
    dtype=int
)

if matrix.shape != (len(class_names), len(class_names)):
    raise ValueError(
        "Confusion matrix dimensions do not match class names."
    )


# Find classification mistakes.
errors = []

for actual_index in range(len(class_names)):

    for predicted_index in range(len(class_names)):

        if actual_index == predicted_index:
            continue

        error_count = int(
            matrix[actual_index, predicted_index]
        )

        if error_count > 0:

            errors.append({
                "actual": class_names[actual_index],
                "predicted": class_names[predicted_index],
                "count": error_count
            })


# Sort by most frequent mistakes.
errors.sort(
    key=lambda item: item["count"],
    reverse=True
)


# Display results.
print("\nTOP 15 CLASSIFICATION ERRORS")

print("=" * 85)

for rank, error in enumerate(errors[:15], start=1):

    print(f"\n{rank}. Actual: {error['actual']}")

    print(f"   Predicted: {error['predicted']}")

    print(f"   Incorrect predictions: {error['count']}")


# Calculate total mistakes.
total_images = int(matrix.sum())

correct_predictions = int(np.trace(matrix))

total_errors = total_images - correct_predictions

print("\n" + "=" * 85)

print("TOTAL IMAGES:", total_images)

print("CORRECT PREDICTIONS:", correct_predictions)

print("INCORRECT PREDICTIONS:", total_errors)

print("\nError analysis completed.")
