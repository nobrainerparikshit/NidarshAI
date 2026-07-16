# ============================================================
# Nidarsh AI
# Skin Cancer Detection using EfficientNetV2-S
# Version 1 - Setup
# ============================================================

import os
import random
import numpy as np

import torch
import torch.nn as nn
import torch.optim as optim

from torchvision import datasets, transforms
from torch.utils.data import DataLoader

import timm
from engine import train_one_epoch, validate
# ============================================================
# CONFIGURATION
# ============================================================

SEED = 42

IMAGE_SIZE = 224

BATCH_SIZE = 32

LEARNING_RATE = 1e-4

EPOCHS = 20

DATASET_PATH = "datasets/melanoma_cancer_dataset"

TRAIN_DIR = os.path.join(DATASET_PATH, "train")

TEST_DIR = os.path.join(DATASET_PATH, "test")

# ============================================================
# REPRODUCIBILITY
# ============================================================

random.seed(SEED)

np.random.seed(SEED)

torch.manual_seed(SEED)

torch.cuda.manual_seed_all(SEED)

# ============================================================
# DEVICE
# ============================================================

device = torch.device("cuda" if torch.cuda.is_available() else "cpu")

print("=" * 60)
print("Nidarsh AI")
print("Skin Cancer Detection")
print("=" * 60)

print("Device :", device)

if torch.cuda.is_available():
    print("GPU    :", torch.cuda.get_device_name(0))

print("=" * 60)

# ============================================================
# IMAGE TRANSFORMS
# ============================================================

train_transform = transforms.Compose([

    transforms.Resize((256,256)),

    transforms.RandomResizedCrop(224),

    transforms.RandomHorizontalFlip(),

    transforms.RandomRotation(15),

    transforms.ColorJitter(
        brightness=0.2,
        contrast=0.2,
        saturation=0.2
    ),

    transforms.ToTensor(),

    transforms.Normalize(
        mean=[0.485,0.456,0.406],
        std=[0.229,0.224,0.225]
    )

])

test_transform = transforms.Compose([

    transforms.Resize((224,224)),

    transforms.ToTensor(),

    transforms.Normalize(
        mean=[0.485,0.456,0.406],
        std=[0.229,0.224,0.225]
    )

])

# ============================================================
# DATASET
# ============================================================

train_dataset = datasets.ImageFolder(
    TRAIN_DIR,
    transform=train_transform
)

test_dataset = datasets.ImageFolder(
    TEST_DIR,
    transform=test_transform
)

# ============================================================
# DATALOADER
# ============================================================

train_loader = DataLoader(
    train_dataset,
    batch_size=BATCH_SIZE,
    shuffle=True,
    num_workers=0,
    pin_memory=True
)

test_loader = DataLoader(
    test_dataset,
    batch_size=BATCH_SIZE,
    shuffle=False,
    num_workers=0,
    pin_memory=True
)

# ============================================================
# DATASET INFO
# ============================================================

print()

print("Classes :", train_dataset.classes)

print("Training Images :", len(train_dataset))

print("Testing Images :", len(test_dataset))

images, labels = next(iter(train_loader))

print()

print("Image Batch Shape :", images.shape)

print("Label Shape :", labels.shape)

print()

print("Dataset Loaded Successfully!")

print("=" * 60)

# ============================================================
# MODEL
# ============================================================

print()

print("Loading EfficientNetV2-S...")

from backend.model import build_model

model = build_model(num_classes=3)

model = model.to(device)

# ============================================================
# LOSS FUNCTION
# ============================================================

criterion = nn.CrossEntropyLoss()

print("Loss Function : CrossEntropyLoss")

# ============================================================
# OPTIMIZER
# ============================================================

optimizer = optim.AdamW(
    model.parameters(),
    lr=LEARNING_RATE
)

os.makedirs("models", exist_ok=True)

best_accuracy = 0.0

print("Optimizer : AdamW")

print()

print("=" * 60)

print("Everything Ready For Training!")

print("=" * 60)

print("\nStarting Training...\n")

for epoch in range(EPOCHS):

    print("=" * 60)
    print(f"Epoch {epoch+1}/{EPOCHS}")
    print("=" * 60)

    train_loss, train_acc = train_one_epoch(
        model,
        train_loader,
        criterion,
        optimizer,
        device
    )

    val_loss, val_acc = validate(
        model,
        test_loader,
        criterion,
        device
    )

    print(f"\nTrain Loss : {train_loss:.4f}")
    print(f"Train Acc  : {train_acc:.2f}%")

    print(f"Val Loss   : {val_loss:.4f}")
    print(f"Val Acc    : {val_acc:.2f}%")

    if val_acc > best_accuracy:

        best_accuracy = val_acc

        torch.save(
            model.state_dict(),
            "models/best_model.pt"
        )

        print("\nBest model saved!")

torch.save(
    model.state_dict(),
    "models/last_model.pt"
)

print("\n========================================")
print("Training Finished")
print(f"Best Validation Accuracy : {best_accuracy:.2f}%")
print("Saved : models/best_model.pt")
print("Saved : models/last_model.pt")
print("========================================")