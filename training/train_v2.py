
from pathlib import Path
import json
import random
import sys

import numpy as np
import torch
from torch import nn
from torch.utils.data import DataLoader
from torchvision import datasets, models

# ============================================================
# PROJECT PATHS
# ============================================================

PROJECT_DIR = Path(__file__).resolve().parent.parent

sys.path.insert(0, str(PROJECT_DIR))

from src.preprocessing import (
    get_train_transform,
    get_validation_transform
)

TRAIN_DIR = PROJECT_DIR / "data" / "processed" / "train"
VAL_DIR = PROJECT_DIR / "data" / "processed" / "val"

MODEL_DIR = PROJECT_DIR / "models"
RESULTS_DIR = PROJECT_DIR / "results"

MODEL_DIR.mkdir(parents=True, exist_ok=True)
RESULTS_DIR.mkdir(parents=True, exist_ok=True)

MODEL_PATH = MODEL_DIR / "crop_disease_mobilenetv3_v2.pth"
CLASS_NAMES_PATH = MODEL_DIR / "class_names.json"

# ============================================================
# CONFIGURATION
# ============================================================

IMAGE_SIZE = 224
BATCH_SIZE = 32

STAGE_1_EPOCHS = 3
STAGE_2_EPOCHS = 5

CLASSIFIER_LR = 0.001
FINE_TUNE_LR = 0.0001
FEATURE_LR = 0.00001

WEIGHT_DECAY = 0.0001
EARLY_STOPPING_PATIENCE = 4

RANDOM_SEED = 42

random.seed(RANDOM_SEED)
np.random.seed(RANDOM_SEED)
torch.manual_seed(RANDOM_SEED)

if torch.cuda.is_available():
    torch.cuda.manual_seed_all(RANDOM_SEED)

DEVICE = torch.device(
    "cuda" if torch.cuda.is_available() else "cpu"
)

NUM_WORKERS = 0

# ============================================================
# START
# ============================================================

print("=" * 65)
print("CROP DISEASE DETECTION - MOBILE NET V3 V2")
print("=" * 65)

print("\nDevice:", DEVICE)
print("Training directory:", TRAIN_DIR)
print("Validation directory:", VAL_DIR)
print("Output model:", MODEL_PATH)

if not TRAIN_DIR.exists():
    raise FileNotFoundError(
        f"Training directory not found: {TRAIN_DIR}"
    )

if not VAL_DIR.exists():
    raise FileNotFoundError(
        f"Validation directory not found: {VAL_DIR}"
    )

# ============================================================
# DATASETS
# ============================================================

print("\nLoading complete datasets...")

train_dataset = datasets.ImageFolder(
    root=str(TRAIN_DIR),
    transform=get_train_transform()
)

val_dataset = datasets.ImageFolder(
    root=str(VAL_DIR),
    transform=get_validation_transform()
)

class_names = train_dataset.classes
num_classes = len(class_names)

if val_dataset.classes != class_names:
    raise ValueError(
        "Training and validation class orders do not match."
    )

if num_classes != 38:
    raise ValueError(
        f"Expected 38 classes, found {num_classes}."
    )

if len(train_dataset) == 0 or len(val_dataset) == 0:
    raise ValueError("Training or validation dataset is empty.")

print("\nTraining images:", len(train_dataset))
print("Validation images:", len(val_dataset))
print("Number of classes:", num_classes)

# ============================================================
# CLASS DISTRIBUTION
# ============================================================

class_counts = np.bincount(
    train_dataset.targets,
    minlength=num_classes
)

if np.any(class_counts == 0):
    raise ValueError(
        "At least one training class has no images."
    )

print("\nClass distribution:")
for name, count in zip(class_names, class_counts):
    print(f"{name}: {count}")

# ============================================================
# CLASS-WEIGHTED LOSS
# ============================================================

# Square-root inverse frequency weighting.
# This reduces the effect of class imbalance without
# excessively increasing weights for very small classes.

counts_tensor = torch.tensor(
    class_counts,
    dtype=torch.float32
)

class_weights = torch.sqrt(
    counts_tensor.sum() /
    (num_classes * counts_tensor)
)

class_weights = class_weights / class_weights.mean()

class_weights = class_weights.to(DEVICE)

criterion = nn.CrossEntropyLoss(
    weight=class_weights
)

