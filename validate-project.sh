#!/bin/bash

#############################################
# Project Validation Script
# Checks if all files are in place
#############################################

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
║   PROJECT VALIDATION                                        ║
║   Checking if all files are ready                          ║
║                                                              ║
╚══════════════════════════════════════════════════════════════╝
EOF
echo -e "${NC}\n"

# Track results
TOTAL=0
PASSED=0
FAILED=0

check_file() {
    local file="$1"
    local description="$2"
    TOTAL=$((TOTAL + 1))

    if [ -f "$file" ]; then
        echo -e "${GREEN}✓${NC} $description"
        PASSED=$((PASSED + 1))
        return 0
    else
        echo -e "${RED}✗${NC} $description"
        echo -e "  ${YELLOW}Missing: $file${NC}"
        FAILED=$((FAILED + 1))
        return 1
    fi
}

check_dir() {
    local dir="$1"
    local description="$2"
    TOTAL=$((TOTAL + 1))

    if [ -d "$dir" ]; then
        echo -e "${GREEN}✓${NC} $description"
        PASSED=$((PASSED + 1))
        return 0
    else
        echo -e "${RED}✗${NC} $description"
        echo -e "  ${YELLOW}Missing: $dir${NC}"
        FAILED=$((FAILED + 1))
        return 1
    fi
}

# Setup Scripts
echo -e "${CYAN}Setup Scripts:${NC}"
check_file "$PROJECT_DIR/hackathon-setup.sh" "Master setup script"
check_file "$PROJECT_DIR/setup-dkg-node.sh" "DKG node setup script"
check_file "$PROJECT_DIR/test-dkg-quick.sh" "Quick test script"
echo ""

# Documentation
echo -e "${CYAN}Documentation:${NC}"
check_file "$PROJECT_DIR/QUICK_START.md" "Quick start guide"
check_file "$PROJECT_DIR/DKG_NODE_SETUP.md" "DKG node setup guide"
check_file "$PROJECT_DIR/DKG_INTEGRATION_COMPLETE.md" "DKG integration reference"
check_file "$PROJECT_DIR/NEXT_STEPS.md" "Next steps guide"
check_file "$PROJECT_DIR/HACKATHON_DEMO_SCRIPT.md" "Demo script"
check_file "$PROJECT_DIR/HACKATHON_WINNING_STRATEGY.md" "Winning strategy"
check_file "$PROJECT_DIR/HACKATHON_ACTION_PLAN.md" "Action plan"
check_file "$PROJECT_DIR/EXECUTIVE_SUMMARY.md" "Executive summary"
echo ""

# Backend Implementation
echo -e "${CYAN}Backend Implementation:${NC}"
check_file "$PROJECT_DIR/backend/api/src/services/dkg.service.ts" "DKG service"
check_file "$PROJECT_DIR/backend/api/src/controllers/dkg.controller.ts" "DKG controller"
check_file "$PROJECT_DIR/backend/api/src/routes/dkg.routes.ts" "DKG routes"
check_file "$PROJECT_DIR/backend/api/test-dkg-integration.ts" "Integration tests"
check_file "$PROJECT_DIR/backend/api/generate-demo-assets.ts" "Demo asset generator"
echo ""

# Configuration
echo -e "${CYAN}Configuration:${NC}"
check_file "$PROJECT_DIR/backend/api/.env" "Backend environment config"
check_file "$PROJECT_DIR/backend/api/package.json" "Backend package.json"
echo ""

# Directories
echo -e "${CYAN}Directory Structure:${NC}"
check_dir "$PROJECT_DIR/backend" "Backend directory"
check_dir "$PROJECT_DIR/backend/api" "API directory"
check_dir "$PROJECT_DIR/backend/api/src" "Source directory"
check_dir "$PROJECT_DIR/backend/api/src/services" "Services directory"
check_dir "$PROJECT_DIR/backend/api/src/controllers" "Controllers directory"
check_dir "$PROJECT_DIR/backend/api/src/routes" "Routes directory"
check_dir "$PROJECT_DIR/frontend" "Frontend directory"
check_dir "$PROJECT_DIR/contracts" "Contracts directory"
echo ""

