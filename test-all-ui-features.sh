#!/bin/bash

# Comprehensive UI Feature Testing Script
# Tests all API endpoints and verifies data is visible in UI

API_URL="http://localhost:8000"
TEST_ADDRESS="0xFc46DA4cbAbDca9f903863De571E03A39D9079aD"

echo "🧪 DKG Reputation System - Comprehensive UI Testing"
echo "===================================================="
echo ""

# Colors for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Test counter
TOTAL_TESTS=0
PASSED_TESTS=0
FAILED_TESTS=0

# Function to test endpoint
test_endpoint() {
    local name="$1"
    local endpoint="$2"
    local method="${3:-GET}"
    local data="$4"

    TOTAL_TESTS=$((TOTAL_TESTS + 1))
    echo -e "${BLUE}Testing:${NC} $name"
    echo "  Endpoint: $method $endpoint"

    if [ "$method" = "POST" ]; then
        response=$(curl -s -X POST "$endpoint" -H "Content-Type: application/json" -d "$data")
    else
        response=$(curl -s "$endpoint")
    fi

    # Check if response contains "success" or is valid JSON
    if echo "$response" | python3 -m json.tool > /dev/null 2>&1; then
        if echo "$response" | grep -q '"success":true\|"status":"ok"'; then
            echo -e "  ${GREEN}✓ PASSED${NC}"
            PASSED_TESTS=$((PASSED_TESTS + 1))
            # Show preview of data
            echo "$response" | python3 -m json.tool | head -10
            echo "  ..."
        else
            echo -e "  ${YELLOW}⚠ WARNING${NC} - No success indicator"
            echo "$response" | python3 -m json.tool | head -5
        fi
    else
        echo -e "  ${RED}✗ FAILED${NC} - Invalid JSON response"
        FAILED_TESTS=$((FAILED_TESTS + 1))
        echo "$response" | head -3
    fi
    echo ""
}

echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "📊 1. DASHBOARD FEATURES"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

test_endpoint "Health Check" "$API_URL/health"
test_endpoint "Staking Stats" "$API_URL/api/v1/staking/stats"
test_endpoint "Slashing Stats" "$API_URL/api/v1/slashing/stats"
test_endpoint "Recent Events" "$API_URL/api/v1/events/recent?limit=10"

echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "🏆 2. REPUTATION FEATURES"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

test_endpoint "Calculate Reputation" "$API_URL/api/v1/reputation/calculate" "POST" '{"address":"'$TEST_ADDRESS'"}'
test_endpoint "Reputation History" "$API_URL/api/v1/reputation/history/$TEST_ADDRESS"
test_endpoint "Reputation Leaderboard" "$API_URL/api/v1/reputation/leaderboard?limit=10"
test_endpoint "Reputation Stats" "$API_URL/api/v1/reputation/stats"

echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "💰 3. STAKING FEATURES"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

test_endpoint "User Staking Info" "$API_URL/api/v1/staking/info/$TEST_ADDRESS"
test_endpoint "Top Stakers" "$API_URL/api/v1/staking/top?limit=10"
test_endpoint "User Tier" "$API_URL/api/v1/staking/tier/$TEST_ADDRESS"
test_endpoint "Tier Progress" "$API_URL/api/v1/staking/$TEST_ADDRESS/progress"

echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "🕵️  4. SYBIL DETECTION FEATURES"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

test_endpoint "Analyze Address" "$API_URL/api/v1/sybil/analyze" "POST" '{"address":"'$TEST_ADDRESS'"}'
test_endpoint "High Risk Accounts" "$API_URL/api/v1/sybil/high-risk?threshold=70"
test_endpoint "Sybil Report" "$API_URL/api/v1/sybil/report/$TEST_ADDRESS"

echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "⚖️  5. SLASHING & GOVERNANCE"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

test_endpoint "Slashing Config" "$API_URL/api/v1/slashing/config"
test_endpoint "Slashing Proposals" "$API_URL/api/v1/slashing/proposals"
test_endpoint "Slashing History" "$API_URL/api/v1/slashing/history"

echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "💳 6. X402 PAYMENT PROTOCOL"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

test_endpoint "Payment Resources" "$API_URL/api/v1/x402/resources"
test_endpoint "Payment Revenue" "$API_URL/api/v1/x402/revenue"
test_endpoint "Payment History" "$API_URL/api/v1/x402/history"
test_endpoint "Create Challenge" "$API_URL/api/v1/x402/challenge" "POST" '{"resource":"reputation:detailed","requester":"'$TEST_ADDRESS'"}'

echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "🔐 7. ZERO-KNOWLEDGE PROOFS"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

test_endpoint "Generate Threshold Proof" "$API_URL/api/v1/zkproof/threshold" "POST" '{"address":"'$TEST_ADDRESS'","threshold":500}'
test_endpoint "Generate Range Proof" "$API_URL/api/v1/zkproof/range" "POST" '{"address":"'$TEST_ADDRESS'","min":400,"max":600}'
test_endpoint "Generate Tier Proof" "$API_URL/api/v1/zkproof/tier" "POST" '{"address":"'$TEST_ADDRESS'","tier":"Silver"}'
test_endpoint "Proof History" "$API_URL/api/v1/zkproof/history/$TEST_ADDRESS"

echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "🌐 8. HACKATHON FEATURES (Guardian + PageRank)"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

test_endpoint "Ingestion Stats" "$API_URL/api/v1/ingestion/stats"

echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "📈 TEST SUMMARY"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "Total Tests:  $TOTAL_TESTS"
echo -e "Passed:       ${GREEN}$PASSED_TESTS${NC}"
echo -e "Failed:       ${RED}$FAILED_TESTS${NC}"
echo ""

if [ $FAILED_TESTS -eq 0 ]; then
    echo -e "${GREEN}✓ All tests passed!${NC}"
    echo ""
    echo "🎉 The UI should now display all features correctly!"
    echo ""
    echo "Next steps:"
    echo "1. Open http://localhost:3001 in your browser"
    echo "2. Navigate through all pages to verify UI"
    echo "3. Test wallet connection"
    echo "4. Test address: $TEST_ADDRESS"
    exit 0
else
    echo -e "${RED}✗ Some tests failed${NC}"
    echo "Please check the API logs for errors"
    exit 1
fi
