#!/bin/bash

# DKG Reputation System - Start Local Development Environment
# This script starts all required services for local development

set -e

echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "🚀 Starting Local DKG Development Environment"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

# Color codes
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

# Directories
PROJECT_DIR="/Users/apple/Desktop/DKG Project"
OT_NODE_DIR="$HOME/ot-node"
BLAZEGRAPH_JAR="$HOME/blazegraph.jar"
LOG_DIR="$PROJECT_DIR/logs"

# Create logs directory
mkdir -p "$LOG_DIR"

# PID file
PID_FILE="$PROJECT_DIR/.local-dkg.pid"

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

# Check if already running
if [ -f "$PID_FILE" ]; then
    print_warning "Services may already be running. Run ./stop-local-dkg.sh first if you want to restart."
    read -p "Continue anyway? (y/n) " -n 1 -r
    echo
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        exit 1
    fi
fi

# Check if setup was run
if [ ! -d "$OT_NODE_DIR" ] || [ ! -f "$BLAZEGRAPH_JAR" ]; then
    print_error "Setup not complete. Please run ./setup-local-dkg.sh first"
    exit 1
fi

# Use Node.js v20
if command -v nvm >/dev/null 2>&1; then
    export NVM_DIR="$HOME/.nvm"
    [ -s "$NVM_DIR/nvm.sh" ] && \. "$NVM_DIR/nvm.sh"
    nvm use 20 >/dev/null 2>&1
fi

echo "📋 Step 1: Starting Blazegraph..."
echo ""

if is_running "blazegraph.jar"; then
    print_success "Blazegraph already running"
else
    print_info "Starting Blazegraph on port 9999..."
    cd ~
    java -server -Xmx4g -jar blazegraph.jar > "$LOG_DIR/blazegraph.log" 2>&1 &
    BLAZEGRAPH_PID=$!
    echo "blazegraph:$BLAZEGRAPH_PID" >> "$PID_FILE"

    # Wait for Blazegraph to start
    print_info "Waiting for Blazegraph to initialize..."
    sleep 10

    if is_running "blazegraph.jar"; then
        print_success "Blazegraph started (PID: $BLAZEGRAPH_PID)"
        print_info "Blazegraph UI: http://localhost:9999/blazegraph"
    else
        print_error "Failed to start Blazegraph. Check $LOG_DIR/blazegraph.log"
        exit 1
    fi
fi

echo ""
echo "📋 Step 2: Starting OriginTrail DKG Nodes..."
echo ""

cd "$OT_NODE_DIR"

# Check if nodes are already running
if is_running "ot-node"; then
    print_warning "DKG nodes may already be running"
    print_info "Skipping DKG node setup. To restart, run ./stop-local-dkg.sh first"
else
    print_info "Setting up 5 local DKG nodes (this takes 5-10 minutes on first run)..."

    # Detect OS
    if [[ "$OSTYPE" == "darwin"* ]]; then
        bash tools/local-network-setup/setup-macos-environment.sh --nodes=5 > "$LOG_DIR/dkg-setup.log" 2>&1 &
    else
        ./tools/local-network-setup/setup-linux-environment.sh --nodes=5 > "$LOG_DIR/dkg-setup.log" 2>&1 &
    fi

    DKG_SETUP_PID=$!
    echo "dkg-setup:$DKG_SETUP_PID" >> "$PID_FILE"

    print_info "DKG setup running in background (PID: $DKG_SETUP_PID)"
    print_info "This will take 5-10 minutes. Continuing with other setup..."
    print_info "Check progress: tail -f $LOG_DIR/dkg-setup.log"
fi

echo ""
echo "📋 Step 3: Starting Hardhat Local Blockchain..."
echo ""

if is_running "hardhat node"; then
    print_success "Hardhat node already running"
else
    print_info "Starting Hardhat on port 8545..."
    cd "$PROJECT_DIR/contracts"

    npx hardhat node > "$LOG_DIR/hardhat.log" 2>&1 &
    HARDHAT_PID=$!
    echo "hardhat:$HARDHAT_PID" >> "$PID_FILE"

    # Wait for Hardhat to start
    sleep 5

    if is_running "hardhat node"; then
        print_success "Hardhat started (PID: $HARDHAT_PID)"
        print_info "Hardhat RPC: http://127.0.0.1:8545"
    else
        print_error "Failed to start Hardhat. Check $LOG_DIR/hardhat.log"
        exit 1
    fi
fi

echo ""
echo "📋 Step 4: Waiting for DKG Nodes..."
echo ""

if is_running "ot-node"; then
    print_success "DKG nodes are running"