# Check script permissions
echo -e "${CYAN}Script Permissions:${NC}"
TOTAL=$((TOTAL + 1))
if [ -x "$PROJECT_DIR/hackathon-setup.sh" ]; then
    echo -e "${GREEN}✓${NC} hackathon-setup.sh is executable"
    PASSED=$((PASSED + 1))
else
    echo -e "${YELLOW}!${NC} hackathon-setup.sh not executable"
    echo -e "  ${CYAN}Run: chmod +x hackathon-setup.sh${NC}"
fi

TOTAL=$((TOTAL + 1))
if [ -x "$PROJECT_DIR/setup-dkg-node.sh" ]; then
    echo -e "${GREEN}✓${NC} setup-dkg-node.sh is executable"
    PASSED=$((PASSED + 1))
else
    echo -e "${YELLOW}!${NC} setup-dkg-node.sh not executable"
    echo -e "  ${CYAN}Run: chmod +x setup-dkg-node.sh${NC}"
fi

TOTAL=$((TOTAL + 1))
if [ -x "$PROJECT_DIR/test-dkg-quick.sh" ]; then
    echo -e "${GREEN}✓${NC} test-dkg-quick.sh is executable"
    PASSED=$((PASSED + 1))
else
    echo -e "${YELLOW}!${NC} test-dkg-quick.sh not executable"
    echo -e "  ${CYAN}Run: chmod +x test-dkg-quick.sh${NC}"
fi
echo ""

# Check Node.js
echo -e "${CYAN}Prerequisites:${NC}"
TOTAL=$((TOTAL + 1))
if command -v node &> /dev/null; then
    NODE_VERSION=$(node --version)
    NODE_MAJOR=$(echo $NODE_VERSION | cut -d'.' -f1 | sed 's/v//')

    if [ "$NODE_MAJOR" -ge 22 ]; then
        echo -e "${GREEN}✓${NC} Node.js $NODE_VERSION (>= v22 required)"
        PASSED=$((PASSED + 1))
    else
        echo -e "${RED}✗${NC} Node.js $NODE_VERSION (v22+ required)"
        echo -e "  ${YELLOW}Upgrade required for DKG node${NC}"
        FAILED=$((FAILED + 1))
    fi
else
    echo -e "${RED}✗${NC} Node.js not installed"
    FAILED=$((FAILED + 1))
fi

TOTAL=$((TOTAL + 1))
if command -v npm &> /dev/null; then
    NPM_VERSION=$(npm --version)
    echo -e "${GREEN}✓${NC} npm $NPM_VERSION installed"
    PASSED=$((PASSED + 1))
else
    echo -e "${RED}✗${NC} npm not installed"
    FAILED=$((FAILED + 1))
fi

TOTAL=$((TOTAL + 1))
if command -v git &> /dev/null; then
    GIT_VERSION=$(git --version | cut -d' ' -f3)
    echo -e "${GREEN}✓${NC} git $GIT_VERSION installed"
    PASSED=$((PASSED + 1))
else
    echo -e "${RED}✗${NC} git not installed"
    FAILED=$((FAILED + 1))
fi

TOTAL=$((TOTAL + 1))
if command -v curl &> /dev/null; then
    echo -e "${GREEN}✓${NC} curl installed"
    PASSED=$((PASSED + 1))
else
    echo -e "${RED}✗${NC} curl not installed"
    FAILED=$((FAILED + 1))
fi
echo ""

