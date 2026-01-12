# AFMS Backend - ML Prediction API

FastAPI backend serving two machine learning models for Construction Field Management System.

## 🚀 Quick Start

### 1. Install Dependencies

```bash
cd backend
pip install -r requirements.txt
```

### 2. Run the Server

```bash
# From backend/ directory
uvicorn main:app --reload

# Or run directly
python main.py
```

The server will start at: **http://localhost:8000**

### 3. Access API Documentation

- **Interactive Docs**: http://localhost:8000/docs
- **Alternative Docs**: http://localhost:8000/redoc

## 📡 API Endpoints

### Health Check

```
GET /health
```

**Response:**

```json
{
  "status": "healthy",
  "models_loaded": {
    "delay_risk_model": true,
    "material_anomaly_model": true
  },
  "message": "All models loaded"
}
```

---

### Delay Risk Prediction

```
POST /predict/delay-risk
Content-Type: application/json
```

**Request Body:**

```json
{
  "planned_progress": 75.0,
  "actual_progress": 60.0,
  "attendance_rate": 70.0,
  "days_since_last_dpr": 3,
  "pending_materials": 5,
  "delay_days_so_far": 2
}
```

**Response:**

```json
{
  "risk_level": "MEDIUM",
  "confidence": 85.5,
  "factors": {
    "progress_gap": 15.0,
    "attendance_rate": 70.0,
    "pending_materials": 5,
    "delay_days": 2,
    "dpr_delay": 3
  }
}
```

---

### Material Anomaly Detection

```
POST /predict/material-anomaly
Content-Type: application/json
```

**Request Body:**

```json
{
  "material_issued": 1000.0,
  "avg_daily_usage": 30.0,
  "work_completed": 75.0,
  "worker_count": 10,
  "material_balance": 250.0
}
```

**Response:**

```json
{
  "status": "NORMAL",
  "anomaly_score": 2.0,
  "confidence": 80.0,
  "metrics": {
    "usage_efficiency": 7.5,
    "worker_productivity": 100.0,
    "balance_ratio": 25.0,
    "material_issued": 1000.0,
    "work_completed": 75.0
  }
}
```

## 🧪 Testing with cURL

### Test Delay Risk

```bash
curl -X POST "http://localhost:8000/predict/delay-risk" \
  -H "Content-Type: application/json" \
  -d '{
    "planned_progress": 80,
    "actual_progress": 50,
    "attendance_rate": 60,
    "days_since_last_dpr": 7,
    "pending_materials": 12,
    "delay_days_so_far": 5
  }'
```

### Test Material Anomaly

```bash
curl -X POST "http://localhost:8000/predict/material-anomaly" \
  -H "Content-Type: application/json" \
  -d '{
    "material_issued": 2000,
    "avg_daily_usage": 30,
    "work_completed": 15,
    "worker_count": 5,
    "material_balance": 50
  }'
```

## 🧪 Testing with Python

```python
import requests

# Test delay risk prediction
delay_data = {
    "planned_progress": 75.0,
    "actual_progress": 60.0,
    "attendance_rate": 70.0,
    "days_since_last_dpr": 3,
    "pending_materials": 5,
    "delay_days_so_far": 2
}

response = requests.post(
    "http://localhost:8000/predict/delay-risk",
    json=delay_data
)
print(response.json())

# Test material anomaly detection
material_data = {
    "material_issued": 1000.0,
    "avg_daily_usage": 30.0,
    "work_completed": 75.0,
    "worker_count": 10,
    "material_balance": 250.0
}

response = requests.post(
    "http://localhost:8000/predict/material-anomaly",
    json=material_data
)
print(response.json())
```

## 📁 Project Structure

```
backend/
├── main.py              # FastAPI application
├── requirements.txt     # Python dependencies
└── README.md           # This file

../ml-models/
├── delay_risk_model.joblib          # Trained delay risk model
└── material_anomaly_model.joblib    # Trained anomaly detection model
```

## 🔧 Configuration

### CORS Settings

By default, CORS is enabled for all origins (`allow_origins=["*"]`).

**For production**, update in `main.py`:

```python
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],  # Your React app URL
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
```

### Port Configuration

Default port: **8000**

To change:

```bash
uvicorn main:app --reload --port 3001
```

## ⚠️ Troubleshooting

### Models Not Loading

**Error**: "Delay Risk model not loaded"

**Solution**:

1. Verify `.joblib` files exist in `../ml-models/`
2. Check file paths in logs
3. Ensure models were trained with same scikit-learn version

### CORS Errors

**Error**: "CORS policy blocked"

**Solution**: Ensure CORS middleware is properly configured in `main.py`

### Port Already in Use

**Error**: "Address already in use"

**Solution**:

```bash
# Use a different port
uvicorn main:app --reload --port 8001
```

## 📊 Model Details

### Delay Risk Predictor

- **Type**: Supervised Learning (Classification)
- **Output**: LOW, MEDIUM, HIGH
- **Features**: 6 input variables
- **Model File**: `delay_risk_model.joblib`

### Material Anomaly Detector

- **Type**: Unsupervised Learning (Isolation Forest)
- **Output**: NORMAL, SUSPICIOUS
- **Features**: 5 input variables
- **Model File**: `material_anomaly_model.joblib`

## 🔒 Offline Capability

✅ This backend works **completely offline**

- No internet connection required
- No external API calls
- All predictions run locally
- Models loaded from disk at startup

## 📝 Notes

- Models are loaded once at startup for performance
- Input validation handled by Pydantic
- Comprehensive error handling and logging
- Ready for React frontend integration

## 🎯 Integration with React Frontend

Update your React components to use real API:

```javascript
// DelayRiskPredictor.jsx
const predictDelayRisk = async (data) => {
  const response = await fetch("http://localhost:8000/predict/delay-risk", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  return await response.json();
};

// MaterialAnomalyDetector.jsx
const detectMaterialAnomaly = async (data) => {
  const response = await fetch(
    "http://localhost:8000/predict/material-anomaly",
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    }
  );
  return await response.json();
};
```

---

**Status**: ✅ Ready for Production
**Python Version**: 3.8+
**Framework**: FastAPI 0.104.1
