#!/bin/bash

# DKG Reputation System - Reset and Redeploy
# This script resets Hardhat and redeploys contracts

echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "🔄 Resetting Local Development Environment"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

# Color codes
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

PROJECT_DIR="/Users/apple/Desktop/DKG Project"
LOG_DIR="$PROJECT_DIR/logs"

print_success() {
    echo -e "${GREEN}✅ $1${NC}"
}

print_error() {
    echo -e "${RED}❌ $1${NC}"
}

print_warning() {
    echo -e "${YELLOW}⚠️  $1${NC}"
}

print_info() {
    echo -e "${BLUE}ℹ️  $1${NC}"
}

is_running() {
    pgrep -f "$1" >/dev/null 2>&1
}

# Create logs directory
mkdir -p "$LOG_DIR"

echo "📋 Step 1: Stopping Hardhat and Frontend..."
echo ""

# Stop Hardhat
if is_running "hardhat node"; then
    print_info "Stopping Hardhat..."
    pkill -f "hardhat node" || pkill -9 -f "hardhat node"
    sleep 2
    print_success "Hardhat stopped"
else
    print_info "Hardhat not running"
fi

# Stop frontend
if is_running "vite"; then
    print_info "Stopping frontend..."
    pkill -f "vite" || pkill -9 -f "vite"
    sleep 2
    print_success "Frontend stopped"
else
    print_info "Frontend not running"
fi

echo ""
echo "📋 Step 2: Cleaning up Hardhat artifacts..."
echo ""

cd "$PROJECT_DIR/contracts"

if [ -d "artifacts" ]; then
    print_info "Removing artifacts..."
    rm -rf artifacts
fi

if [ -d "cache" ]; then
    print_info "Removing cache..."
    rm -rf cache
fi

if [ -d "typechain-types" ]; then
    print_info "Removing typechain types..."
    rm -rf typechain-types
fi

print_success "Cleanup complete"

echo ""
echo "📋 Step 3: Starting fresh Hardhat node..."
echo ""

print_info "Starting Hardhat on port 8545..."
npx hardhat node > "$LOG_DIR/hardhat.log" 2>&1 &
HARDHAT_PID=$!

# Wait for Hardhat to start
sleep 5

if is_running "hardhat node"; then
    print_success "Hardhat started (PID: $HARDHAT_PID)"
else
    print_error "Failed to start Hardhat. Check $LOG_DIR/hardhat.log"
    exit 1
fi

echo ""
echo "📋 Step 4: Deploying contracts..."
echo ""

print_info "Deploying ReputationStaking contract..."

if npx hardhat run scripts/deploy-local.ts --network localhost > "$LOG_DIR/deploy.log" 2>&1; then
    print_success "Contracts deployed successfully!"

    # Extract and display contract addresses
    if grep -q "TRAC Token deployed" "$LOG_DIR/deploy.log"; then
        TRAC_ADDRESS=$(grep "TRAC Token deployed" "$LOG_DIR/deploy.log" | awk '{print $NF}')
        STAKING_ADDRESS=$(grep "ReputationStaking deployed" "$LOG_DIR/deploy.log" | awk '{print $NF}')

        echo ""
        print_success "Contract Addresses:"
        echo "   TRAC Token:        ${GREEN}$TRAC_ADDRESS${NC}"
        echo "   ReputationStaking: ${GREEN}$STAKING_ADDRESS${NC}"
        echo ""
    fi

    # Show deployment output
    cat "$LOG_DIR/deploy.log"
else
    print_error "Deployment failed. Check $LOG_DIR/deploy.log"
    exit 1
fi

echo ""
echo "📋 Step 5: Starting frontend..."
echo ""

cd "$PROJECT_DIR/frontend"

print_info "Starting frontend on port 5173..."
npm run dev > "$LOG_DIR/frontend.log" 2>&1 &
FRONTEND_PID=$!

# Wait for frontend to start
sleep 5

if is_running "vite"; then
    print_success "Frontend started (PID: $FRONTEND_PID)"
else
    print_error "Failed to start frontend. Check $LOG_DIR/frontend.log"
fi

echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "✅ Reset Complete!"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "🌐 URLs:"
echo "   Frontend:     ${GREEN}http://localhost:5173${NC}"
echo "   Hardhat RPC:  http://127.0.0.1:8545"
echo ""
echo "🔧 MetaMask:"
echo "   1. Clear activity: Settings → Advanced → Clear activity tab data"
echo "   2. Import Hardhat account:"
echo "      ${GREEN}0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80${NC}"
echo "   3. Add TRAC token: ${GREEN}$TRAC_ADDRESS${NC}"
echo "   4. You have 1,000,000 TRAC and 10,000 ETH!"
echo ""
echo "📝 Next Steps:"
echo "   1. Open http://localhost:5173"
echo "   2. Connect MetaMask (Localhost 8545)"
echo "   3. Test staking!"
echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
