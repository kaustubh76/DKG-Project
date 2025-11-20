#!/bin/bash

# Environment Configuration Validation Script
# Checks all required environment variables and dependencies

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Counters
TOTAL_CHECKS=0
PASSED_CHECKS=0
FAILED_CHECKS=0
WARNING_CHECKS=0

echo -e "${BLUE}╔════════════════════════════════════════════════════════════╗${NC}"
echo -e "${BLUE}║   Environment Configuration Validation                    ║${NC}"
echo -e "${BLUE}║   DKG Reputation & Staking Platform                        ║${NC}"
echo -e "${BLUE}╚════════════════════════════════════════════════════════════╝${NC}"
echo ""

# Function to check command exists
check_command() {
    TOTAL_CHECKS=$((TOTAL_CHECKS + 1))
    if command -v "$1" &> /dev/null; then
        echo -e "${GREEN}✓${NC} $2"
        PASSED_CHECKS=$((PASSED_CHECKS + 1))
        return 0
    else
        echo -e "${RED}✗${NC} $2"
        FAILED_CHECKS=$((FAILED_CHECKS + 1))
        return 1
    fi
}

# Function to check file exists
check_file() {
    TOTAL_CHECKS=$((TOTAL_CHECKS + 1))
    if [ -f "$1" ]; then
        echo -e "${GREEN}✓${NC} $2"
        PASSED_CHECKS=$((PASSED_CHECKS + 1))
        return 0
    else
        echo -e "${RED}✗${NC} $2 - File not found: $1"
        FAILED_CHECKS=$((FAILED_CHECKS + 1))
        return 1
    fi
}

# Function to check directory exists
check_directory() {
    TOTAL_CHECKS=$((TOTAL_CHECKS + 1))
    if [ -d "$1" ]; then
        echo -e "${GREEN}✓${NC} $2"
        PASSED_CHECKS=$((PASSED_CHECKS + 1))
        return 0
    else
        echo -e "${YELLOW}⚠${NC} $2 - Directory not found: $1"
        WARNING_CHECKS=$((WARNING_CHECKS + 1))
        return 1
    fi
}

# Function to check environment variable
check_env_var() {
    TOTAL_CHECKS=$((TOTAL_CHECKS + 1))
    local env_file="$1"
    local var_name="$2"
    local description="$3"

    if [ -f "$env_file" ]; then
        if grep -q "^${var_name}=" "$env_file" && ! grep -q "^${var_name}=$" "$env_file"; then
            echo -e "${GREEN}✓${NC} $description"
            PASSED_CHECKS=$((PASSED_CHECKS + 1))
            return 0
        else
            echo -e "${YELLOW}⚠${NC} $description - Not set in $env_file"
            WARNING_CHECKS=$((WARNING_CHECKS + 1))
            return 1
        fi
    else
        echo -e "${YELLOW}⚠${NC} $description - $env_file not found"
        WARNING_CHECKS=$((WARNING_CHECKS + 1))
        return 1
    fi
}

echo -e "${BLUE}[1/6] Checking System Dependencies...${NC}"
echo ""

check_command "node" "Node.js installed"
if command -v node &> /dev/null; then
    NODE_VERSION=$(node --version)
    echo -e "      Node version: ${GREEN}$NODE_VERSION${NC}"
fi

check_command "npm" "npm installed"
if command -v npm &> /dev/null; then
    NPM_VERSION=$(npm --version)
    echo -e "      npm version: ${GREEN}$NPM_VERSION${NC}"
fi

check_command "git" "Git installed"
check_command "python3" "Python 3 installed"
check_command "redis-server" "Redis server installed" || echo -e "      ${YELLOW}Install: brew install redis${NC}"

echo ""
echo -e "${BLUE}[2/6] Checking Project Structure...${NC}"
echo ""

check_directory "backend/api" "Backend API directory"
check_directory "backend/reputation-engine" "Reputation Engine directory"
check_directory "contracts" "Contracts directory"
check_directory "frontend" "Frontend directory"
check_file "package.json" "Root package.json"
check_file "README.md" "README.md"

echo ""
echo -e "${BLUE}[3/6] Checking Configuration Files...${NC}"
echo ""

check_file ".env.example" "Root .env.example"
check_file "contracts/.env.example" "Contracts .env.example"
check_file "frontend/.env.example" "Frontend .env.example"
check_file "docker-compose.yml" "Docker Compose config"
check_file "contracts/hardhat.config.ts" "Hardhat config"

echo ""
echo -e "${BLUE}[4/6] Checking Environment Variables...${NC}"
echo ""

# Check root .env
if [ -f ".env" ]; then
    echo "Checking root .env:"
    check_env_var ".env" "PRIVATE_KEY" "  Deployer private key"
    check_env_var ".env" "ALCHEMY_API_KEY" "  Alchemy API key"
else
    echo -e "${YELLOW}⚠${NC} Root .env not found (optional)"
fi