print("\nClass-weighted CrossEntropyLoss enabled.")

# ============================================================
# DATA LOADERS
# ============================================================

train_loader = DataLoader(
    train_dataset,
    batch_size=BATCH_SIZE,
    shuffle=True,
    num_workers=NUM_WORKERS,
    pin_memory=(DEVICE.type == "cuda")
)

val_loader = DataLoader(
    val_dataset,
    batch_size=BATCH_SIZE,
    shuffle=False,
    num_workers=NUM_WORKERS,
    pin_memory=(DEVICE.type == "cuda")
)

# ============================================================
# MODEL
# ============================================================

print("\nLoading pretrained MobileNetV3-Small...")

weights = models.MobileNet_V3_Small_Weights.DEFAULT

model = models.mobilenet_v3_small(
    weights=weights
)

# Replace the final classification layer.

in_features = model.classifier[-1].in_features

model.classifier[-1] = nn.Linear(
    in_features,
    num_classes
)

model = model.to(DEVICE)

print("Pretrained model loaded successfully.")

# ============================================================
# TRAINING MODE CONFIGURATION
# ============================================================

def configure_stage(stage):

    # Freeze all feature extractor parameters first.

    for parameter in model.features.parameters():
        parameter.requires_grad = False

    # Keep the classifier trainable.

    for parameter in model.classifier.parameters():
        parameter.requires_grad = True

    if stage == 1:

        print("\nStage 1: Training classification head.")

    elif stage == 2:

        print("\nStage 2: Fine-tuning final three feature blocks.")

        feature_blocks = list(
            model.features.children()
        )

        for block in feature_blocks[-3:]:
            for parameter in block.parameters():
                parameter.requires_grad = True

    else:
        raise ValueError("Invalid training stage.")

# ============================================================
# OPTIMIZER
# ============================================================

def create_optimizer(stage):

    if stage == 1:

        return torch.optim.AdamW(
            model.classifier.parameters(),
            lr=CLASSIFIER_LR,
            weight_decay=WEIGHT_DECAY
        )

    feature_parameters = []

    for block in list(model.features.children())[-3:]:
        feature_parameters.extend(
            parameter
            for parameter in block.parameters()
            if parameter.requires_grad
        )

    classifier_parameters = [
        parameter
        for parameter in model.classifier.parameters()
        if parameter.requires_grad
    ]

    return torch.optim.AdamW(
        [
            {
                "params": feature_parameters,
                "lr": FEATURE_LR
            },
            {
                "params": classifier_parameters,
                "lr": FINE_TUNE_LR
            }
        ],
        weight_decay=WEIGHT_DECAY
    )

# ============================================================
# TRAINING FUNCTION
# ============================================================

def train_one_epoch(optimizer, stage):

    model.train()

    # Keep frozen feature blocks in evaluation mode
    # so their BatchNorm statistics do not change.

    feature_blocks = list(
        model.features.children()
    )

    if stage == 1:
        model.features.eval()

    elif stage == 2:
        for block in feature_blocks[:-3]:
            block.eval()

    total_loss = 0.0
    correct = 0
    total = 0

    for images, labels in train_loader:

        images = images.to(DEVICE)
        labels = labels.to(DEVICE)

        optimizer.zero_grad(set_to_none=True)

        outputs = model(images)

        loss = criterion(outputs, labels)

        loss.backward()

        optimizer.step()

        batch_size = images.size(0)

        total_loss += loss.item() * batch_size

        predictions = outputs.argmax(dim=1)

        correct += (
            predictions == labels
        ).sum().item()

        total += batch_size

    average_loss = total_loss / total
    accuracy = correct / total * 100

    return average_loss, accuracy

# ============================================================
# VALIDATION FUNCTION
# ============================================================

def evaluate():

    model.eval()

    total_loss = 0.0
    correct = 0
    total = 0

    with torch.inference_mode():

        for images, labels in val_loader:

            images = images.to(DEVICE)
            labels = labels.to(DEVICE)

            outputs = model(images)

            loss = criterion(outputs, labels)

            batch_size = images.size(0)

            total_loss += loss.item() * batch_size

            predictions = outputs.argmax(dim=1)

            correct += (
                predictions == labels
            ).sum().item()

            total += batch_size

    average_loss = total_loss / total
    accuracy = correct / total * 100

    return average_loss, accuracy

