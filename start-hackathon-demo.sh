#!/bin/bash

# Hackathon Demo Quick Start Script
# This script starts both backend and frontend servers for testing

echo "🚀 Starting Hackathon Demo System..."
echo ""

# Colors for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check if we're in the right directory
if [ ! -d "backend/api" ] || [ ! -d "frontend" ]; then
    echo "❌ Error: Must run this script from the project root directory"
    echo "Current directory: $(pwd)"
    exit 1
fi

# Function to cleanup on exit
cleanup() {
    echo ""
    echo "🛑 Stopping servers..."
    kill $BACKEND_PID $FRONTEND_PID 2>/dev/null
    exit 0
}

trap cleanup SIGINT SIGTERM

# Start backend
echo -e "${BLUE}📡 Starting Backend API...${NC}"
cd backend/api
npm run dev > ../../backend.log 2>&1 &
BACKEND_PID=$!
cd ../..

# Wait for backend to start
echo "   Waiting for backend to be ready..."
sleep 3

# Check if backend is running
if curl -s http://localhost:3000/health > /dev/null 2>&1; then
    echo -e "${GREEN}   ✅ Backend API running on http://localhost:3000${NC}"
else
    echo -e "${YELLOW}   ⚠️  Backend starting... (check backend.log for details)${NC}"
fi

echo ""

# Start frontend
echo -e "${BLUE}🎨 Starting Frontend UI...${NC}"
cd frontend
npm run dev > ../frontend.log 2>&1 &
FRONTEND_PID=$!
cd ..

# Wait for frontend to start
echo "   Waiting for frontend to be ready..."
sleep 5

echo -e "${GREEN}   ✅ Frontend UI running${NC}"
echo ""

# Display instructions
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo -e "${GREEN}🎉 Hackathon Demo System Started!${NC}"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "📍 Access Points:"
echo "   Frontend UI:  http://localhost:5173"
echo "   Backend API:  http://localhost:3000"
echo "   Health Check: http://localhost:3000/health"
echo ""
echo "🏆 Hackathon Demo Page:"
echo "   http://localhost:5173/hackathon-demo"
echo ""
echo "📋 Quick Testing:"
echo "   1. Open http://localhost:5173/hackathon-demo in your browser"
echo "   2. Click 'Hackathon Demo' in the sidebar (trophy icon)"
echo "   3. Test all 3 objectives through the tabs"
echo ""
echo "📊 View Logs:"
echo "   Backend:  tail -f backend.log"
echo "   Frontend: tail -f frontend.log"
echo ""
echo "🛑 Press Ctrl+C to stop all servers"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

# Keep script running
wait
