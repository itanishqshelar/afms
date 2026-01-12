# AFMS Backend Setup Guide

Complete guide to set up and run the FastAPI backend for ML predictions.

## 📋 Prerequisites

- **Python 3.8+** installed
- **pip** package manager
- ML model files (`.joblib`) or use mock models for testing

## 🚀 Quick Setup (3 Steps)

### Step 1: Install Dependencies

```bash
cd backend
pip install -r requirements.txt
```

### Step 2: Prepare ML Models

**Option A: Use Real Models**

- Ensure `.joblib` files exist in `../ml-models/`
- Files needed:
  - `delay_risk_model.joblib`
  - `material_anomaly_model.joblib`

**Option B: Create Mock Models (for testing)**

```bash
python create_mock_models.py
```

### Step 3: Start Server

**Windows (PowerShell):**

```bash
.\start.ps1
```

**Windows (Command Prompt):**

```bash
start.bat
```

**Manual Start:**

```bash
uvicorn main:app --reload
```

## 🧪 Verify Installation

### 1. Check Server is Running

Open browser: **http://localhost:8000**

Expected response:

```json
{
  "message": "AFMS ML Prediction API",
  "version": "1.0.0"
}
```

### 2. Check Health Endpoint

Open: **http://localhost:8000/health**

Expected response:

```json
{
  "status": "healthy",
  "models_loaded": {
    "delay_risk_model": true,
    "material_anomaly_model": true
  }
}
```

### 3. View Interactive Docs

Open: **http://localhost:8000/docs**

### 4. Run Test Suite

```bash
python test_api.py
```

## 📁 Backend File Structure

```
backend/
├── main.py                      # FastAPI application (main file)
├── requirements.txt             # Python dependencies
├── test_api.py                  # API test suite
├── create_mock_models.py        # Create mock models for testing
├── start.ps1                    # Windows PowerShell start script
├── start.bat                    # Windows CMD start script
├── README.md                    # API documentation
└── SETUP_GUIDE.md              # This file

../ml-models/
├── delay_risk_model.joblib      # Trained delay risk model
└── material_anomaly_model.joblib # Trained anomaly detector
```

## 🔧 Detailed Setup Steps

### 1. Virtual Environment (Recommended)

**Create virtual environment:**

```bash
python -m venv venv
```

**Activate (Windows PowerShell):**

```bash
.\venv\Scripts\Activate.ps1
```

**Activate (Windows CMD):**

```bash
venv\Scripts\activate.bat
```

**Activate (Linux/Mac):**

```bash
source venv/bin/activate
```

### 2. Install Dependencies

```bash
pip install -r requirements.txt
```

**Dependencies installed:**

- `fastapi` - Web framework
- `uvicorn` - ASGI server
- `pydantic` - Data validation
- `joblib` - Model loading
- `scikit-learn` - ML library
- `numpy` - Numerical computing

### 3. Verify ML Models

**Check if models exist:**

```bash
# From backend/ directory
python -c "from pathlib import Path; print('Delay model exists:', (Path('..') / 'ml-models' / 'delay_risk_model.joblib').exists()); print('Material model exists:', (Path('..') / 'ml-models' / 'material_anomaly_model.joblib').exists())"
```

**If models don't exist, create mock models:**

```bash
python create_mock_models.py
```

### 4. Start Server

**Method 1: Using script (recommended)**

```bash
.\start.ps1    # PowerShell
# or
start.bat      # Command Prompt
```

**Method 2: Manual start**

```bash
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

**Method 3: Direct Python**

```bash
python main.py
```

### 5. Verify Server

**Test health endpoint:**

```bash
curl http://localhost:8000/health
```

**Or open in browser:**

```
http://localhost:8000/docs
```

## 🧪 Testing the API

### Method 1: Interactive API Docs

1. Open: http://localhost:8000/docs
2. Click on any endpoint
3. Click "Try it out"
4. Fill in the form
5. Click "Execute"

### Method 2: Python Test Script

```bash
python test_api.py
```

### Method 3: cURL Commands

**Test Delay Risk:**

```bash
curl -X POST "http://localhost:8000/predict/delay-risk" ^
  -H "Content-Type: application/json" ^
  -d "{\"planned_progress\": 80, \"actual_progress\": 50, \"attendance_rate\": 60, \"days_since_last_dpr\": 7, \"pending_materials\": 12, \"delay_days_so_far\": 5}"
```

**Test Material Anomaly:**

```bash
curl -X POST "http://localhost:8000/predict/material-anomaly" ^
  -H "Content-Type: application/json" ^
  -d "{\"material_issued\": 2000, \"avg_daily_usage\": 30, \"work_completed\": 15, \"worker_count\": 5, \"material_balance\": 50}"
```

### Method 4: Python Requests

```python
import requests

