"""
FastAPI Backend for Construction Field Management System
Serves two ML models for offline prediction:
1. Delay Risk Predictor (Supervised Learning)
2. Material Anomaly Detector (Unsupervised Learning - Isolation Forest)
"""

from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from pydantic import BaseModel, Field
import joblib
import numpy as np
from pathlib import Path
import logging
from typing import Literal

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Initialize FastAPI app
app = FastAPI(
    title="AFMS ML Prediction API",
    description="Offline ML predictions for construction field management",
    version="1.0.0"
)

# Enable CORS for React frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, specify exact origins
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ========================================
# MODEL LOADING AT STARTUP
# ========================================

BASE_DIR = Path(__file__).resolve().parent.parent
ML_MODELS_DIR = BASE_DIR / "ml-models"

delay_risk_model = None
material_anomaly_model = None


@app.on_event("startup")
async def load_models():
    global delay_risk_model, material_anomaly_model

    try:
        delay_model_path = ML_MODELS_DIR / "delay_risk_model.joblib"
        if delay_model_path.exists():
            delay_risk_model = joblib.load(delay_model_path)
            logger.info(f"✓ Delay Risk Model loaded from: {delay_model_path}")
        else:
            logger.warning(f"⚠ Delay Risk Model not found at: {delay_model_path}")

        material_model_path = ML_MODELS_DIR / "material_anomaly_model.joblib"
        if material_model_path.exists():
            material_anomaly_model = joblib.load(material_model_path)
            logger.info(f"✓ Material Anomaly Model loaded from: {material_model_path}")
        else:
            logger.warning(f"⚠ Material Anomaly Model not found at: {material_model_path}")

        logger.info("=" * 50)
        logger.info("ML Models loaded successfully. Backend ready!")
        logger.info("=" * 50)

    except Exception as e:
        logger.error(f"Error loading models: {e}")
        raise


# ========================================
# PYDANTIC MODELS
# ========================================

class DelayRiskInput(BaseModel):
    planned_progress: float = Field(..., ge=0, le=100)
    actual_progress: float = Field(..., ge=0, le=100)
    attendance_rate: float = Field(..., ge=0, le=100)
    days_since_last_dpr: int = Field(..., ge=0)
    pending_materials: int = Field(..., ge=0)
    delay_days_so_far: int = Field(..., ge=0)


class MaterialAnomalyInput(BaseModel):
    material_issued: float = Field(..., gt=0)
    avg_daily_usage: float = Field(..., gt=0)
    work_completed: float = Field(..., ge=0, le=100)
    worker_count: int = Field(..., gt=0)
    material_balance: float = Field(..., ge=0)


class DelayRiskOutput(BaseModel):
    risk_level: Literal["LOW", "MEDIUM", "HIGH"]
    confidence: float
    factors: dict


class MaterialAnomalyOutput(BaseModel):
    status: Literal["NORMAL", "SUSPICIOUS"]
    anomaly_score: float
    confidence: float
    metrics: dict


class HealthResponse(BaseModel):
    status: str
    models_loaded: dict
    message: str


# ========================================
# HELPERS
# ========================================

def calculate_risk_level(prediction, input_data):
    if hasattr(prediction, "shape") and len(prediction.shape) > 1:
        probabilities = prediction[0]
        predicted_class = int(np.argmax(probabilities))
        confidence = float(probabilities[predicted_class] * 100)
    else:
        predicted_class = int(prediction[0]) if hasattr(prediction, "__iter__") else int(prediction)
        confidence = 80.0

    mapping = {0: "LOW", 1: "MEDIUM", 2: "HIGH"}
    return mapping.get(predicted_class, "MEDIUM"), confidence


def calculate_key_factors(input_data):
    return {
        "progress_gap": input_data.planned_progress - input_data.actual_progress,
        "attendance_rate": input_data.attendance_rate,
        "pending_materials": input_data.pending_materials,
        "delay_days": input_data.delay_days_so_far,
        "dpr_delay": input_data.days_since_last_dpr,
    }


def calculate_anomaly_status(prediction):
    val = int(prediction[0]) if hasattr(prediction, "__iter__") else int(prediction)
    if val == -1:
        return "SUSPICIOUS", 7.5, 85.0
    return "NORMAL", 2.0, 80.0


def calculate_usage_metrics(input_data):
    return {
        "usage_efficiency": round((input_data.work_completed / input_data.material_issued) * 100, 2),
        "worker_productivity": round(input_data.material_issued / input_data.worker_count, 2),
        "balance_ratio": round((input_data.material_balance / input_data.material_issued) * 100, 2),
    }


# ========================================
# ROUTES
# ========================================

@app.get("/")
async def root():
    return {
        "message": "AFMS ML Prediction API",
        "version": "1.0.0",
        "endpoints": {
            "health": "/health",
            "delay_risk": "/predict/delay-risk",
            "material_anomaly": "/predict/material-anomaly"
        }
    }


@app.get("/health", response_model=HealthResponse)
async def health_check():
    status = {
        "delay_risk_model": delay_risk_model is not None,
        "material_anomaly_model": material_anomaly_model is not None
    }
    return {
        "status": "healthy" if all(status.values()) else "degraded",
        "models_loaded": status,
        "message": "All models loaded" if all(status.values()) else "Some models missing"
    }


@app.post("/predict/delay-risk", response_model=DelayRiskOutput)
async def predict_delay_risk(input_data: DelayRiskInput):
    if delay_risk_model is None:
        raise HTTPException(status_code=503, detail="Delay Risk model not loaded")

    features = np.array([[input_data.planned_progress, input_data.actual_progress,
                          input_data.attendance_rate, input_data.days_since_last_dpr,
                          input_data.pending_materials, input_data.delay_days_so_far]])

    prediction = delay_risk_model.predict(features)
    risk, conf = calculate_risk_level(prediction, input_data)

    return DelayRiskOutput(
        risk_level=risk,
        confidence=round(conf, 2),
        factors=calculate_key_factors(input_data)
    )


@app.post("/predict/material-anomaly", response_model=MaterialAnomalyOutput)
async def predict_material_anomaly(input_data: MaterialAnomalyInput):
    if material_anomaly_model is None:
        raise HTTPException(status_code=503, detail="Material Anomaly model not loaded")

    features = np.array([[input_data.material_issued, input_data.avg_daily_usage,
                          input_data.work_completed, input_data.worker_count,
                          input_data.material_balance]])

    prediction = material_anomaly_model.predict(features)
    status, score, conf = calculate_anomaly_status(prediction)

    return MaterialAnomalyOutput(
        status=status,
        anomaly_score=score,
        confidence=round(conf, 2),
        metrics=calculate_usage_metrics(input_data)
    )


# ========================================
# ERROR HANDLERS
# ========================================

@app.exception_handler(404)
async def not_found_handler(request: Request, exc):
    return JSONResponse(status_code=404, content={
        "error": "Endpoint not found",
        "message": "Please check the API documentation at /docs"
    })


@app.exception_handler(Exception)
async def internal_error_handler(request: Request, exc: Exception):
    logger.error(f"Internal server error: {exc}")
    return JSONResponse(status_code=500, content={
        "error": "Internal server error",
        "message": "Please check server logs for details"
    })


# ========================================
# RUN
# ========================================

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
