#!/bin/bash

# DKG Project Development Startup Script
# Starts both backend and frontend servers

echo "🚀 Starting DKG Reputation System..."
echo ""

# Check if ports are already in use
if lsof -Pi :8000 -sTCP:LISTEN -t >/dev/null 2>&1; then
    echo "⚠️  Port 8000 is already in use. Killing existing process..."
    lsof -ti:8000 | xargs kill -9 2>/dev/null
    sleep 2
fi

if lsof -Pi :3002 -sTCP:LISTEN -t >/dev/null 2>&1; then
    echo "⚠️  Port 3002 is already in use. Killing existing process..."
    lsof -ti:3002 | xargs kill -9 2>/dev/null
    sleep 2
fi

echo "✅ Ports cleared"
echo ""

# Start backend
echo "🔧 Starting Backend API on port 8000..."
cd "backend/api" || exit 1
PORT=8000 npm run dev > ../../logs/backend.log 2>&1 &
BACKEND_PID=$!
cd ../.. || exit 1

sleep 3

# Check if backend started
if lsof -Pi :8000 -sTCP:LISTEN -t >/dev/null 2>&1; then
    echo "✅ Backend started successfully (PID: $BACKEND_PID)"
else
    echo "❌ Backend failed to start. Check logs/backend.log"
    exit 1
fi

echo ""

# Start frontend
echo "🎨 Starting Frontend UI on port 3002..."
cd "frontend" || exit 1
npm run dev > ../logs/frontend.log 2>&1 &
FRONTEND_PID=$!
cd .. || exit 1

sleep 3

# Check if frontend started
if lsof -Pi :3002 -sTCP:LISTEN -t >/dev/null 2>&1; then
    echo "✅ Frontend started successfully (PID: $FRONTEND_PID)"
else
    echo "❌ Frontend failed to start. Check logs/frontend.log"
    kill $BACKEND_PID 2>/dev/null
    exit 1
fi

echo ""
echo "=========================================="
echo "✨ DKG Reputation System is now running!"
echo "=========================================="
echo ""
echo "📱 Frontend UI:  http://localhost:3002"
echo "🔌 Backend API:  http://localhost:8000"
echo "💚 Health Check: http://localhost:8000/health"
echo ""
echo "📝 Logs:"
echo "   Backend:  logs/backend.log"
echo "   Frontend: logs/frontend.log"
echo ""
echo "🛑 To stop servers: ./stop-dev.sh"
echo "   Or: kill $BACKEND_PID $FRONTEND_PID"
echo ""
