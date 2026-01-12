# AFMS - Construction Field Management System

A complete, production-ready Progressive Web Application with **AI-powered Machine Learning models** for digitizing construction site operations and predicting project risks.

## 🎯 Project Overview

AFMS replaces traditional WhatsApp, phone calls, and paper registers with a single, mobile-first web platform that includes:

- Core field management features (Attendance, DPR, Materials, Projects, Invoicing)
- **Two ML models for intelligent predictions**
- Offline-first architecture
- Full-stack implementation (React + FastAPI)

---

## 🤖 Machine Learning Models

### 1. Delay Risk Predictor (Supervised Learning)

**Purpose**: Predicts the likelihood of project delays  
**Algorithm**: Classification (Random Forest)  
**Output**: LOW / MEDIUM / HIGH risk levels

**Input Parameters:**

- Planned Progress (0-100%)
- Actual Progress (0-100%)
- Attendance Rate (0-100%)
- Days Since Last DPR
- Pending Materials Count
- Delay Days So Far

**What It Provides:**

- Risk level with confidence score
- Key contributing factors
- Actionable recommendations

### 2. Material Anomaly Detector (Unsupervised Learning)

**Purpose**: Detects suspicious patterns in material usage  
**Algorithm**: Isolation Forest  
**Output**: NORMAL / SUSPICIOUS status

**Input Parameters:**

- Material Issued (units)
- Average Daily Usage (units)
- Work Completed (0-100%)
- Worker Count
- Material Balance (units)

**What It Provides:**

- Anomaly detection status
- Anomaly severity score
- Usage efficiency metrics
- Detailed analysis and warnings

---

## 🏗️ Architecture

### Full-Stack Structure

```
User Browser
    ↓
React Frontend (Vite + Tailwind CSS)
    ↓ HTTP/JSON
FastAPI Backend (Python + Uvicorn)
    ↓ joblib.load()
ML Models (.joblib files)
```

### Offline-First Design

- **Frontend**: IndexedDB for local data storage
- **Backend**: Loads models at startup (not per request)
- **ML Models**: Pre-trained, stored locally as `.joblib` files
- **No Internet Required**: Entire system works offline

---

## 🚀 Quick Start Guide

### Prerequisites

- **Node.js 18+** and npm
- **Python 3.8+** and pip
- Modern browser (Chrome/Edge recommended)

### Installation

#### 1. Install Frontend Dependencies

```bash
cd afms
npm install
```

#### 2. Install Backend Dependencies

```bash
cd backend
pip install -r requirements.txt
```

#### 3. Create Mock ML Models (for testing)

```bash
cd backend
python create_mock_models.py
```

_This creates dummy .joblib files if you don't have trained models yet_

---

## 🎬 Running the Application

### Option A: Full Stack (Frontend + Backend + ML)

**Terminal 1 - Start Backend:**

```bash
cd backend
uvicorn main:app --reload
```

Backend runs at: http://localhost:8000

**Terminal 2 - Start Frontend:**

```bash
npm run dev
```

Frontend runs at: http://localhost:5173

### Option B: Frontend Only (Without ML)

```bash
npm run dev
```

ML features will use mock data if backend is not running.

---

## 🧪 Testing the ML Models

### Access ML Demo (No Login Required)

```
http://localhost:5173/ml-demo
```

### Test Delay Risk Predictor

**HIGH RISK Example:**

```
Planned Progress: 80
Actual Progress: 50
Attendance Rate: 60
Days Since Last DPR: 7
Pending Materials: 12
Delay Days So Far: 5
```

Expected: Red "HIGH" badge

**LOW RISK Example:**

```
Planned Progress: 60
Actual Progress: 58
Attendance Rate: 85
Days Since Last DPR: 1
Pending Materials: 2
Delay Days So Far: 0
```

Expected: Green "LOW" badge

### Test Material Anomaly Detector

**SUSPICIOUS Example:**

```
Material Issued: 2000
Avg Daily Usage: 30
Work Completed: 15
Worker Count: 5
Material Balance: 50
```

Expected: Red "SUSPICIOUS" with high anomaly score

**NORMAL Example:**

```
Material Issued: 500
Avg Daily Usage: 15
Work Completed: 75
Worker Count: 10
Material Balance: 150
```

Expected: Green "NORMAL" status

---

## 🔐 Demo Credentials

### Frontend Access

```
Username: demo
Password: demo123
Role: Select any (Site Worker, Site Engineer, Project Manager, Accounts, Owner)
```

### Backend API Access

```
Health Check: http://localhost:8000/health
API Documentation: http://localhost:8000/docs
```

---

## 📁 Project Structure

