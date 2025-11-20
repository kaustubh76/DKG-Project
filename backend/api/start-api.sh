#!/bin/bash

# Start API with .env loaded
cd "$(dirname "$0")"

echo "🚀 Starting Reputation API..."
echo ""
echo "📁 Loading environment from: $(pwd)/.env"
echo ""

# Check if .env exists
if [ ! -f ".env" ]; then
    echo "⚠️  Warning: .env file not found in $(pwd)"
    echo "Creating .env from parent directory..."

    # Copy from parent if it exists
    if [ -f "../../.env" ]; then
        grep -E "TESTNET_RPC_URL|TRAC_TOKEN_ADDRESS|NEURO_TOKEN_ADDRESS|REPUTATION_STAKING_ADDRESS|DEPLOYER_PRIVATE_KEY" ../../.env > .env
        echo "✅ Created .env file"
    else
        echo "❌ Error: No .env file found"
        exit 1
    fi
fi

# Show what's loaded
echo "Environment variables:"
echo "  TESTNET_RPC_URL: $(grep TESTNET_RPC_URL .env | cut -d= -f2 | cut -c1-50)..."
echo "  REPUTATION_STAKING_ADDRESS: $(grep REPUTATION_STAKING_ADDRESS .env | cut -d= -f2)"
echo ""

# Start the server
echo "Starting server..."
npm run dev
