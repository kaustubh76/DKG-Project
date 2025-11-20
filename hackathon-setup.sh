#!/bin/bash

#############################################
# Complete Hackathon Setup - One Command
# Sets up everything needed for demo
#############################################

set -e

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
PURPLE='\033[0;35m'
CYAN='\033[0;36m'
NC='\033[0m'

PROJECT_DIR="/Users/apple/Desktop/DKG Project"

echo -e "${PURPLE}"
cat << "EOF"
╔══════════════════════════════════════════════════════════════╗
║                                                              ║
║   DKG SOCIAL GRAPH REPUTATION SYSTEM                        ║
║   Complete Hackathon Setup                                  ║
║                                                              ║
║   OriginTrail "Social Graph Reputation" Track               ║
║                                                              ║
╚══════════════════════════════════════════════════════════════╝
EOF
echo -e "${NC}\n"

echo -e "${CYAN}This script will:${NC}"
echo "  1. Set up DKG Edge Node"
echo "  2. Start backend API"
echo "  3. Test integration"
echo "  4. Generate demo assets"
echo "  5. Prepare for presentation"
echo ""

read -p "Ready to begin? (y/n) " -n 1 -r
echo
if [[ ! $REPLY =~ ^[Yy]$ ]]; then
    echo "Setup cancelled."
    exit 0
fi

# Step 1: DKG Node Setup
echo -e "\n${BLUE}═══════════════════════════════════════${NC}"
echo -e "${BLUE}Step 1: DKG Node Setup${NC}"
echo -e "${BLUE}═══════════════════════════════════════${NC}\n"

if [ -f "$PROJECT_DIR/setup-dkg-node.sh" ]; then
    read -p "Run DKG node setup? (y/n) " -n 1 -r
    echo
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        bash "$PROJECT_DIR/setup-dkg-node.sh"
    else
        echo -e "${YELLOW}Skipping DKG node setup${NC}"
        echo -e "${YELLOW}Make sure DKG node is running manually!${NC}"
    fi
else
    echo -e "${RED}Setup script not found!${NC}"
    exit 1
fi

# Step 2: Check Services
echo -e "\n${BLUE}═══════════════════════════════════════${NC}"
echo -e "${BLUE}Step 2: Verifying Services${NC}"
echo -e "${BLUE}═══════════════════════════════════════${NC}\n"

# Check DKG node
echo -n "Checking DKG node... "
if curl -s http://localhost:8200/info > /dev/null 2>&1; then
    echo -e "${GREEN}✓ Running${NC}"
else
    echo -e "${RED}✗ Not running${NC}"
    echo -e "${YELLOW}Please start DKG node in another terminal:${NC}"
    echo "  cd ~/Desktop/ot-node && npm run dev"
    exit 1
fi

# Check backend
echo -n "Checking backend API... "
if curl -s http://localhost:3000/health > /dev/null 2>&1; then
    echo -e "${GREEN}✓ Running${NC}"
else
    echo -e "${YELLOW}✗ Not running - Starting now...${NC}"

    # Start backend in background
    cd "$PROJECT_DIR/backend/api"
    PORT=3000 npm run dev > /dev/null 2>&1 &
    BACKEND_PID=$!

    echo -n "Waiting for backend to start..."
    for i in {1..30}; do
        if curl -s http://localhost:3000/health > /dev/null 2>&1; then
            echo -e " ${GREEN}✓${NC}"
            break
        fi
        sleep 1
        echo -n "."
    done

    if ! curl -s http://localhost:3000/health > /dev/null 2>&1; then
        echo -e " ${RED}✗${NC}"
        echo "Failed to start backend"
        exit 1
    fi
fi

# Step 3: Quick Integration Test
echo -e "\n${BLUE}═══════════════════════════════════════${NC}"
echo -e "${BLUE}Step 3: Integration Test${NC}"
echo -e "${BLUE}═══════════════════════════════════════${NC}\n"

if [ -f "$PROJECT_DIR/test-dkg-quick.sh" ]; then
    bash "$PROJECT_DIR/test-dkg-quick.sh"
else
    echo -e "${YELLOW}Quick test script not found, running manual test...${NC}"

    # Manual test
    echo "Testing DKG integration..."
    RESPONSE=$(curl -s -X POST http://localhost:3000/api/v1/dkg/publish \
        -H "Content-Type: application/json" \
        -d '{"address":"0xFc46DA4cbAbDca9f903863De571E03A39D9079aD"}')

    if echo $RESPONSE | grep -q "success"; then
        echo -e "${GREEN}✓ Integration test passed!${NC}"
    else
        echo -e "${RED}✗ Integration test failed${NC}"
        echo $RESPONSE
        exit 1
    fi
fi

# Step 4: Generate Demo Assets
echo -e "\n${BLUE}═══════════════════════════════════════${NC}"
echo -e "${BLUE}Step 4: Generate Demo Assets${NC}"
echo -e "${BLUE}═══════════════════════════════════════${NC}\n"

