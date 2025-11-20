#!/bin/bash

# DKG Reputation System - Local Development Setup Script
# This script automates the complete setup of local OriginTrail DKG environment

set -e  # Exit on any error

echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "🚀 DKG Reputation System - Local Setup"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

# Color codes
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Project directory
PROJECT_DIR="/Users/apple/Desktop/DKG Project"
OT_NODE_DIR="$HOME/ot-node"
BLAZEGRAPH_JAR="$HOME/blazegraph.jar"

# Function to print colored messages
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
    echo -e "ℹ️  $1"
}

# Function to check if command exists
command_exists() {
    command -v "$1" >/dev/null 2>&1
}

# Function to check if service is running
is_running() {
    pgrep -f "$1" >/dev/null 2>&1
}

echo "📋 Step 1: Checking Prerequisites..."
echo ""

# Load nvm if available
if [ -s "$HOME/.nvm/nvm.sh" ]; then
    export NVM_DIR="$HOME/.nvm"
    [ -s "$NVM_DIR/nvm.sh" ] && \. "$NVM_DIR/nvm.sh"
    print_info "Loaded nvm"
fi

# Check Node.js
if command_exists node; then
    NODE_VERSION=$(node --version)
    print_success "Node.js installed: $NODE_VERSION"

    # Check if it's v20
    if [[ "$NODE_VERSION" != v20.* ]]; then
        print_warning "Node.js v20 required, you have $NODE_VERSION"

        if command_exists nvm; then
            print_info "Switching to Node.js v20..."
            nvm install 20
            nvm alias default 20
            nvm use 20
            print_success "Switched to Node.js v20"
            NODE_VERSION=$(node --version)
            print_success "Now using: $NODE_VERSION"
        else
            print_error "Please install nvm first:"
            echo "curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.0/install.sh | bash"
            exit 1
        fi
    fi
else
    print_error "Node.js not found. Please install Node.js v20"
    exit 1
fi

# Check npm
if command_exists npm; then
    NPM_VERSION=$(npm --version)
    print_success "npm installed: $NPM_VERSION"
else
    print_error "npm not found"
    exit 1
fi

# Check Java
if command_exists java; then
    JAVA_VERSION=$(java -version 2>&1 | head -n 1)
    print_success "Java installed: $JAVA_VERSION"
else
    print_warning "Java not found. Installing OpenJDK 11..."
    if [[ "$OSTYPE" == "darwin"* ]]; then
        brew install openjdk@11
    elif [[ "$OSTYPE" == "linux-gnu"* ]]; then
        sudo apt update
        sudo apt install -y openjdk-11-jdk
    fi
    print_success "Java installed"
fi

# Check MySQL
if command_exists mysql; then
    print_success "MySQL installed"

    # Check if MySQL is running
    if [[ "$OSTYPE" == "darwin"* ]]; then
        if brew services list | grep mysql | grep started >/dev/null; then
            print_success "MySQL is running"
        else
            print_warning "MySQL not running. Starting..."
            brew services start mysql
            sleep 3
            print_success "MySQL started"
        fi
    elif [[ "$OSTYPE" == "linux-gnu"* ]]; then
        if systemctl is-active --quiet mysql; then
            print_success "MySQL is running"
        else
            print_warning "MySQL not running. Starting..."
            sudo systemctl start mysql
            sleep 3
            print_success "MySQL started"
        fi
    fi
else
    print_warning "MySQL not found. Installing..."
    if [[ "$OSTYPE" == "darwin"* ]]; then
        brew install mysql
        brew services start mysql
    elif [[ "$OSTYPE" == "linux-gnu"* ]]; then
        sudo apt update
        sudo apt install -y mysql-server
        sudo systemctl start mysql
    fi
    print_success "MySQL installed and started"
fi

echo ""
echo "📋 Step 2: Setting Up MySQL Database..."
echo ""

# Create database if not exists
print_info "Creating operationaldb database..."
mysql -u root -e "CREATE DATABASE IF NOT EXISTS operationaldb;" 2>/dev/null && print_success "Database ready" || print_warning "Database may already exist or need password"

echo ""
echo "📋 Step 3: Downloading Blazegraph..."
echo ""

if [ -f "$BLAZEGRAPH_JAR" ]; then
    print_success "Blazegraph already downloaded"
else
    print_info "Downloading Blazegraph (this may take a minute)..."
    cd ~
    curl -L -o blazegraph.jar https://github.com/blazegraph/database/releases/download/BLAZEGRAPH_2_1_6_RC/blazegraph.jar
    print_success "Blazegraph downloaded to $BLAZEGRAPH_JAR"
fi

echo ""
echo "📋 Step 4: Cloning OriginTrail Node..."
echo ""

if [ -d "$OT_NODE_DIR" ]; then
    print_success "OriginTrail node already cloned"
    cd "$OT_NODE_DIR"
    print_info "Pulling latest changes..."
    git fetch origin
    git checkout v8/develop
    git pull
    print_success "Updated to latest v8/develop"
else
    print_info "Cloning OriginTrail node repository..."
    cd ~
    git clone https://github.com/OriginTrail/ot-node
    cd ot-node
    git checkout v8/develop
    print_success "OriginTrail node cloned"
fi

echo ""
echo "📋 Step 5: Installing OriginTrail Node Dependencies..."
echo ""

cd "$OT_NODE_DIR"

# Make sure we're using Node v20
if command_exists nvm; then
    export NVM_DIR="$HOME/.nvm"
    [ -s "$NVM_DIR/nvm.sh" ] && \. "$NVM_DIR/nvm.sh"
    nvm use 20
fi

print_info "Installing npm dependencies (this may take a few minutes)..."
npm install
print_success "Dependencies installed"

echo ""
echo "📋 Step 6: Configuring Environment..."
echo ""

# Create .env file if not exists
if [ -f "$OT_NODE_DIR/.env" ]; then
    print_success "Environment file already exists"
else
    print_info "Creating .env file..."
    cat > "$OT_NODE_DIR/.env" << 'EOF'
NODE_ENV=development
RPC_ENDPOINT_BC1=http://127.0.0.1:8545
RPC_ENDPOINT_BC2=http://127.0.0.1:9545
OPERATIONAL_DB_NAME=operationaldb
OPERATIONAL_DB_USER=root
OPERATIONAL_DB_PASSWORD=
OPERATIONAL_DB_HOST=localhost
OPERATIONAL_DB_PORT=3306
TRIPLE_STORE_URL=http://localhost:9999/blazegraph
EOF
    print_success "Environment file created"
fi

echo ""
echo "📋 Step 7: Installing Project Dependencies..."
echo ""

cd "$PROJECT_DIR/contracts"
if [ ! -d "node_modules" ]; then
    print_info "Installing contract dependencies..."
    npm install
    print_success "Contract dependencies installed"
else
    print_success "Contract dependencies already installed"
fi

cd "$PROJECT_DIR/frontend"
if [ ! -d "node_modules" ]; then
    print_info "Installing frontend dependencies..."
    npm install
    print_success "Frontend dependencies installed"
else
    print_success "Frontend dependencies already installed"
fi

echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "✅ Setup Complete!"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "📝 Next Steps:"
echo ""
echo "1. Run the start script to launch all services:"
echo "   ${GREEN}./start-local-dkg.sh${NC}"
echo ""
echo "2. The script will start:"
echo "   - Blazegraph (graph database)"
echo "   - 5 OriginTrail DKG nodes"
echo "   - Local Hardhat blockchain"
echo "   - Deploy smart contracts"
echo "   - Start frontend"
echo ""
echo "3. Open http://localhost:5173 in your browser"
echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