# ============================================================
# CHECKPOINT
# ============================================================

best_val_accuracy = -1.0
best_epoch = 0

history = []

def save_checkpoint(epoch, val_accuracy, stage):

    checkpoint = {
        "model_state_dict": model.state_dict(),
        "num_classes": num_classes,
        "model_name": "mobilenet_v3_small",
        "class_names": class_names,
        "epoch": epoch,
        "stage": stage,
        "validation_accuracy": val_accuracy
    }

    torch.save(
        checkpoint,
        MODEL_PATH
    )

# ============================================================
# TRAINING LOOP
# ============================================================

def run_stage(stage, epochs):

    global best_val_accuracy
    global best_epoch

    configure_stage(stage)

    optimizer = create_optimizer(stage)

    scheduler = torch.optim.lr_scheduler.ReduceLROnPlateau(
        optimizer,
        mode="max",
        factor=0.5,
        patience=2,
        min_lr=1e-7
    )

    epochs_without_improvement = 0

    for epoch in range(1, epochs + 1):

        print("\n" + "=" * 65)
        print(f"STAGE {stage} - EPOCH {epoch}/{epochs}")
        print("=" * 65)

        train_loss, train_accuracy = train_one_epoch(
            optimizer,
            stage
        )

        val_loss, val_accuracy = evaluate()

        scheduler.step(val_accuracy)

        print(
            f"\nTraining Loss: {train_loss:.4f}"
        )

        print(
            f"Training Accuracy: {train_accuracy:.2f}%"
        )

        print(
            f"Validation Loss: {val_loss:.4f}"
        )

        print(
            f"Validation Accuracy: {val_accuracy:.2f}%"
        )

        history.append({
            "stage": stage,
            "epoch": epoch,
            "train_loss": train_loss,
            "train_accuracy": train_accuracy,
            "validation_loss": val_loss,
            "validation_accuracy": val_accuracy
        })

        if val_accuracy > best_val_accuracy:

            best_val_accuracy = val_accuracy
            best_epoch = epoch

            save_checkpoint(
                epoch,
                val_accuracy,
                stage
            )

            epochs_without_improvement = 0

            print("\nBest V2 checkpoint saved.")

        else:

            epochs_without_improvement += 1

            print(
                "\nNo validation improvement:",
                epochs_without_improvement
            )

        if epochs_without_improvement >= EARLY_STOPPING_PATIENCE:

            print("\nEarly stopping triggered.")

            break

# ============================================================
# RUN STAGE 1
# ============================================================

run_stage(
    stage=1,
    epochs=STAGE_1_EPOCHS
)

# ============================================================
# RUN STAGE 2
# ============================================================

run_stage(
    stage=2,
    epochs=STAGE_2_EPOCHS
)

# ============================================================
# RESTORE BEST MODEL
# ============================================================

print("\nRestoring best V2 checkpoint...")

try:
    checkpoint = torch.load(
        MODEL_PATH,
        map_location=DEVICE,
        weights_only=True
    )
except TypeError:
    checkpoint = torch.load(
        MODEL_PATH,
        map_location=DEVICE
    )

model.load_state_dict(
    checkpoint["model_state_dict"]
)

model.eval()

# ============================================================
# SAVE CLASS NAMES
# ============================================================

with open(
    CLASS_NAMES_PATH,
    "w",
    encoding="utf-8"
) as file:

    json.dump(
        class_names,
        file,
        indent=2
    )

# ============================================================
# SAVE TRAINING HISTORY
# ============================================================

history_path = RESULTS_DIR / "training_history_v2.json"

with open(
    history_path,
    "w",
    encoding="utf-8"
) as file:

    json.dump(
        history,
        file,
        indent=2
    )

# ============================================================
# COMPLETION
# ============================================================

print("\n" + "=" * 65)
print("V2 TRAINING COMPLETED")
print("=" * 65)

print("\nBest validation accuracy:")
print(f"{best_val_accuracy:.2f}%")

print("\nBest checkpoint epoch:")
print(best_epoch)

print("\nV2 model saved:")
print(MODEL_PATH)

print("\nTraining history saved:")
print(history_path)

print("\nOriginal model was not overwritten.")
print("\nNext: Evaluate V2 on the complete test dataset.")
