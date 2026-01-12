"""
Test script for AFMS ML Prediction API
Run this after starting the FastAPI server to verify endpoints
"""

import requests
import json
from typing import Dict, Any

# API base URL
BASE_URL = "http://localhost:8000"

def print_response(title: str, response: requests.Response):
    """Pretty print API response"""
    print("\n" + "=" * 60)
    print(f"  {title}")
    print("=" * 60)
    print(f"Status Code: {response.status_code}")
    print(f"Response:")
    print(json.dumps(response.json(), indent=2))


def test_health_check():
    """Test health check endpoint"""
    try:
        response = requests.get(f"{BASE_URL}/health")
        print_response("Health Check", response)
        return response.status_code == 200
    except Exception as e:
        print(f"❌ Health check failed: {e}")
        return False


def test_delay_risk_low():
    """Test delay risk prediction - LOW risk scenario"""
    data = {
        "planned_progress": 60.0,
        "actual_progress": 58.0,
        "attendance_rate": 85.0,
        "days_since_last_dpr": 1,
        "pending_materials": 2,
        "delay_days_so_far": 0
    }
    
    try:
        response = requests.post(
            f"{BASE_URL}/predict/delay-risk",
            json=data
        )
        print_response("Delay Risk Prediction - LOW RISK", response)
        return response.status_code == 200
    except Exception as e:
        print(f"❌ Delay risk (LOW) test failed: {e}")
        return False


def test_delay_risk_high():
    """Test delay risk prediction - HIGH risk scenario"""
    data = {
        "planned_progress": 80.0,
        "actual_progress": 50.0,
        "attendance_rate": 60.0,
        "days_since_last_dpr": 7,
        "pending_materials": 12,
        "delay_days_so_far": 5
    }
    
    try:
        response = requests.post(
            f"{BASE_URL}/predict/delay-risk",
            json=data
        )
        print_response("Delay Risk Prediction - HIGH RISK", response)
        return response.status_code == 200
    except Exception as e:
        print(f"❌ Delay risk (HIGH) test failed: {e}")
        return False


def test_material_anomaly_normal():
    """Test material anomaly detection - NORMAL scenario"""
    data = {
        "material_issued": 500.0,
        "avg_daily_usage": 15.0,
        "work_completed": 75.0,
        "worker_count": 10,
        "material_balance": 150.0
    }
    
    try:
        response = requests.post(
            f"{BASE_URL}/predict/material-anomaly",
            json=data
        )
        print_response("Material Anomaly Detection - NORMAL", response)
        return response.status_code == 200
    except Exception as e:
        print(f"❌ Material anomaly (NORMAL) test failed: {e}")
        return False


def test_material_anomaly_suspicious():
    """Test material anomaly detection - SUSPICIOUS scenario"""
    data = {
        "material_issued": 2000.0,
        "avg_daily_usage": 30.0,
        "work_completed": 15.0,
        "worker_count": 5,
        "material_balance": 50.0
    }
    
    try:
        response = requests.post(
            f"{BASE_URL}/predict/material-anomaly",
            json=data
        )
        print_response("Material Anomaly Detection - SUSPICIOUS", response)
        return response.status_code == 200
    except Exception as e:
        print(f"❌ Material anomaly (SUSPICIOUS) test failed: {e}")
        return False


def test_validation_error():
    """Test input validation with invalid data"""
    data = {
        "planned_progress": 150.0,  # Invalid: > 100
        "actual_progress": -10.0,   # Invalid: < 0
        "attendance_rate": 70.0,
        "days_since_last_dpr": 3,
        "pending_materials": 5,
        "delay_days_so_far": 2
    }
    
    try:
        response = requests.post(
            f"{BASE_URL}/predict/delay-risk",
            json=data
        )
        print_response("Validation Error Test", response)
        return response.status_code == 422  # Validation error
    except Exception as e:
        print(f"❌ Validation test failed: {e}")
        return False


def run_all_tests():
    """Run all API tests"""
    print("\n" + "🚀" * 30)
    print("  AFMS ML API - Test Suite")
    print("🚀" * 30)
    
    tests = [
        ("Health Check", test_health_check),
        ("Delay Risk - LOW", test_delay_risk_low),
        ("Delay Risk - HIGH", test_delay_risk_high),
        ("Material Anomaly - NORMAL", test_material_anomaly_normal),
        ("Material Anomaly - SUSPICIOUS", test_material_anomaly_suspicious),
        ("Validation Error", test_validation_error)
    ]
    
    results = []
    for test_name, test_func in tests:
        try:
            result = test_func()
            results.append((test_name, result))
        except Exception as e:
            print(f"\n❌ Test '{test_name}' crashed: {e}")
            results.append((test_name, False))
    
    # Print summary
    print("\n" + "=" * 60)
    print("  TEST SUMMARY")
    print("=" * 60)
    
    passed = sum(1 for _, result in results if result)
    total = len(results)
    
    for test_name, result in results:
        status = "✅ PASS" if result else "❌ FAIL"
        print(f"{status} - {test_name}")
    
    print("-" * 60)
    print(f"Total: {passed}/{total} tests passed")
    print("=" * 60)
    
    if passed == total:
        print("\n🎉 All tests passed! Backend is working correctly.")
    else:
        print(f"\n⚠️  {total - passed} test(s) failed. Check the output above.")


if __name__ == "__main__":
    print("\nℹ️  Make sure the FastAPI server is running on http://localhost:8000")
    print("   Start it with: uvicorn main:app --reload\n")
    
    input("Press Enter to start tests...")
    
    try:
        run_all_tests()
    except KeyboardInterrupt:
        print("\n\n⚠️  Tests interrupted by user.")
    except Exception as e:
        print(f"\n\n❌ Fatal error: {e}")
