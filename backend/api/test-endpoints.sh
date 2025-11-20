#!/bin/bash

echo "=============================="
echo "Testing Week 3 Phase 2 Features"
echo "=============================="
echo ""

# Colors
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

pass=0
fail=0

test_endpoint() {
    local name="$1"
    local method="$2"
    local url="$3"
    local data="$4"
    
    echo -n "Testing: $name... "
    
    if [ "$method" = "GET" ]; then
        response=$(curl -s -w "\n%{http_code}" "$url")
    else
        response=$(curl -s -w "\n%{http_code}" -X "$method" -H "Content-Type: application/json" -d "$data" "$url")
    fi
    
    status=$(echo "$response" | tail -n1)
    body=$(echo "$response" | sed '$d')
    
    if [[ "$status" =~ ^(200|402)$ ]]; then
        echo -e "${GREEN}✓ PASS${NC} (HTTP $status)"
        ((pass++))
    else
        echo -e "${RED}✗ FAIL${NC} (HTTP $status)"
        ((fail++))
    fi
}

echo "=== SLASHING ENDPOINTS ==="
test_endpoint "Get Config" "GET" "http://localhost:3000/api/v1/slashing/config"
test_endpoint "Get Stats" "GET" "http://localhost:3000/api/v1/slashing/stats"
test_endpoint "List Proposals" "GET" "http://localhost:3000/api/v1/slashing/proposals"
test_endpoint "Get History" "GET" "http://localhost:3000/api/v1/slashing/history/0xFc46DA4cbAbDca9f903863De571E03A39D9079aD"

echo ""
echo "=== x402 PAYMENT ENDPOINTS ==="
test_endpoint "List Resources" "GET" "http://localhost:3000/api/v1/x402/resources"
test_endpoint "Get Price" "GET" "http://localhost:3000/api/v1/x402/price/reputation:detailed"
test_endpoint "Get Revenue" "GET" "http://localhost:3000/api/v1/x402/revenue"
test_endpoint "Get History" "GET" "http://localhost:3000/api/v1/x402/history"
test_endpoint "Create Challenge" "POST" "http://localhost:3000/api/v1/x402/challenge" '{"resource":"reputation:detailed","requester":"0xFc46DA4cbAbDca9f903863De571E03A39D9079aD"}'

echo ""
echo "=== ZK PROOF ENDPOINTS ==="
test_endpoint "Threshold Proof" "POST" "http://localhost:3000/api/v1/zkproof/threshold" '{"address":"0xFc46DA4cbAbDca9f903863De571E03A39D9079aD","threshold":500}'
test_endpoint "Range Proof" "POST" "http://localhost:3000/api/v1/zkproof/range" '{"address":"0xFc46DA4cbAbDca9f903863De571E03A39D9079aD","minThreshold":500,"maxThreshold":1000}'
test_endpoint "Tier Proof" "POST" "http://localhost:3000/api/v1/zkproof/tier" '{"address":"0xFc46DA4cbAbDca9f903863De571E03A39D9079aD","tier":2}'
test_endpoint "Stake Proof" "POST" "http://localhost:3000/api/v1/zkproof/stake" '{"address":"0xFc46DA4cbAbDca9f903863De571E03A39D9079aD","minStake":"10000000000000000000000"}'

echo ""
echo "=============================="
echo "SUMMARY"
echo "=============================="
echo -e "${GREEN}Passed: $pass${NC}"
echo -e "${RED}Failed: $fail${NC}"
echo "Total: $((pass + fail))"

if [ $fail -eq 0 ]; then
    echo -e "${GREEN}✓ ALL TESTS PASSED!${NC}"
    exit 0
else
    echo -e "${RED}✗ SOME TESTS FAILED${NC}"
    exit 1
fi
