@echo off
REM AFMS Backend - Quick Start Script for Windows
REM Run this script to start the FastAPI backend server

echo ================================================
echo   AFMS ML Prediction API - Starting Server
echo ================================================
echo.

REM Check if Python is installed
echo Checking Python installation...
python --version >nul 2>&1
if %errorlevel% neq 0 (
    echo X Python not found! Please install Python 3.8+
    pause
    exit /b 1
)
echo [OK] Python found

REM Check if virtual environment exists
if exist venv (
    echo [OK] Virtual environment found
) else (
    echo Creating virtual environment...
    python -m venv venv
    echo [OK] Virtual environment created
)

REM Activate virtual environment
echo Activating virtual environment...
call venv\Scripts\activate.bat

REM Install dependencies
echo Checking dependencies...
pip show fastapi >nul 2>&1
if %errorlevel% neq 0 (
    echo Installing dependencies...
    pip install -r requirements.txt
    echo [OK] Dependencies installed
) else (
    echo [OK] Dependencies already installed
)

echo.
echo ================================================
echo   Starting FastAPI Server...
echo ================================================
echo.
echo Server URL: http://localhost:8000
echo API Docs:   http://localhost:8000/docs
echo.
echo Press Ctrl+C to stop the server
echo.

REM Start the server
uvicorn main:app --reload --host 0.0.0.0 --port 8000
