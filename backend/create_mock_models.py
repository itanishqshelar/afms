"""
Create Mock ML Models for Testing
This script generates dummy .joblib files if the real trained models don't exist yet.
Use this ONLY for testing the backend - replace with real trained models later!
"""

import joblib
import numpy as np
from sklearn.ensemble import RandomForestClassifier, IsolationForest
from pathlib import Path

# Get project paths
BASE_DIR = Path(__file__).resolve().parent.parent
ML_MODELS_DIR = BASE_DIR / "ml-models"

# Create ml-models directory if it doesn't exist
ML_MODELS_DIR.mkdir(exist_ok=True)

def create_mock_delay_risk_model():
    """
    Create a mock supervised classification model for delay risk prediction.
    This is a simple Random Forest classifier for demonstration.
    """
    print("Creating mock Delay Risk Model...")
    
    # Create dummy training data
    # Features: planned_progress, actual_progress, attendance_rate, 
    #           days_since_last_dpr, pending_materials, delay_days_so_far
    X_train = np.array([
        [80, 75, 85, 1, 2, 0],   # LOW risk
        [70, 68, 80, 2, 3, 1],   # LOW risk
        [75, 60, 70, 3, 5, 2],   # MEDIUM risk
        [80, 55, 65, 5, 8, 3],   # MEDIUM risk
        [85, 45, 60, 7, 12, 5],  # HIGH risk
        [90, 50, 55, 10, 15, 7], # HIGH risk
    ])
    
    # Labels: 0=LOW, 1=MEDIUM, 2=HIGH
    y_train = np.array([0, 0, 1, 1, 2, 2])
    
    # Train a simple Random Forest classifier
    model = RandomForestClassifier(n_estimators=10, random_state=42)
    model.fit(X_train, y_train)
    
    # Save model
    model_path = ML_MODELS_DIR / "delay_risk_model.joblib"
    joblib.dump(model, model_path)
    
    print(f"✓ Mock Delay Risk Model saved to: {model_path}")
    return model_path


def create_mock_material_anomaly_model():
    """
    Create a mock unsupervised anomaly detection model.
    Uses Isolation Forest for demonstration.
    """
    print("Creating mock Material Anomaly Model...")
    
    # Create dummy training data (normal patterns)
    # Features: material_issued, avg_daily_usage, work_completed, 
    #           worker_count, material_balance
    X_train = np.array([
        [1000, 30, 75, 10, 250],   # Normal
        [800, 25, 70, 8, 200],     # Normal
        [1200, 35, 80, 12, 300],   # Normal
        [900, 28, 72, 9, 225],     # Normal
        [5000, 30, 15, 5, 50],     # Anomaly (high issuance, low progress)
        [2000, 50, 10, 3, 100],    # Anomaly (suspicious usage)
    ])
    
    # Train Isolation Forest
    model = IsolationForest(contamination=0.3, random_state=42)
    model.fit(X_train)
    
    # Save model
    model_path = ML_MODELS_DIR / "material_anomaly_model.joblib"
    joblib.dump(model, model_path)
    
    print(f"✓ Mock Material Anomaly Model saved to: {model_path}")
    return model_path


def main():
    """Main function to create all mock models"""
    print("\n" + "=" * 60)
    print("  Creating Mock ML Models for Testing")
    print("=" * 60)
    print()
    print("⚠️  WARNING: These are MOCK models for testing only!")
    print("   Replace with real trained models for production.")
    print()
    
    # Check if models already exist
    delay_model_path = ML_MODELS_DIR / "delay_risk_model.joblib"
    material_model_path = ML_MODELS_DIR / "material_anomaly_model.joblib"
    
    if delay_model_path.exists() or material_model_path.exists():
        print("⚠️  Model files already exist!")
        response = input("   Overwrite existing models? (yes/no): ").lower()
        if response != 'yes':
            print("Aborting. No changes made.")
            return
    
    # Create mock models
    create_mock_delay_risk_model()
    create_mock_material_anomaly_model()
    
    print()
    print("=" * 60)
    print("✓ Mock models created successfully!")
    print("=" * 60)
    print()
    print("Next steps:")
    print("1. Start the backend server: python main.py")
    print("2. Test the API: python test_api.py")
    print("3. Replace with real trained models when ready")
    print()


if __name__ == "__main__":
    main()