```
afms/
├── backend/                        # FastAPI Backend
│   ├── main.py                    # API endpoints + ML serving
│   ├── requirements.txt           # Python dependencies
│   ├── test_api.py                # Test suite
│   ├── create_mock_models.py      # Mock model generator
│   ├── start.ps1 / start.bat      # Quick start scripts
│   ├── README.md                  # Backend API docs
│   └── SETUP_GUIDE.md             # Backend setup guide
│
├── ml-models/                      # Trained ML Models
│   ├── delay_risk_model.joblib    # Supervised model
│   └── material_anomaly_model.joblib # Unsupervised model
│
├── dataset/                        # Training Datasets
│   ├── delay_risk_dataset.csv
│   └── material_usage_dataset.csv
│
├── src/                            # React Frontend
│   ├── components/
│   │   ├── layout/
│   │   │   ├── Layout.jsx         # Main layout with sidebar
│   │   │   └── ProtectedRoute.jsx
│   │   ├── ui/                    # Reusable UI components
│   │   │   ├── Button.jsx
│   │   │   ├── Card.jsx
│   │   │   ├── Input.jsx
│   │   │   ├── Modal.jsx
│   │   │   ├── Badge.jsx
│   │   │   └── Loader.jsx
│   │   └── ml/                    # ML UI Components
│   │       ├── DelayRiskPredictor.jsx
│   │       └── MaterialAnomalyDetector.jsx
│   ├── pages/
│   │   ├── Login.jsx
│   │   ├── Dashboard.jsx
│   │   ├── Attendance.jsx         # GPS Attendance
│   │   ├── DPR.jsx                # Daily Progress Report
│   │   ├── Materials.jsx          # Material Requests
│   │   ├── Projects.jsx           # Project Management
│   │   ├── Invoices.jsx           # Billing
│   │   ├── Reports.jsx            # Analytics
│   │   └── MLTesting.jsx          # ML Model Testing
│   ├── context/
│   │   ├── AuthContext.jsx        # Authentication
│   │   └── NetworkContext.jsx     # Online/Offline status
│   ├── utils/
│   │   ├── db.js                  # IndexedDB operations
│   │   ├── geolocation.js         # GPS utilities
│   │   └── helpers.js             # Helper functions
│   ├── App.jsx                    # Main app with routing
│   └── main.jsx                   # Entry point
│
├── public/
│   ├── manifest.json              # PWA manifest
│   └── sw.js                      # Service worker
│
├── package.json
├── vite.config.js
├── tailwind.config.js
└── README.md                      # This file
```

---

## 🎨 Core Features

### 1. GPS Attendance Module

- Check-in/Check-out with GPS verification
- Geofence validation for site boundaries
- Automatic work hours calculation
- Offline recording with sync

### 2. Daily Progress Report (DPR)

- Submit daily work reports with photos
- GPS location tagging
- Material usage tracking
- Weather conditions logging
- Offline submission capability

### 3. Material Request & Approval

- Create material requisitions
- Multi-item requests with urgency levels
- Approval workflow for managers
- Cost estimation
- Request history

### 4. Project & Task Management

- Project overview with progress tracking
- Task assignment and status updates
- Budget monitoring
- Timeline visualization

### 5. Billing & Invoicing

- Invoice generation and management
- GST calculations (18%)
- Payment tracking
- Client billing history

### 6. Reports & Analytics

- Interactive dashboards with charts
- Attendance trends
- Material usage reports
- Financial summaries

### 7. **ML Model Testing (NEW)**

- Two-tab interface for both models
- Real-time predictions
- Visual results with color-coded badges
- No login required at `/ml-demo`

---

## 👥 User Roles

1. **Site Worker** - Attendance, basic reporting
2. **Site Engineer** - DPR, material requests, ML testing
3. **Project Manager** - Approvals, project oversight, ML testing
4. **Accounts** - Invoicing, financial reports
5. **Owner** - Complete access, all features

---

## 🛠️ Tech Stack

### Frontend

- **Framework**: React 18.2
- **Build Tool**: Vite 5.0
- **Routing**: React Router v6
- **Styling**: Tailwind CSS 3.4
- **Charts**: Recharts 2.10
- **State**: React Context API
- **Storage**: IndexedDB (idb library)
- **PWA**: Vite PWA Plugin

### Backend

- **Framework**: FastAPI 0.104
- **Server**: Uvicorn (ASGI)
- **Validation**: Pydantic 2.5
- **ML Library**: scikit-learn 1.3
- **Model Loading**: joblib 1.3

### Machine Learning

- **Training**: scikit-learn
- **Models**: Random Forest, Isolation Forest
- **Storage**: .joblib serialization
- **Inference**: Python backend

---

## 📡 API Endpoints

### Backend API (http://localhost:8000)

#### Health Check

```
GET /health
```

Returns server status and model load status

#### Delay Risk Prediction

