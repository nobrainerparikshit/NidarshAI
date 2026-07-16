from flask import Flask, request, jsonify
from flask_cors import CORS
from predict import predict
import os
import uuid
app = Flask(__name__)
CORS(app)
UPLOAD_FOLDER = "uploads"
os.makedirs(UPLOAD_FOLDER, exist_ok=True)
@app.route("/")
def home():
    return jsonify({
        "message": "NidarshAI Backend Running"
    })
@app.route("/predict", methods=["POST"])
def predict_image():
    if "image" not in request.files:
        return jsonify({
            "error": "No image uploaded."
        }), 400
    image = request.files["image"]
    filename = f"{uuid.uuid4()}.jpg"
    filepath = os.path.join(
        UPLOAD_FOLDER,
        filename
    )
    image.save(filepath)
    try:
        result = predict(filepath)
        os.remove(filepath)
        return jsonify(result)
    except Exception as e:
        if os.path.exists(filepath):
            os.remove(filepath)
        return jsonify({
            "error": str(e)
        }), 500
if __name__ == "__main__":
    app.run(
        host="0.0.0.0",
        port=5000,
        debug=True
)