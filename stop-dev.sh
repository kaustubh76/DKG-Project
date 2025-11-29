#!/bin/bash

# DKG Project Development Stop Script
# Stops both backend and frontend servers

echo "🛑 Stopping DKG Reputation System..."
echo ""

# Stop backend (port 8000)
if lsof -Pi :8000 -sTCP:LISTEN -t >/dev/null 2>&1; then
    echo "⏹️  Stopping Backend API (port 8000)..."
    lsof -ti:8000 | xargs kill -9 2>/dev/null
    echo "✅ Backend stopped"
else
    echo "ℹ️  Backend not running"
fi

# Stop frontend (port 3002)
if lsof -Pi :3002 -sTCP:LISTEN -t >/dev/null 2>&1; then
    echo "⏹️  Stopping Frontend UI (port 3002)..."
    lsof -ti:3002 | xargs kill -9 2>/dev/null
    echo "✅ Frontend stopped"
else
    echo "ℹ️  Frontend not running"
fi

echo ""
echo "✅ All servers stopped"