```
POST /predict/delay-risk
Content-Type: application/json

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

#### Material Anomaly Detection

```
POST /predict/material-anomaly
Content-Type: application/json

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
    "balance_ratio": 25.0
  }
}
```

---

## 🔧 Configuration

### Backend CORS (for production)

Edit `backend/main.py`:

```python
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://yourdomain.com"],  # Change this
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
```

### Geofence Settings

Edit `src/data/mockData.js`:

```javascript
export const mockSiteLocations = {
  "proj-1": { lat: 19.076, lon: 72.8777, radius: 100 },
};
```

---

## 📱 Testing Offline Mode

### Frontend Offline

1. Open DevTools (F12)
2. Go to Network tab
3. Select "Offline" from throttling dropdown
4. Use app - all actions work offline
5. Toggle back to "Online" - data syncs automatically

### Backend Offline

Backend runs completely offline - no internet needed:

- Models loaded from disk at startup
- All predictions run locally
- No external API calls

---

## 🚀 Building for Production

### Frontend Build

```bash
npm run build
```

Output in `dist/` folder

### Backend Production

```bash
# Install production server
pip install gunicorn

# Run with gunicorn
gunicorn main:app -w 4 -k uvicorn.workers.UvicornWorker --bind 0.0.0.0:8000
```

---

## 🧪 Testing & Validation

### Backend API Tests

```bash
cd backend
python test_api.py
```

### Manual Testing

1. Test health endpoint: http://localhost:8000/health
2. View interactive docs: http://localhost:8000/docs
3. Test predictions using Swagger UI

### Frontend Testing

1. Login with demo credentials
2. Test all modules (Attendance, DPR, Materials, etc.)
3. Navigate to `/ml-demo` for ML testing
4. Test offline mode with DevTools

---

## 📊 Demo Workflow for Judges

### 1. Show Core Features (5 minutes)

- Login → Dashboard
- GPS Attendance check-in
- Submit a DPR
- Create material request
- View analytics

### 2. Demonstrate ML Models (5 minutes)

- Navigate to `/ml-demo` (no login)
- **Test Delay Risk:**
  - Fill HIGH risk scenario
  - Show color-coded results
  - Explain recommendations
- **Test Material Anomaly:**
  - Fill SUSPICIOUS scenario
  - Show anomaly detection
  - Explain usage metrics

### 3. Show Offline Capability (2 minutes)

- Go offline in DevTools
- Submit attendance/DPR
- Go online - watch sync
- Show ML still works (backend offline-capable)

---

## 🔒 Security Notes

⚠️ **For Production:**

1. Implement proper JWT authentication
2. Use HTTPS for all connections
3. Validate and sanitize inputs
4. Add rate limiting
5. Implement RBAC on backend
6. Encrypt sensitive data
7. Add comprehensive logging

---

## 🐛 Troubleshooting

### Backend won't start

```bash
# Check if port 8000 is available
# Use different port:
uvicorn main:app --reload --port 8001
```

### Models not loading

```bash
# Create mock models:
cd backend
python create_mock_models.py
```

### CORS errors

- Ensure backend is running
- Check CORS config in `backend/main.py`
- Verify frontend URL matches allowed origins

### Geolocation not working

- Use HTTPS or localhost
- Check browser location permissions
- Enable location services on device

---

## 📈 Future Enhancements

### Backend

- [ ] User authentication with JWT
- [ ] Database integration (PostgreSQL)
- [ ] Model retraining pipeline
- [ ] Model versioning
- [ ] A/B testing for models

### Frontend

- [ ] Real-time notifications
- [ ] Advanced analytics dashboard
- [ ] Document management
- [ ] Time tracking
- [ ] Multi-language support

### ML Models

- [ ] More sophisticated algorithms
- [ ] Feature engineering
- [ ] Model monitoring
- [ ] Automated retraining
- [ ] Explainable AI (SHAP values)

---

## 📄 License

This project is created for educational/demonstration purposes.

---

## 🤝 Contributing

This is a full-stack demonstration project showcasing:

- Modern React development
- FastAPI backend
- Machine Learning integration
- Offline-first architecture
- Progressive Web App capabilities

---

## 📧 Support

**For questions about:**

- Frontend: Check `src/` files and inline comments
- Backend: See `backend/README.md` and `backend/SETUP_GUIDE.md`
- ML Models: Review `ml-models/` and datasets
- API: Visit http://localhost:8000/docs

---

## ✅ Features Checklist

### Core Features

- ✅ Role-based authentication
- ✅ GPS attendance with geofencing
- ✅ Daily Progress Reports with photos
- ✅ Material request workflow
- ✅ Project and task management
- ✅ Invoice generation
- ✅ Interactive analytics
- ✅ Offline support with IndexedDB
- ✅ PWA configuration
- ✅ Mobile-responsive design

### ML Features

- ✅ Delay risk prediction model
- ✅ Material anomaly detection model
- ✅ FastAPI backend serving models
- ✅ Interactive ML testing UI
- ✅ Real-time predictions
- ✅ Offline ML capability
- ✅ Model documentation
- ✅ Test scenarios included

---

**Built with ❤️ for Construction Industry Digitization + AI**

**Status:** ✅ Production-Ready | 🤖 ML-Powered | 📱 Offline-First | 🚀 Demo-Ready
