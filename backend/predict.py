import torch
from PIL import Image
from torchvision import transforms
from model import build_model
device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
model = build_model(num_classes=3)
import os
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
MODEL_PATH = os.path.join(
    BASE_DIR,
    "models",
    "best_model.pt"
)
state_dict = torch.load(
    MODEL_PATH,
    map_location=device,
    weights_only=True
)
model.load_state_dict(state_dict)
model.to(device)
model.eval()
print("=" * 50)
print("NidarshAI Model Loaded Successfully")
print(f"Device : {device}")
print("=" * 50)
transform = transforms.Compose([
transforms.Resize((224, 224)),
transforms.ToTensor(),
transforms.Normalize(
mean=[0.485, 0.456, 0.406],
std=[0.229, 0.224, 0.225]
)
])
classes = [
"Benign",
"Malignant"
]
@torch.no_grad()
def predict(image_path):
    image = Image.open(image_path).convert("RGB")
    image = transform(image)
    image = image.unsqueeze(0).to(device)
    outputs = model(image)
    probabilities = torch.softmax(outputs, dim=1)
    confidence, predicted = torch.max(probabilities, dim=1)
    prediction = classes[predicted.item()]
    confidence = round(confidence.item() * 100, 2)
    if prediction == "Benign":
        risk = "Low"
        recommendation = (
"The lesion appears more consistent with benign skin characteristics. "
"Routine monitoring is recommended. If the lesion changes in size, colour, "
"shape or texture, consult a dermatologist."
)
    else:
        risk = "High"
        recommendation = (
"The lesion contains characteristics associated with malignant skin lesions. "
"Please consult a qualified dermatologist as soon as possible."
)
    return {
"prediction": prediction,
"confidence": confidence,
"risk": risk,
"recommendation": recommendation
}