# Check backend dependencies
echo -e "${CYAN}Backend Dependencies:${NC}"
TOTAL=$((TOTAL + 1))
if [ -d "$PROJECT_DIR/backend/api/node_modules" ]; then
    echo -e "${GREEN}✓${NC} Backend node_modules installed"
    PASSED=$((PASSED + 1))

    # Check for dkg.js
    if [ -d "$PROJECT_DIR/backend/api/node_modules/dkg.js" ]; then
        echo -e "${GREEN}✓${NC} dkg.js SDK installed"
        PASSED=$((PASSED + 1))
    else
        echo -e "${YELLOW}!${NC} dkg.js SDK not found"
        echo -e "  ${CYAN}Run: cd backend/api && npm install${NC}"
    fi
    TOTAL=$((TOTAL + 1))
else
    echo -e "${RED}✗${NC} Backend node_modules not installed"
    echo -e "  ${CYAN}Run: cd backend/api && npm install${NC}"
    FAILED=$((FAILED + 1))
fi
echo ""

# Check for environment variables
echo -e "${CYAN}Environment Configuration:${NC}"
TOTAL=$((TOTAL + 1))
if grep -q "DKG_ENABLED=true" "$PROJECT_DIR/backend/api/.env" 2>/dev/null; then
    echo -e "${GREEN}✓${NC} DKG_ENABLED=true"
    PASSED=$((PASSED + 1))
else
    echo -e "${YELLOW}!${NC} DKG_ENABLED not set to true"
    FAILED=$((FAILED + 1))
fi

TOTAL=$((TOTAL + 1))
if grep -q "DKG_NODE_URL" "$PROJECT_DIR/backend/api/.env" 2>/dev/null; then
    echo -e "${GREEN}✓${NC} DKG_NODE_URL configured"
    PASSED=$((PASSED + 1))
else
    echo -e "${YELLOW}!${NC} DKG_NODE_URL not configured"
    FAILED=$((FAILED + 1))
fi

TOTAL=$((TOTAL + 1))
if grep -q "DKG_PUBLIC_KEY" "$PROJECT_DIR/backend/api/.env" 2>/dev/null; then
    echo -e "${GREEN}✓${NC} DKG_PUBLIC_KEY configured"
    PASSED=$((PASSED + 1))
else
    echo -e "${YELLOW}!${NC} DKG_PUBLIC_KEY not configured"
    FAILED=$((FAILED + 1))
fi

TOTAL=$((TOTAL + 1))
if grep -q "DKG_PRIVATE_KEY" "$PROJECT_DIR/backend/api/.env" 2>/dev/null; then
    echo -e "${GREEN}✓${NC} DKG_PRIVATE_KEY configured"
    PASSED=$((PASSED + 1))
else
    echo -e "${YELLOW}!${NC} DKG_PRIVATE_KEY not configured"
    FAILED=$((FAILED + 1))
fi
echo ""

# Summary
echo -e "${PURPLE}═══════════════════════════════════════${NC}"
echo -e "${PURPLE}Validation Summary${NC}"
echo -e "${PURPLE}═══════════════════════════════════════${NC}"
echo ""
echo -e "Total Checks: ${BLUE}$TOTAL${NC}"
echo -e "Passed:       ${GREEN}$PASSED${NC}"
echo -e "Failed:       ${RED}$FAILED${NC}"
echo ""

PERCENTAGE=$((PASSED * 100 / TOTAL))

if [ $FAILED -eq 0 ]; then
    echo -e "${GREEN}✅ All checks passed! (100%)${NC}"
    echo ""
    echo -e "${CYAN}Next Step:${NC}"
    echo "  bash hackathon-setup.sh"
    exit 0
elif [ $PERCENTAGE -ge 80 ]; then
    echo -e "${YELLOW}⚠️  Most checks passed ($PERCENTAGE%)${NC}"
    echo ""
    echo -e "${CYAN}Next Steps:${NC}"
    echo "  1. Fix the warnings above"
    echo "  2. bash hackathon-setup.sh"
    exit 0
else
    echo -e "${RED}❌ Several checks failed ($PERCENTAGE%)${NC}"
    echo ""
    echo -e "${CYAN}Next Steps:${NC}"
    echo "  1. Fix the errors above"
    echo "  2. Run this script again"
    echo "  3. bash hackathon-setup.sh"
    exit 1
fi