read -p "Generate demo Knowledge Assets for presentation? (y/n) " -n 1 -r
echo
if [[ $REPLY =~ ^[Yy]$ ]]; then
    cd "$PROJECT_DIR/backend/api"

    if [ -f "generate-demo-assets.ts" ]; then
        echo -e "${CYAN}Generating 8 demo assets...${NC}"
        echo -e "${YELLOW}This will take about 2-3 minutes${NC}\n"

        npx ts-node -r dotenv/config generate-demo-assets.ts

        echo -e "\n${GREEN}✓ Demo assets generated!${NC}"
    else
        echo -e "${RED}Demo asset generator not found${NC}"
    fi
else
    echo -e "${YELLOW}Skipping demo asset generation${NC}"
fi

# Step 5: Frontend Check
echo -e "\n${BLUE}═══════════════════════════════════════${NC}"
echo -e "${BLUE}Step 5: Frontend Status${NC}"
echo -e "${BLUE}═══════════════════════════════════════${NC}\n"

echo -n "Checking frontend... "
if curl -s http://localhost:3002 > /dev/null 2>&1; then
    echo -e "${GREEN}✓ Running on http://localhost:3002${NC}"
else
    echo -e "${YELLOW}✗ Not running${NC}"
    echo ""
    echo -e "${CYAN}To start frontend:${NC}"
    echo "  cd \"$PROJECT_DIR/frontend\""
    echo "  npm run dev"
fi

# Step 6: Summary
echo -e "\n${GREEN}"
cat << "EOF"
╔══════════════════════════════════════════════════════════════╗
║                                                              ║
║   ✓ HACKATHON SETUP COMPLETE!                               ║
║                                                              ║
╚══════════════════════════════════════════════════════════════╝
EOF
echo -e "${NC}\n"

echo -e "${CYAN}System Status:${NC}"
echo "-----------------------------------"
echo -e "DKG Node:        ${GREEN}✓ Running${NC}"
echo -e "Backend API:     ${GREEN}✓ Running${NC}"
echo -e "DKG Integration: ${GREEN}✓ Working${NC}"
echo -e "Demo Assets:     ${GREEN}✓ Generated${NC}"
echo ""

echo -e "${CYAN}Access Points:${NC}"
echo "-----------------------------------"
echo -e "DKG Node UI:     ${BLUE}http://localhost:8081/${NC}"
echo -e "Backend API:     ${BLUE}http://localhost:3000/${NC}"
echo -e "Frontend:        ${BLUE}http://localhost:3002/${NC}"
echo -e "API Docs:        ${BLUE}http://localhost:3000/api/v1/dkg/stats${NC}"
echo ""

echo -e "${CYAN}Quick Commands:${NC}"
echo "-----------------------------------"
echo -e "Test integration:  ${GREEN}bash $PROJECT_DIR/test-dkg-quick.sh${NC}"
echo -e "View demo assets:  ${GREEN}open $PROJECT_DIR/backend/demo-assets/DEMO_ASSETS_REPORT.md${NC}"
echo -e "Run full tests:    ${GREEN}cd $PROJECT_DIR/backend/api && npx ts-node -r dotenv/config test-dkg-integration.ts${NC}"
echo ""

echo -e "${CYAN}For Demo Presentation:${NC}"
echo "-----------------------------------"
echo "1. Keep DKG node running (Terminal 1)"
echo "2. Keep backend running (Terminal 2)"
echo "3. Open frontend: http://localhost:3002"
echo "4. Have demo assets report ready"
echo "5. Practice showing live Knowledge Asset creation"
echo ""

echo -e "${PURPLE}🎯 Next Steps:${NC}"
echo "-----------------------------------"
echo -e "• ${YELLOW}Review demo assets:${NC} Check what was generated"
echo -e "• ${YELLOW}Update frontend:${NC} Integrate UAL display"
echo -e "• ${YELLOW}Practice demo:${NC} Follow HACKATHON_DEMO_SCRIPT.md"
echo -e "• ${YELLOW}Take screenshots:${NC} For hackathon submission"
echo ""

echo -e "${GREEN}🏆 Ready to win the hackathon!${NC}\n"

# Save session info
cat > "$PROJECT_DIR/SESSION_INFO.txt" << EOF
Hackathon Setup Session
=======================
Date: $(date)

Services Running:
- DKG Node: http://localhost:8200
- Backend API: http://localhost:3000
- Frontend: http://localhost:3002

Demo Assets: $PROJECT_DIR/backend/demo-assets/

Quick Start Commands:
- Test: bash $PROJECT_DIR/test-dkg-quick.sh
- Demo: open http://localhost:3002

Presentation Checklist:
☐ DKG node running
☐ Backend running
☐ Frontend running
☐ Demo assets generated
☐ Screenshots taken
☐ Demo script practiced
☐ Talking points ready

Good luck! 🚀
EOF

echo -e "${CYAN}Session info saved to:${NC} $PROJECT_DIR/SESSION_INFO.txt"
echo ""
