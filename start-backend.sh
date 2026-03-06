#!/bin/bash

echo "=========================================="
echo "  NYAAY AI / CourtMate Backend Launcher"
echo "=========================================="
echo ""
echo "Choose backend to run:"
echo "1) JavaScript (Node.js/Express)"
echo "2) Python (Flask)"
echo ""
read -p "Enter choice [1-2]: " choice

case $choice in
  1)
    echo ""
    echo "Starting JavaScript backend..."
    cd backend-js
    if [ ! -d "node_modules" ]; then
      echo "Installing dependencies..."
      npm install
    fi
    if [ ! -f ".env" ]; then
      echo "Creating .env file..."
      cp .env.example .env
    fi
    npm start
    ;;
  2)
    echo ""
    echo "Starting Python backend..."
    cd backend
    if [ ! -d "venv" ]; then
      echo "Creating virtual environment..."
      python -m venv venv
    fi
    source venv/bin/activate
    echo "Installing dependencies..."
    pip install -r requirements.txt
    python app.py
    ;;
  *)
    echo "Invalid choice. Exiting."
    exit 1
    ;;
esac
