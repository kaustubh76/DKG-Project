#!/bin/bash

# DKG Reputation System - Stop All Services

echo "🛑 Stopping DKG Reputation System..."

# Kill by PID files if they exist
if [ -f /tmp/dkg-backend.pid ]; then
    BACKEND_PID=$(cat /tmp/dkg-backend.pid)
    kill $BACKEND_PID 2>/dev/null && echo "✅ Backend stopped (PID: $BACKEND_PID)"
    rm /tmp/dkg-backend.pid
fi

if [ -f /tmp/dkg-frontend.pid ]; then
    FRONTEND_PID=$(cat /tmp/dkg-frontend.pid)
    kill $FRONTEND_PID 2>/dev/null && echo "✅ Frontend stopped (PID: $FRONTEND_PID)"
    rm /tmp/dkg-frontend.pid
fi

# Also kill any remaining node processes on ports 3000 and 3002
lsof -ti:3000 | xargs kill -9 2>/dev/null
lsof -ti:3002 | xargs kill -9 2>/dev/null

echo "✅ All services stopped"