else
    print_info "Waiting for DKG nodes to finish setup..."
    print_info "This can take 5-10 minutes on first run..."

    # Wait for DKG nodes to start (max 15 minutes)
    WAIT_TIME=0
    MAX_WAIT=900  # 15 minutes

    while [ $WAIT_TIME -lt $MAX_WAIT ]; do
        if is_running "ot-node"; then
            print_success "DKG nodes are ready!"
            break
        fi

        if [ $((WAIT_TIME % 30)) -eq 0 ]; then
            print_info "Still waiting... ($((WAIT_TIME/60)) min elapsed)"
        fi

        sleep 10
        WAIT_TIME=$((WAIT_TIME + 10))
    done

    if ! is_running "ot-node"; then
        print_warning "DKG nodes not detected after $((MAX_WAIT/60)) minutes"
        print_info "They may still be starting. Check: tail -f $LOG_DIR/dkg-setup.log"
        print_info "You can continue with the deployment when they're ready"
    fi
fi

echo ""
echo "📋 Step 5: Deploying Smart Contracts..."
echo ""

cd "$PROJECT_DIR/contracts"

print_info "Deploying ReputationStaking contract to local network..."

# Wait a bit to ensure Hardhat is fully ready
sleep 2

if npx hardhat run scripts/deploy-local.ts --network localhost > "$LOG_DIR/deploy.log" 2>&1; then
    print_success "Contracts deployed successfully!"
    print_info "Deployment details saved to $LOG_DIR/deploy.log"

    # Extract contract addresses from log
    if grep -q "TRAC Token deployed" "$LOG_DIR/deploy.log"; then
        TRAC_ADDRESS=$(grep "TRAC Token deployed" "$LOG_DIR/deploy.log" | awk '{print $NF}')
        STAKING_ADDRESS=$(grep "ReputationStaking deployed" "$LOG_DIR/deploy.log" | awk '{print $NF}')

        echo ""
        print_success "Contract Addresses:"
        echo "   TRAC Token:        $TRAC_ADDRESS"
        echo "   ReputationStaking: $STAKING_ADDRESS"
    fi
else
    print_error "Contract deployment failed. Check $LOG_DIR/deploy.log"
    print_warning "You can try deploying manually later with:"
    echo "   cd $PROJECT_DIR/contracts"
    echo "   npx hardhat run scripts/deploy-local.ts --network localhost"
fi

echo ""
echo "📋 Step 6: Starting Frontend..."
echo ""

cd "$PROJECT_DIR/frontend"

if is_running "vite.*5173"; then
    print_success "Frontend already running"
else
    print_info "Starting frontend on port 5173..."

    npm run dev > "$LOG_DIR/frontend.log" 2>&1 &
    FRONTEND_PID=$!
    echo "frontend:$FRONTEND_PID" >> "$PID_FILE"

    # Wait for frontend to start
    sleep 5

    if is_running "vite"; then
        print_success "Frontend started (PID: $FRONTEND_PID)"
    else
        print_error "Failed to start frontend. Check $LOG_DIR/frontend.log"
    fi
fi

echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "✅ All Services Started!"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "🌐 URLs:"
echo "   Frontend:     ${GREEN}http://localhost:5173${NC}"
echo "   Hardhat RPC:  http://127.0.0.1:8545"
echo "   Blazegraph:   http://localhost:9999/blazegraph"
echo "   DKG Node:     http://localhost:8900"
echo ""
echo "📊 Service Status:"
echo "   Blazegraph:   $(is_running 'blazegraph.jar' && echo -e "${GREEN}Running${NC}" || echo -e "${RED}Stopped${NC}")"
echo "   DKG Nodes:    $(is_running 'ot-node' && echo -e "${GREEN}Running${NC}" || echo -e "${YELLOW}Starting...${NC}")"
echo "   Hardhat:      $(is_running 'hardhat node' && echo -e "${GREEN}Running${NC}" || echo -e "${RED}Stopped${NC}")"
echo "   Frontend:     $(is_running 'vite' && echo -e "${GREEN}Running${NC}" || echo -e "${RED}Stopped${NC}")"
echo ""
echo "📝 Logs:"
echo "   Blazegraph:   tail -f $LOG_DIR/blazegraph.log"
echo "   DKG Setup:    tail -f $LOG_DIR/dkg-setup.log"
echo "   Hardhat:      tail -f $LOG_DIR/hardhat.log"
echo "   Deploy:       cat $LOG_DIR/deploy.log"
echo "   Frontend:     tail -f $LOG_DIR/frontend.log"
echo ""
echo "🔧 MetaMask Setup:"
echo "   1. Add network: Localhost 8545"
echo "      RPC: http://127.0.0.1:8545"
echo "      Chain ID: 31337"
echo "   2. Import account:"
echo "      Private Key: ${GREEN}0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80${NC}"
echo "   3. Add TRAC token: ${GREEN}$TRAC_ADDRESS${NC}"
echo ""
echo "🛑 To stop all services:"
echo "   ${RED}./stop-local-dkg.sh${NC}"
echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
