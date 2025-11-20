#!/bin/bash

# Setup script for DKG Reputation System
# This script initializes the development environment

set -e

echo "🚀 DKG Reputation System - Setup Script"
echo "=========================================="
echo ""

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check if running from project root
if [ ! -f "package.json" ]; then
    echo -e "${RED}Error: Please run this script from the project root directory${NC}"
    exit 1
fi

echo -e "${GREEN}✓${NC} Running from project root"
echo ""

# Check prerequisites
echo "Checking prerequisites..."

# Check Node.js
if ! command -v node &> /dev/null; then
    echo -e "${RED}✗ Node.js is not installed${NC}"
    echo "  Please install Node.js 18+ from https://nodejs.org/"
    exit 1
fi
echo -e "${GREEN}✓${NC} Node.js $(node --version)"

# Check npm
if ! command -v npm &> /dev/null; then
    echo -e "${RED}✗ npm is not installed${NC}"
    exit 1
fi
echo -e "${GREEN}✓${NC} npm $(npm --version)"

# Check Python
if ! command -v python3 &> /dev/null; then
    echo -e "${RED}✗ Python 3 is not installed${NC}"
    echo "  Please install Python 3.10+ from https://www.python.org/"
    exit 1
fi
echo -e "${GREEN}✓${NC} Python $(python3 --version)"

# Check Docker
if ! command -v docker &> /dev/null; then
    echo -e "${RED}✗ Docker is not installed${NC}"
    echo "  Please install Docker from https://www.docker.com/"
    exit 1
fi
echo -e "${GREEN}✓${NC} Docker $(docker --version)"

# Check Docker Compose
if ! command -v docker-compose &> /dev/null; then
    echo -e "${YELLOW}⚠${NC}  docker-compose not found, checking for 'docker compose'..."
    if ! docker compose version &> /dev/null; then
        echo -e "${RED}✗ Docker Compose is not installed${NC}"
        exit 1
    fi
    DOCKER_COMPOSE="docker compose"
else
    DOCKER_COMPOSE="docker-compose"
    echo -e "${GREEN}✓${NC} Docker Compose $($DOCKER_COMPOSE --version)"
fi

echo ""

# Create environment file if it doesn't exist
if [ ! -f ".env" ]; then
    echo "Creating .env file from template..."
    cp .env.example .env
    echo -e "${GREEN}✓${NC} Created .env file"
    echo -e "${YELLOW}⚠${NC}  Please edit .env and add your credentials"
else
    echo -e "${GREEN}✓${NC} .env file already exists"
fi

echo ""

# Create necessary directories
echo "Creating directories..."
mkdir -p logs
mkdir -p backend/api/logs
mkdir -p backend/reputation-engine/logs
mkdir -p backend/data-ingestion/logs
mkdir -p backend/bridge/logs
echo -e "${GREEN}✓${NC} Directories created"

echo ""

# Install root dependencies
echo "Installing root dependencies..."
npm install
echo -e "${GREEN}✓${NC} Root dependencies installed"

echo ""

# Install backend/api dependencies
echo "Installing API dependencies..."
cd backend/api
npm install
cd ../..
echo -e "${GREEN}✓${NC} API dependencies installed"

# Install Python dependencies
echo "Installing Python dependencies..."
cd backend/reputation-engine
if [ ! -d "venv" ]; then
    echo "Creating Python virtual environment..."
    python3 -m venv venv
fi
source venv/bin/activate
pip install -r requirements.txt
deactivate
cd ../..
echo -e "${GREEN}✓${NC} Python dependencies installed"

# Install data-ingestion dependencies
echo "Installing data ingestion dependencies..."
cd backend/data-ingestion
npm install
cd ../..
echo -e "${GREEN}✓${NC} Data ingestion dependencies installed"

# Install bridge dependencies
echo "Installing bridge dependencies..."
cd backend/bridge
npm install
cd ../..
echo -e "${GREEN}✓${NC} Bridge dependencies installed"

# Install contract dependencies
echo "Installing contract dependencies..."
cd contracts
npm install
cd ..
echo -e "${GREEN}✓${NC} Contract dependencies installed"

# Install frontend dependencies
echo "Installing frontend dependencies..."
cd frontend
npm install
cd ..
echo -e "${GREEN}✓${NC} Frontend dependencies installed"

echo ""

# Start Docker containers
echo "Starting Docker containers..."
$DOCKER_COMPOSE up -d neo4j postgres redis

echo "Waiting for databases to start..."
sleep 10

# Check if containers are running
if docker ps | grep -q "reputation-neo4j"; then
    echo -e "${GREEN}✓${NC} Neo4j is running on port 7474 (HTTP) and 7687 (Bolt)"
else
    echo -e "${RED}✗${NC} Neo4j failed to start"
fi

if docker ps | grep -q "reputation-postgres"; then
    echo -e "${GREEN}✓${NC} PostgreSQL is running on port 5432"
else
    echo -e "${RED}✗${NC} PostgreSQL failed to start"
fi

if docker ps | grep -q "reputation-redis"; then
    echo -e "${GREEN}✓${NC} Redis is running on port 6379"
else
    echo -e "${RED}✗${NC} Redis failed to start"
fi

echo ""
echo "=========================================="
echo -e "${GREEN}🎉 Setup completed successfully!${NC}"
echo "=========================================="
echo ""
echo "Next steps:"
echo "1. Edit .env file with your credentials:"
echo "   - DKG node access"
echo "   - Twitter API keys"
echo "   - GitHub token"
echo "   - RPC endpoints"
echo ""
echo "2. Access Neo4j browser:"
echo "   http://localhost:7474"
echo "   Username: neo4j"
echo "   Password: password"
echo ""
echo "3. Start development:"
echo "   npm run dev"
echo ""
echo "4. Or start individual services:"
echo "   npm run dev:api          # API service"
echo "   npm run dev:engine       # Reputation engine"
echo "   npm run dev:ingestion    # Data ingestion"
echo "   npm run dev:frontend     # Frontend"
echo ""
echo "📚 Documentation:"
echo "   - START_HERE.md - Getting started guide"
echo "   - PROJECT_STRUCTURE.md - Project layout"
echo "   - IMPLEMENTATION_ROADMAP.md - Day-by-day plan"
echo ""
echo "For more information, see README.md"
echo ""
