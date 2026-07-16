import timm
import torch.nn as nn
def build_model(num_classes=3):
    """
    Creates an EfficientNetV2-S model for binary skin cancer classification.
    """
    model = timm.create_model(
        "tf_efficientnetv2_s",
        pretrained=True,
        num_classes=num_classes
    )
    return model