# Check contracts .env
echo ""
echo "Checking contracts/.env:"
if [ -f "contracts/.env" ]; then
    check_env_var "contracts/.env" "PRIVATE_KEY" "  Private key for deployment"
    check_env_var "contracts/.env" "BASE_SEPOLIA_RPC_URL" "  Base Sepolia RPC URL"
    check_env_var "contracts/.env" "ETHERSCAN_API_KEY" "  Etherscan API key (optional)" || true
else
    echo -e "${YELLOW}⚠${NC} contracts/.env not found - copy from .env.example"
fi

# Check frontend .env
echo ""
echo "Checking frontend/.env:"
if [ -f "frontend/.env" ]; then
    check_env_var "frontend/.env" "VITE_API_URL" "  API URL"
    check_env_var "frontend/.env" "VITE_CHAIN_ID" "  Chain ID"
else
    echo -e "${YELLOW}⚠${NC} frontend/.env not found - copy from .env.example"
fi

echo ""
echo -e "${BLUE}[5/6] Checking Node Modules...${NC}"
echo ""

check_directory "node_modules" "Root node_modules"
check_directory "backend/api/node_modules" "Backend API node_modules"
check_directory "contracts/node_modules" "Contracts node_modules"
check_directory "frontend/node_modules" "Frontend node_modules"

echo ""
echo -e "${BLUE}[6/6] Checking Python Dependencies...${NC}"
echo ""

if [ -f "backend/reputation-engine/requirements.txt" ]; then
    check_file "backend/reputation-engine/requirements.txt" "Python requirements file"

    # Check if Python packages are installed
    TOTAL_CHECKS=$((TOTAL_CHECKS + 1))
    if python3 -c "import networkx, scikit_learn, flask" 2>/dev/null; then
        echo -e "${GREEN}✓${NC} Python packages installed"
        PASSED_CHECKS=$((PASSED_CHECKS + 1))
    else
        echo -e "${YELLOW}⚠${NC} Python packages not installed"
        echo -e "      Run: cd backend/reputation-engine && pip3 install -r requirements.txt"
        WARNING_CHECKS=$((WARNING_CHECKS + 1))
    fi
fi

# Summary
echo ""
echo -e "${BLUE}╔════════════════════════════════════════════════════════════╗${NC}"
echo -e "${BLUE}║   Validation Summary                                       ║${NC}"
echo -e "${BLUE}╚════════════════════════════════════════════════════════════╝${NC}"
echo ""
echo -e "Total Checks:    $TOTAL_CHECKS"
echo -e "${GREEN}Passed:          $PASSED_CHECKS${NC}"

if [ $WARNING_CHECKS -gt 0 ]; then
    echo -e "${YELLOW}Warnings:        $WARNING_CHECKS${NC}"
fi

if [ $FAILED_CHECKS -gt 0 ]; then
    echo -e "${RED}Failed:          $FAILED_CHECKS${NC}"
fi

echo ""

# Recommendations
if [ $FAILED_CHECKS -gt 0 ] || [ $WARNING_CHECKS -gt 0 ]; then
    echo -e "${YELLOW}Recommendations:${NC}"
    echo ""

    if [ ! -f "contracts/.env" ]; then
        echo -e "  1. Create environment files:"
        echo -e "     ${BLUE}cp .env.example .env${NC}"
        echo -e "     ${BLUE}cp contracts/.env.example contracts/.env${NC}"
        echo -e "     ${BLUE}cp frontend/.env.example frontend/.env${NC}"
        echo ""
    fi

    if [ ! -d "node_modules" ]; then
        echo -e "  2. Install dependencies:"
        echo -e "     ${BLUE}npm install${NC}"
        echo -e "     ${BLUE}cd contracts && npm install && cd ..${NC}"
        echo -e "     ${BLUE}cd backend/api && npm install && cd ../..${NC}"
        echo -e "     ${BLUE}cd frontend && npm install && cd ..${NC}"
        echo ""
    fi

    if ! command -v redis-server &> /dev/null; then
        echo -e "  3. Install Redis:"
        echo -e "     ${BLUE}brew install redis${NC}"
        echo ""
    fi

    echo -e "  4. Then run the project validation:"
    echo -e "     ${BLUE}bash validate-project.sh${NC}"
    echo ""
fi

# Exit code
if [ $FAILED_CHECKS -gt 0 ]; then
    echo -e "${RED}❌ Environment validation failed${NC}"
    exit 1
elif [ $WARNING_CHECKS -gt 0 ]; then
    echo -e "${YELLOW}⚠️  Environment validation completed with warnings${NC}"
    exit 0
else
    echo -e "${GREEN}✅ Environment validation passed!${NC}"
    echo ""
    echo -e "Next steps:"
    echo -e "  ${BLUE}bash validate-project.sh${NC}  - Validate full project"
    echo -e "  ${BLUE}bash start-all.sh${NC}         - Start all services"
    echo ""
    exit 0
fi
