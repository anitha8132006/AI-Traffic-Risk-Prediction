from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import joblib
import pandas as pd
import numpy as np
from pathlib import Path


# =====================================================
# FASTAPI APP
# =====================================================

app = FastAPI(
    title="AI-Based Traffic Risk Prediction API",
    description="State-Level Traffic Risk Classification and Analytics System",
    version="1.0"
)


# =====================================================
# CORS
# =====================================================

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# =====================================================
# PATHS
# =====================================================

BASE_DIR = Path(__file__).resolve().parent.parent

MODEL_DIR = BASE_DIR / "model"

DATA_FILE = (
    BASE_DIR
    / "processed"
    / "master_traffic_dataset.csv"
)


# =====================================================
# LOAD MODEL
# =====================================================

try:

    model = joblib.load(
        MODEL_DIR / "traffic_risk_model.pkl"
    )

    scaler = joblib.load(
        MODEL_DIR / "ml_scaler.pkl"
    )

    features = joblib.load(
        MODEL_DIR / "ml_features.pkl"
    )

    print("Model loaded successfully")

except Exception as e:

    print("Model loading error:", e)

    model = None
    scaler = None
    features = []


# =====================================================
# LOAD DATA
# =====================================================

try:

    master_df = pd.read_csv(DATA_FILE)

    print("Dataset loaded successfully")
    print("Rows:", len(master_df))

except Exception as e:

    print("Dataset loading error:", e)

    master_df = pd.DataFrame()


# =====================================================
# CLEAN STATE COLUMN
# =====================================================

if not master_df.empty:

    master_df["State"] = (
        master_df["State"]
        .astype(str)
        .str.strip()
    )


# =====================================================
# STATE NAME STANDARDIZATION
# =====================================================

STATE_NAME_MAPPING = {

    "NCT of Delhi":
        "Delhi",

    "Delhi (NCT)":
        "Delhi",

    "A&N Islands":
        "Andaman and Nicobar Islands",

    "Andaman & Nicobar Islands":
        "Andaman and Nicobar Islands",

    "Dadra & Nagar Haveli and Daman & Diu":
        "Dadra and Nagar Haveli and Daman and Diu",

    "Dadra and Nagar Haveli":
        "Dadra and Nagar Haveli and Daman and Diu",

    "Daman and Diu":
        "Dadra and Nagar Haveli and Daman and Diu",

    "Jammu & Kashmir":
        "Jammu and Kashmir",

    "Pondicherry":
        "Puducherry"

}


if not master_df.empty:

    master_df["State"] = (
        master_df["State"]
        .replace(STATE_NAME_MAPPING)
    )


# =====================================================
# REMOVE SUMMARY ROWS
# =====================================================

SUMMARY_ROWS = [

    "Total (All India)",

    "Total (States)",

    "Total (Cities)",

    "Total"

]


if not master_df.empty:

    master_df = master_df[
        ~master_df["State"].isin(SUMMARY_ROWS)
    ].copy()


# =====================================================
# REMOVE EMPTY STATES
# =====================================================

if not master_df.empty:

    master_df = master_df[
        master_df["State"].notna()
    ].copy()

    master_df = master_df[
        master_df["State"].astype(str).str.strip() != ""
    ].copy()


# =====================================================
# KEEP ONE ROW PER STATE
# =====================================================

if not master_df.empty:

    master_df = master_df.drop_duplicates(
        subset=["State"],
        keep="first"
    ).copy()


# =====================================================
# PYDANTIC MODEL
# =====================================================

class PredictionInput(BaseModel):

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


# =====================================================
# ROOT
# =====================================================

@app.get("/")
def home():

    return {

        "message":
            "AI-Based Traffic Risk Prediction API",

        "status":
            "running",

        "docs":
            "/docs"

    }


# =====================================================
# FEATURES
# =====================================================

@app.get("/features")
def get_features():

    return {

        "features": features

    }


# =====================================================
# STATES
# =====================================================

@app.get("/states")
def get_states():

    if master_df.empty:

        return {
            "count": 0,
            "states": []
        }


    states = sorted(
        master_df["State"]
        .dropna()
        .unique()
        .tolist()
    )


    return {

        "count": len(states),

        "states": states

    }


