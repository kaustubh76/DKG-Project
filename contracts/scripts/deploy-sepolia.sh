#!/bin/bash

# Deployment script for Sepolia testnet
set -e

echo "🚀 Deploying to Sepolia Testnet"
echo "================================"
echo ""

# Check if .env exists
if [ ! -f "../.env" ]; then
    echo "❌ Error: .env file not found"
    echo "Please copy .env.example to .env and configure it"
    exit 1
fi

# Load environment variables
source ../.env

# Check for private key
if [ -z "$DEPLOYER_PRIVATE_KEY" ]; then
    echo "❌ Error: DEPLOYER_PRIVATE_KEY not set in .env"
    exit 1
fi

# Check balance
echo "Step 1: Checking deployer balance..."
npx hardhat run scripts/check-balance.ts --network sepolia
echo ""

# Compile contracts
echo "Step 2: Compiling contracts..."
npx hardhat compile
echo "✅ Compilation complete"
echo ""

# Run tests
echo "Step 3: Running tests..."
npx hardhat test
echo "✅ Tests passed"
echo ""

# Deploy
echo "Step 4: Deploying contracts to Sepolia..."
npx hardhat run scripts/deploy.ts --network sepolia
echo ""

echo "🎉 Deployment complete!"
echo ""
echo "Next steps:"
echo "1. Save the contract addresses"
echo "2. Verify on Etherscan (command will be shown above)"
echo "3. Update backend API with contract addresses"
echo "4. Test staking functionality"
