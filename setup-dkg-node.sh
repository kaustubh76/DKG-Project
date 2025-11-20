#!/bin/bash

# DKG Node Quick Setup Script
# Automates the setup of OriginTrail DKG node for the hackathon

set -e  # Exit on error

# Colors for output
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Configuration
DKG_NODE_DIR="$HOME/Desktop/ot-node"
WALLET_ADDRESS="0xFc46DA4cbAbDca9f903863De571E03A39D9079aD"
WALLET_PRIVATE_KEY="d15ba7076d9bc4d05135c6d9c22e20af053ba2b0d66f0b944ce5d66a8b3c8141"
RPC_PORT="8200"

echo -e "${BLUE}╔════════════════════════════════════════════════════════╗${NC}"
echo -e "${BLUE}║  OriginTrail DKG Node - Quick Setup Script           ║${NC}"
echo -e "${BLUE}║  For: DKG Reputation System Hackathon                 ║${NC}"
echo -e "${BLUE}╚════════════════════════════════════════════════════════╝${NC}"
echo ""

# Summary and Next Steps
echo -e "${GREEN}╔════════════════════════════════════════════════════════╗${NC}"
echo -e "${GREEN}║  DKG Node Setup Instructions                          ║${NC}"
echo -e "${GREEN}╚════════════════════════════════════════════════════════╝${NC}"
echo ""
echo -e "${BLUE}📂 Target Location:${NC} $DKG_NODE_DIR"
echo -e "${BLUE}💼 Wallet:${NC} $WALLET_ADDRESS"
echo -e "${BLUE}🌐 RPC Port:${NC} $RPC_PORT"
echo ""
echo -e "${YELLOW}═══════════════ SETUP STEPS ═══════════════${NC}"
echo ""
echo -e "${BLUE}Run these commands one by one:${NC}"
echo ""
echo -e "${YELLOW}1. Clone the DKG Node repository:${NC}"
echo "   cd ~/Desktop"
echo "   git clone https://github.com/OriginTrail/ot-node.git"
echo "   cd ot-node"
echo "   git checkout v8/release/testnet"
echo ""
echo -e "${YELLOW}2. Install dependencies:${NC}"
echo "   npm install --legacy-peer-deps"
echo ""
echo -e "${YELLOW}3. Get testnet tokens:${NC}"
echo "   Visit: https://neuroweb-testnet-faucet.origin-trail.network/"
echo "   Enter: $WALLET_ADDRESS"
echo "   Wait 1-2 minutes"
echo ""
echo -e "${YELLOW}4. Start the node (keep terminal open):${NC}"
echo "   cd ~/Desktop/ot-node"
echo "   npm run dev"
echo ""
echo -e "${YELLOW}5. Verify (in new terminal):${NC}"
echo "   curl http://localhost:8200/info"
echo ""
echo -e "${YELLOW}6. Test Knowledge Asset creation:${NC}"
echo "   curl -X POST http://localhost:3000/api/v1/dkg/publish \\"
echo "     -H 'Content-Type: application/json' \\"
echo "     -d '{\"address\":\"$WALLET_ADDRESS\"}'"
echo ""
echo -e "${GREEN}Your backend is already configured to connect!${NC}"
echo ""
