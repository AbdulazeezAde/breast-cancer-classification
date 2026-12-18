from fastapi import FastAPI, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
import onnxruntime as ort
import numpy as np
from PIL import Image
import io

app = FastAPI(title="Breast Cancer Classification ONNX API")

# Enable CORS for all origins (allow requests from anywhere)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allow all origins (you can restrict this later)
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Load ONNX model
session = ort.InferenceSession("model.onnx", providers=["CPUExecutionProvider"])

input_name = session.get_inputs()[0].name
input_shape = session.get_inputs()[0].shape  # [1, H, W, 3]
_, height, width, _ = input_shape

idx_to_class = {0: "benign", 1: "malignant", 2: "normal"}

CLASS_EXPLANATIONS = {
    "benign": "A benign tumor is a non-cancerous growth. It does not spread to other parts of the body but may still require monitoring.",
    "malignant": "A malignant tumor is an abnormal growth of cells that can invade nearby tissues. It is considered cancerous and requires medical evaluation.",
    "normal": "Normal tissue indicates no significant abnormalities detected in the examined region."
}

@app.post("/predict")
async def predict(file: UploadFile = File(...)):
    try:
        img_bytes = await file.read()
        image = Image.open(io.BytesIO(img_bytes)).convert("RGB")

        # Resize and normalize
        image = image.resize((width, height))
        img_array = np.array(image).astype(np.float32) / 255.0
        img_array = np.expand_dims(img_array, axis=0)  # Add batch dim

        # Run inference
        preds = session.run(None, {input_name: img_array})[0][0]

        predicted_idx = int(np.argmax(preds))
        predicted_name = idx_to_class[predicted_idx]

        return {
            "prediction": predicted_name,
            "confidence": float(f"{preds[predicted_idx] * 100:.2f}"),
            "explanation": CLASS_EXPLANATIONS[predicted_name]
        }
    except Exception as e:
        return {"error": str(e)}

@app.get("/")
async def home():
    return {"message": "Breast Cancer API is running!"}