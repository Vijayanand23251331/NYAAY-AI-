@echo off
echo ==========================================
echo   NYAAY AI / CourtMate Backend Launcher
echo ==========================================
echo.
echo Choose backend to run:
echo 1) JavaScript (Node.js/Express)
echo 2) Python (Flask)
echo.
set /p choice="Enter choice [1-2]: "

if "%choice%"=="1" (
    echo.
    echo Starting JavaScript backend...
    cd backend-js
    if not exist "node_modules" (
        echo Installing dependencies...
        call npm install
    )
    if not exist ".env" (
        echo Creating .env file...
        copy .env.example .env
    )
    call npm start
) else if "%choice%"=="2" (
    echo.
    echo Starting Python backend...
    cd backend
    if not exist "venv" (
        echo Creating virtual environment...
        python -m venv venv
    )
    call venv\Scripts\activate
    echo Installing dependencies...
    pip install -r requirements.txt
    python app.py
) else (
    echo Invalid choice. Exiting.
    exit /b 1
)