# Test delay risk
response = requests.post(
    "http://localhost:8000/predict/delay-risk",
    json={
        "planned_progress": 75,
        "actual_progress": 60,
        "attendance_rate": 70,
        "days_since_last_dpr": 3,
        "pending_materials": 5,
        "delay_days_so_far": 2
    }
)
print(response.json())
```

## 🔧 Configuration

### Change Port

Edit `main.py` at the bottom:

```python
uvicorn.run(
    "main:app",
    host="0.0.0.0",
    port=8000,  # Change this
    reload=True
)
```

Or use command line:

```bash
uvicorn main:app --reload --port 3001
```

### Configure CORS

Edit `main.py` CORS settings:

```python
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],  # Your React app
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
```

### Logging Level

Edit `main.py`:

```python
logging.basicConfig(level=logging.INFO)  # Change to DEBUG, WARNING, etc.
```

## ⚠️ Troubleshooting

### Issue: "uvicorn: command not found"

**Solution:**

```bash
pip install uvicorn[standard]
# or
python -m uvicorn main:app --reload
```

### Issue: "ModuleNotFoundError: No module named 'fastapi'"

**Solution:**

```bash
pip install -r requirements.txt
```

### Issue: "Models not loaded" warning

**Solution:**

1. Check if `.joblib` files exist in `ml-models/`
2. Run: `python create_mock_models.py`
3. Restart server

### Issue: Port 8000 already in use

**Solution:**

```bash
# Use different port
uvicorn main:app --reload --port 8001
```

### Issue: CORS errors from React

**Solution:** Update CORS origins in `main.py`:

```python
allow_origins=["http://localhost:5173", "http://localhost:3000"]
```

### Issue: Import errors with sklearn

**Solution:**

```bash
pip install scikit-learn==1.3.2
```

## 📡 API Endpoints Reference

### GET /health

Check server and model status

### POST /predict/delay-risk

Predict project delay risk (LOW/MEDIUM/HIGH)

**Request:**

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

### POST /predict/material-anomaly

Detect material usage anomalies (NORMAL/SUSPICIOUS)

**Request:**

```json
{
  "material_issued": 1000.0,
  "avg_daily_usage": 30.0,
  "work_completed": 75.0,
  "worker_count": 10,
  "material_balance": 250.0
}
```

## 🔗 Integration with React Frontend

Update your React components (remove mock API):

**DelayRiskPredictor.jsx:**

```javascript
const predictDelayRisk = async (data) => {
  const response = await fetch("http://localhost:8000/predict/delay-risk", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    throw new Error("Prediction failed");
  }

  return await response.json();
};
```

**MaterialAnomalyDetector.jsx:**

```javascript
const detectMaterialAnomaly = async (data) => {
  const response = await fetch(
    "http://localhost:8000/predict/material-anomaly",
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    }
  );

  if (!response.ok) {
    throw new Error("Detection failed");
  }

  return await response.json();
};
```

## 🎯 Production Deployment

### Environment Variables

Create `.env` file:

```
API_HOST=0.0.0.0
API_PORT=8000
CORS_ORIGINS=http://yourdomain.com
LOG_LEVEL=INFO
```

### Running in Production

```bash
# Install production server
pip install gunicorn

# Run with gunicorn
gunicorn main:app -w 4 -k uvicorn.workers.UvicornWorker --bind 0.0.0.0:8000
```

### Security Considerations

1. **CORS**: Specify exact origins, not `*`
2. **HTTPS**: Use reverse proxy (nginx) with SSL
3. **Rate Limiting**: Add middleware for API rate limiting
4. **Authentication**: Add API key or JWT authentication
5. **Validation**: Pydantic handles input validation

## 📊 Performance Tips

1. **Models loaded at startup** - Fast predictions
2. **Use production ASGI server** - Gunicorn with Uvicorn workers
3. **Enable response compression** - Add gzip middleware
4. **Cache responses** - For identical requests
5. **Monitor logs** - Track prediction times

## 🆘 Getting Help

- **FastAPI Docs**: https://fastapi.tiangolo.com/
- **Check logs**: Server console output
- **Test endpoints**: Use `/docs` interactive interface
- **Validate models**: Run `create_mock_models.py` to test

## ✅ Checklist

Before running in production:

- [ ] Real trained models loaded (not mock)
- [ ] CORS configured for your domain
- [ ] Environment variables set
- [ ] Logging configured properly
- [ ] API tests passing
- [ ] Error handling tested
- [ ] Production server (gunicorn) configured
- [ ] HTTPS enabled
- [ ] Rate limiting added (optional)
- [ ] Authentication added (optional)

---

**Status**: ✅ Ready to Run
**Python**: 3.8+
**Framework**: FastAPI 0.104.1
**Server**: Uvicorn
