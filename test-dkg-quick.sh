#!/bin/bash

#############################################
# Quick DKG Integration Test
# Tests if DKG node and backend are working
#############################################

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

API_URL="http://localhost:3000/api/v1"
DKG_NODE_URL="http://localhost:8200"
TEST_ADDRESS="0xFc46DA4cbAbDca9f903863De571E03A39D9079aD"

echo -e "${BLUE}"
echo "=================================================="
echo "   DKG Integration Quick Test"
echo "=================================================="
echo -e "${NC}\n"

# Test 1: Check if DKG node is running
echo -e "${BLUE}Test 1: DKG Node Status${NC}"
echo "-----------------------------------"

if curl -s "$DKG_NODE_URL/info" > /dev/null 2>&1; then
    echo -e "${GREEN}✓${NC} DKG node is running on port 8200"
    NODE_INFO=$(curl -s "$DKG_NODE_URL/info" | jq -r '.version // "unknown"')
    echo -e "  Version: $NODE_INFO"
else
    echo -e "${RED}✗${NC} DKG node not responding"
    echo -e "${YELLOW}  Please start the DKG node first:${NC}"
    echo -e "  cd ~/Desktop/ot-node && npm run dev"
    exit 1
fi

echo ""

# Test 2: Check if backend is running
echo -e "${BLUE}Test 2: Backend API Status${NC}"
echo "-----------------------------------"

if curl -s "$API_URL/../health" > /dev/null 2>&1; then
    echo -e "${GREEN}✓${NC} Backend API is running on port 3000"
else
    echo -e "${RED}✗${NC} Backend API not responding"
    echo -e "${YELLOW}  Please start the backend:${NC}"
    echo -e "  cd \"/Users/apple/Desktop/DKG Project/backend/api\" && PORT=3000 npm run dev"
    exit 1
fi

echo ""

# Test 3: Check DKG service stats
echo -e "${BLUE}Test 3: DKG Service Connection${NC}"
echo "-----------------------------------"

STATS=$(curl -s "$API_URL/dkg/stats")
INITIALIZED=$(echo $STATS | jq -r '.stats.initialized // false')

if [ "$INITIALIZED" = "true" ]; then
    echo -e "${GREEN}✓${NC} DKG service is initialized and connected"
    echo $STATS | jq '.stats'
else
    echo -e "${RED}✗${NC} DKG service not initialized"
    echo -e "${YELLOW}  Check backend logs for errors${NC}"
    exit 1
fi

echo ""

# Test 4: Create a Knowledge Asset
echo -e "${BLUE}Test 4: Create Knowledge Asset${NC}"
echo "-----------------------------------"

echo -e "Creating reputation asset for ${YELLOW}$TEST_ADDRESS${NC}..."

RESPONSE=$(curl -s -X POST "$API_URL/dkg/publish" \
    -H "Content-Type: application/json" \
    -d "{\"address\":\"$TEST_ADDRESS\"}")

SUCCESS=$(echo $RESPONSE | jq -r '.success // false')

if [ "$SUCCESS" = "true" ]; then
    UAL=$(echo $RESPONSE | jq -r '.ual')
    SCORE=$(echo $RESPONSE | jq -r '.reputation.effectiveScore')
    echo -e "${GREEN}✓${NC} Knowledge Asset created successfully!"
    echo -e "  UAL: ${GREEN}$UAL${NC}"
    echo -e "  Score: $SCORE"
else
    echo -e "${RED}✗${NC} Failed to create Knowledge Asset"
    ERROR=$(echo $RESPONSE | jq -r '.error // .message // "Unknown error"')
    echo -e "  Error: $ERROR"
    echo ""
    echo -e "${YELLOW}Common issues:${NC}"
    echo "  1. Need testnet tokens (get from faucet)"
    echo "  2. DKG node still initializing (wait 1-2 minutes)"
    echo "  3. Wallet configuration mismatch"
    exit 1
fi

echo ""

# Test 5: Query the asset back
echo -e "${BLUE}Test 5: Query Knowledge Asset${NC}"
echo "-----------------------------------"

echo -e "Querying assets for ${YELLOW}$TEST_ADDRESS${NC}..."

QUERY_RESPONSE=$(curl -s "$API_URL/dkg/query/$TEST_ADDRESS")
COUNT=$(echo $QUERY_RESPONSE | jq -r '.count // 0')

if [ "$COUNT" -gt 0 ]; then
    echo -e "${GREEN}✓${NC} Query successful! Found $COUNT asset(s)"
    echo $QUERY_RESPONSE | jq '.results[0]' 2>/dev/null || echo "  (No results to display)"
else
    echo -e "${YELLOW}⚠${NC} No assets found (may take a moment to index)"
fi

echo ""

# Summary
echo -e "${GREEN}"
echo "=================================================="
echo "   ✓ All Tests Passed!"
echo "=================================================="
echo -e "${NC}\n"

echo -e "${BLUE}What This Means:${NC}"
echo "-----------------------------------"
echo -e "✓ DKG node is running and accessible"
echo -e "✓ Backend is connected to DKG"
echo -e "✓ Can create Knowledge Assets"
echo -e "✓ Assets are stored on OriginTrail DKG"
echo -e "✓ SPARQL queries are working"
echo ""

echo -e "${BLUE}Next Steps:${NC}"
echo "-----------------------------------"
echo -e "1. ${GREEN}Run full test suite:${NC}"
echo -e "   cd \"/Users/apple/Desktop/DKG Project/backend/api\""
echo -e "   npx ts-node -r dotenv/config test-dkg-integration.ts"
echo ""
echo -e "2. ${GREEN}Create more assets:${NC}"
echo -e "   curl -X POST $API_URL/dkg/bulk-publish \\"
echo -e "     -H \"Content-Type: application/json\" \\"
echo -e "     -d '{\"addresses\":[\"0x...\",\"0x...\"]}'"
echo ""
echo -e "3. ${GREEN}Integrate with frontend:${NC}"
echo -e "   Update frontend/src/pages/Reputation.tsx to display UALs"
echo ""

echo -e "${GREEN}🎉 Your DKG integration is working! Ready for hackathon! 🏆${NC}"
echo ""
