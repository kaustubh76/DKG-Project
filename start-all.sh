#!/bin/bash

# DKG Reputation System - Start All Services
# This script starts both backend and frontend servers

echo "🚀 Starting DKG Reputation System..."
echo ""

# Colors
GREEN='\033[0;32m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Check if backend dependencies are installed
if [ ! -d "backend/api/node_modules" ]; then
    echo -e "${BLUE}📦 Installing backend dependencies...${NC}"
    cd backend/api && npm install && cd ../..
fi

# Check if frontend dependencies are installed
if [ ! -d "frontend/node_modules" ]; then
    echo -e "${BLUE}📦 Installing frontend dependencies...${NC}"
    cd frontend && npm install && cd ..
fi

# Start backend in background
echo -e "${GREEN}🔧 Starting Backend API (port 3000)...${NC}"
cd backend/api
npm run dev > /tmp/dkg-backend.log 2>&1 &
BACKEND_PID=$!
cd ../..

# Wait for backend to start
sleep 5

# Check if backend is running
if curl -s http://localhost:3000/health > /dev/null; then
    echo -e "${GREEN}✅ Backend API is running on http://localhost:3000${NC}"
else
    echo -e "\033[0;31m❌ Backend failed to start. Check /tmp/dkg-backend.log${NC}"
    exit 1
fi

# Start frontend in background
echo -e "${GREEN}🎨 Starting Frontend UI...${NC}"
cd frontend
npm run dev > /tmp/dkg-frontend.log 2>&1 &
FRONTEND_PID=$!
cd ..

# Wait for frontend to start
sleep 5

echo ""
echo -e "${GREEN}═══════════════════════════════════════════════${NC}"
echo -e "${GREEN}✨ DKG Reputation System is now running! ✨${NC}"
echo -e "${GREEN}═══════════════════════════════════════════════${NC}"
echo ""
echo -e "${BLUE}📊 Backend API:${NC}      http://localhost:3000"
echo -e "${BLUE}🎨 Frontend UI:${NC}      http://localhost:3002"
echo -e "${BLUE}📡 API Docs:${NC}         http://localhost:3000/api/v1"
echo -e "${BLUE}🔌 WebSocket:${NC}        http://localhost:3000"
echo -e "${BLUE}💚 Health Check:${NC}     http://localhost:3000/health"
echo ""
echo -e "${BLUE}📝 Logs:${NC}"
echo "   Backend:  tail -f /tmp/dkg-backend.log"
echo "   Frontend: tail -f /tmp/dkg-frontend.log"
echo ""
echo "Press Ctrl+C to stop all services..."
echo ""

# Save PIDs to file for stopping later
echo "$BACKEND_PID" > /tmp/dkg-backend.pid
echo "$FRONTEND_PID" > /tmp/dkg-frontend.pid

# Wait for user interrupt
trap "kill $BACKEND_PID $FRONTEND_PID 2>/dev/null; echo -e '\n${GREEN}👋 Services stopped${NC}'; exit" INT
wait