# =====================================================
# STATE DATA
# =====================================================

@app.get("/state/{state_name}")
def get_state_data(state_name: str):

    if master_df.empty:

        raise HTTPException(
            status_code=500,
            detail="Dataset is empty"
        )


    state_name = state_name.strip()


    # Exact match
    row = master_df[
        master_df["State"].str.lower()
        == state_name.lower()
    ]


    if row.empty:

        raise HTTPException(
            status_code=404,
            detail=f"State '{state_name}' not found"
        )


    row = row.iloc[0]


    def value(column, default=0):

        if column not in master_df.columns:
            return default

        result = row[column]

        if pd.isna(result):
            return default

        return result


    return {

        # -----------------------------------------
        # BASIC
        # -----------------------------------------

        "state":
            str(value("State", state_name)),


        "total_cases":
            float(value("Total - Cases")),

        "total_injured":
            float(value("Total - Injured")),

        "total_died":
            float(value("Total - Died")),


        # -----------------------------------------
        # RISK
        # -----------------------------------------

        "risk_score":
            float(value("Risk_Score")),

        "risk_category":
            str(value("Risk_Category", "Unknown")),

        "major_cause":
            str(value("Major_Cause", "Unknown")),


        # -----------------------------------------
        # SEVERITY
        # -----------------------------------------

        "fatality_rate":
            float(value("Fatality_Rate")),

        "injury_rate":
            float(value("Injury_Rate")),

        "death_injury_ratio":
            float(value("Death_Injury_Ratio")),

        "highway_accident_rate":
            float(value("Highway_Accident_Rate")),


        # -----------------------------------------
        # CAUSES
        # -----------------------------------------

        "overspeeding_rate":
            float(value("Overspeeding_Rate")),

        "dangerous_driving_rate":
            float(value("Dangerous_Driving_Rate")),

        "drunk_driving_rate":
            float(value("Drunk_Driving_Rate")),

        "fatigue_rate":
            float(value("Fatigue_Rate")),

        "mechanical_defect_rate":
            float(value("Mechanical_Defect_Rate")),

        "animal_crossing_rate":
            float(value("Animal_Crossing_Rate")),

        "road_infrastructure_rate":
            float(value("Road_Infrastructure_Rate")),


        # -----------------------------------------
        # ROAD TYPES
        # -----------------------------------------

        "national_highways_cases":
            float(value("National Highways - Cases")),

        "state_highways_cases":
            float(value("State Highways - Cases")),

        "expressways_cases":
            float(value("Expressways - Cases")),

        "other_roads_cases":
            float(value("Other Roads - Cases"))

    }


# =====================================================
# AI PREDICTION
# =====================================================

@app.post("/predict")
def predict_risk(data: PredictionInput):

    if model is None or scaler is None:

        raise HTTPException(
            status_code=500,
            detail="Model is not loaded"
        )


    input_data = pd.DataFrame(
        [[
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
        ]],
        columns=features
    )


    # Replace invalid values
    input_data = input_data.replace(
        [np.inf, -np.inf],
        0
    )

    input_data = input_data.fillna(0)


    # Scale
    scaled_data = scaler.transform(
        input_data
    )


    # Prediction
    prediction = model.predict(
        scaled_data
    )[0]


    result = str(prediction)


    return {

        "prediction":
            result,

        "message":
            "Traffic risk classification completed successfully"

    }


# =====================================================
# DEBUG
# =====================================================

@app.get("/debug")
def debug():

    if master_df.empty:

        return {
            "dataset":
                str(DATA_FILE),

            "rows":
                0,

            "states":
                []
        }


    return {

        "dataset":
            str(DATA_FILE),

        "rows":
            len(master_df),

        "state_count":
            master_df["State"].nunique(),

        "states":
            sorted(
                master_df["State"]
                .unique()
                .tolist()
            ),

        "risk_categories":
            master_df["Risk_Category"]
            .value_counts()
            .to_dict()
            if "Risk_Category" in master_df.columns
            else {}

    }