from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from transformers import pipeline
import os
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

app = FastAPI(title="Sentimood API")

# Enable CORS for frontend connection
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, specify your frontend URL
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Load configuration
PORT = int(os.getenv("PORT", 5000))
MODEL_NAME = os.getenv("MODEL_NAME", "j-hartmann/emotion-english-distilroberta-base")

print(f"Loading model: {MODEL_NAME}...")
# Initialize the classifier
try:
    classifier = pipeline("text-classification", model=MODEL_NAME)
    print("Model loaded successfully!")
except Exception as e:
    print(f"Error loading model: {e}")
    classifier = None

# Request model
class TextRequest(BaseModel):
    text: str

@app.post('/analyze')
async def analyze_text(request: TextRequest):
    if not classifier:
        raise HTTPException(status_code=500, detail="Model not active")

    if not request.text:
        raise HTTPException(status_code=400, detail="No text provided")

    try:
        # Run classification
        results = classifier(request.text)
        # expected output: [{'label': 'joy', 'score': 0.9...}]
        return results
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
