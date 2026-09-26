from fastapi import FastAPI
from pydantic import BaseModel
import joblib
import numpy as np
from pathlib import Path


# =========================================================
# FASTAPI APPLICATION
# =========================================================

app = FastAPI(
    title="AI-Based Traffic Risk Prediction API",
    description="API for state-level traffic risk classification",
    version="1.0"
)


# =========================================================
# LOAD TRAINED MODEL
# =========================================================

# Find the project root folder
BASE_DIR = Path(__file__).resolve().parent.parent

# Model folder
MODEL_DIR = BASE_DIR / "model"

# Load saved ML files
model = joblib.load(MODEL_DIR / "traffic_risk_model.pkl")
scaler = joblib.load(MODEL_DIR / "ml_scaler.pkl")
features = joblib.load(MODEL_DIR / "ml_features.pkl")


# =========================================================
# INPUT DATA MODEL
# =========================================================

class TrafficData(BaseModel):

    total_cases: float
    total_injured: float
    total_died: float

    fatality_rate: float
    injury_rate: float
    death_injury_ratio: float
    highway_accident_rate: float

    overspeeding_rate: float
    dangerous_driving_rate: float
    drunk_driving_rate: float
    fatigue_rate: float

    mechanical_defect_rate: float
    animal_crossing_rate: float
    road_infrastructure_rate: float


# =========================================================
# HOME ENDPOINT
# =========================================================

@app.get("/")
def home():

    return {
        "message": "AI Traffic Risk Prediction API is running",
        "status": "success"
    }


# =========================================================
# FEATURES ENDPOINT
# =========================================================

@app.get("/features")
def get_features():

    return {
        "features": features.tolist()
        if hasattr(features, "tolist")
        else features
    }


# =========================================================
# PREDICTION ENDPOINT
# =========================================================

@app.post("/predict")
def predict(data: TrafficData):

    # Create input array in EXACT same order
    # as the ML training features

    values = np.array([[
        data.total_cases,
        data.total_injured,
        data.total_died,
        data.fatality_rate,
        data.injury_rate,
        data.death_injury_ratio,
        data.highway_accident_rate,
        data.overspeeding_rate,
        data.dangerous_driving_rate,
        data.drunk_driving_rate,
        data.fatigue_rate,
        data.mechanical_defect_rate,
        data.animal_crossing_rate,
        data.road_infrastructure_rate
    ]])

    # Scale input data
    values_scaled = scaler.transform(values)

    # Predict risk category
    prediction = model.predict(values_scaled)[0]

    # Return result
    return {
        "risk_category": str(prediction)
    }