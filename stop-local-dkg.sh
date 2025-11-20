#!/bin/bash

# DKG Reputation System - Stop Local Development Environment
# This script stops all running services

echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "🛑 Stopping Local DKG Development Environment"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

# Color codes
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

PROJECT_DIR="/Users/apple/Desktop/DKG Project"
PID_FILE="$PROJECT_DIR/.local-dkg.pid"

print_success() {
    echo -e "${GREEN}✅ $1${NC}"
}

print_info() {
    echo -e "ℹ️  $1"
}

is_running() {
    pgrep -f "$1" >/dev/null 2>&1
}

# Stop services by PID file
if [ -f "$PID_FILE" ]; then
    print_info "Stopping services from PID file..."

    while IFS=: read -r service pid; do
        if kill -0 "$pid" 2>/dev/null; then
            print_info "Stopping $service (PID: $pid)..."
            kill "$pid" 2>/dev/null || kill -9 "$pid" 2>/dev/null
            print_success "$service stopped"
        fi
    done < "$PID_FILE"

    rm -f "$PID_FILE"
fi

# Stop any remaining processes by name
echo ""
print_info "Checking for remaining processes..."

# Stop frontend (Vite)
if is_running "vite"; then
    print_info "Stopping frontend (Vite)..."
    pkill -f "vite" || pkill -9 -f "vite"
    print_success "Frontend stopped"
fi

# Stop Hardhat
if is_running "hardhat node"; then
    print_info "Stopping Hardhat..."
    pkill -f "hardhat node" || pkill -9 -f "hardhat node"
    print_success "Hardhat stopped"
fi

# Stop DKG nodes
if is_running "ot-node"; then
    print_info "Stopping DKG nodes..."
    pkill -f "ot-node" || pkill -9 -f "ot-node"
    print_success "DKG nodes stopped"
fi

# Stop Blazegraph
if is_running "blazegraph.jar"; then
    print_info "Stopping Blazegraph..."
    pkill -f "blazegraph.jar" || pkill -9 -f "blazegraph.jar"
    print_success "Blazegraph stopped"
fi

# Stop any node processes on known ports
print_info "Cleaning up ports..."

for port in 5173 8545 8900 8901 8902 8903 8904 9999; do
    if lsof -ti:$port >/dev/null 2>&1; then
        print_info "Killing process on port $port..."
        lsof -ti:$port | xargs kill -9 2>/dev/null
    fi
done

echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "✅ All Services Stopped"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "📊 Service Status:"
echo "   Blazegraph:   $(is_running 'blazegraph.jar' && echo -e "${YELLOW}Still running${NC}" || echo -e "${GREEN}Stopped${NC}")"
echo "   DKG Nodes:    $(is_running 'ot-node' && echo -e "${YELLOW}Still running${NC}" || echo -e "${GREEN}Stopped${NC}")"
echo "   Hardhat:      $(is_running 'hardhat node' && echo -e "${YELLOW}Still running${NC}" || echo -e "${GREEN}Stopped${NC}")"
echo "   Frontend:     $(is_running 'vite' && echo -e "${YELLOW}Still running${NC}" || echo -e "${GREEN}Stopped${NC}")"
echo ""
echo "🔄 To restart:"
echo "   ${GREEN}./start-local-dkg.sh${NC}"
echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
