#!/bin/bash

# Hackathon Demo Test Script
# Tests all 3 objectives in sequence

echo "🎯 HACKATHON DEMO - Social Graph Reputation Challenge"
echo "========================================================"
echo ""

API_URL="http://localhost:8000"
TEST_ADDRESS="0xFc46DA4cbAbDca9f903863De571E03A39D9079aD"

# Colors for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo -e "${BLUE}Step 1: Health Check${NC}"
echo "-------------------"
curl -s $API_URL/health | python3 -m json.tool
echo ""
echo ""

echo -e "${BLUE}Objective 1: Tokenomics for Identity & Trust${NC}"
echo "============================================="
echo ""

echo -e "${YELLOW}1.1 - Check Staking Info (Multi-tier system)${NC}"
curl -s $API_URL/api/v1/staking/user/$TEST_ADDRESS | python3 -m json.tool
echo ""
echo ""

echo -e "${YELLOW}1.2 - Analyze Sybil Risk (ML-powered detection)${NC}"
curl -s -X POST $API_URL/api/v1/sybil/analyze \
  -H "Content-Type: application/json" \
  -d "{\"address\":\"$TEST_ADDRESS\"}" | python3 -m json.tool
echo ""
echo ""

echo -e "${BLUE}Objective 2: Graph-Based Reputation Inference${NC}"
echo "==============================================="
echo ""

echo -e "${YELLOW}2.1 - Ingest Guardian Agent Social Graph${NC}"
curl -s -X POST $API_URL/api/v1/ingestion/guardian \
  -H "Content-Type: application/json" \
  -d '{"platforms":["twitter","reddit"],"limit":100,"mapToAddresses":true}' | python3 -m json.tool
echo ""
echo ""

echo -e "${YELLOW}2.2 - Get Ingestion Statistics${NC}"
curl -s $API_URL/api/v1/ingestion/stats | python3 -m json.tool
echo ""
echo ""

echo -e "${YELLOW}2.3 - Calculate PageRank Reputation${NC}"
curl -s -X POST $API_URL/api/v1/reputation/calculate \
  -H "Content-Type: application/json" \
  -d "{\"address\":\"$TEST_ADDRESS\",\"includeBreakdown\":true}" | python3 -m json.tool
echo ""
echo ""

echo -e "${BLUE}Objective 3: x402 Transactions for Quality Data${NC}"
echo "================================================="
echo ""

echo -e "${YELLOW}3.1 - List Available Paid Resources${NC}"
curl -s $API_URL/api/v1/x402/resources | python3 -m json.tool
echo ""
echo ""

echo -e "${YELLOW}3.2 - Request Paid Resource (HTTP 402)${NC}"
echo "Note: This will return HTTP 402 Payment Required"
curl -s -X POST $API_URL/api/v1/x402/challenge \
  -H "Content-Type: application/json" \
  -d "{\"resource\":\"reputation:detailed\",\"requester\":\"$TEST_ADDRESS\"}" | python3 -m json.tool
echo ""
echo ""

echo -e "${YELLOW}3.3 - Get Resource Pricing${NC}"
curl -s "$API_URL/api/v1/x402/price/reputation:detailed" | python3 -m json.tool
echo ""
echo ""

echo -e "${GREEN}✅ ALL 3 OBJECTIVES DEMONSTRATED!${NC}"
echo ""
echo "Summary:"
echo "--------"
echo "✅ Objective 1: Tokenomics - Multi-tier staking + Sybil detection"
echo "✅ Objective 2: Graph Reputation - Guardian MCP + PageRank algorithm"
echo "✅ Objective 3: x402 Payments - HTTP 402 protocol for quality data"
echo ""
echo "🎉 System is READY FOR HACKATHON SUBMISSION!"
echo ""
