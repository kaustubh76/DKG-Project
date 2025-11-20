#!/bin/bash

echo "======================================"
echo "Testing Frontend Sybil Detection Fix"
echo "======================================"
echo ""

# Get API response
echo "1. Testing API Response Format..."
API_RESPONSE=$(curl -s http://localhost:3000/api/v1/sybil/analyze -X POST -H 'Content-Type: application/json' -d '{"address":"0xFc46DA4cbAbDca9f903863De571E03A39D9079aD"}')

echo "Raw API Response:"
echo "$API_RESPONSE" | python3 -c "import sys, json; print(json.dumps(json.load(sys.stdin), indent=2))" 2>/dev/null || echo "$API_RESPONSE"
echo ""

# Extract key values
CONFIDENCE=$(echo "$API_RESPONSE" | grep -o '"confidence":[0-9.]*' | head -1 | cut -d':' -f2)
RISK_SCORE=$(echo "$API_RESPONSE" | grep -o '"riskScore":[0-9]*' | head -1 | cut -d':' -f2)

echo "======================================"
echo "Key Values from API:"
echo "======================================"
echo "Confidence (raw): $CONFIDENCE"
echo "Risk Score: $RISK_SCORE"
echo ""

echo "======================================"
echo "Expected Frontend Display:"
echo "======================================"
echo "✅ Confidence: $(python3 -c "print(int(float($CONFIDENCE) * 100))")%"
echo "✅ Risk Score: $RISK_SCORE/100"
echo ""

echo "======================================"
echo "Factor Mapping:"
echo "======================================"
echo "Backend factors have 'category' field:"
echo "$API_RESPONSE" | grep -o '"category":"[^"]*"' | head -7
echo ""

echo "Frontend should map:"
echo "  - 'Transaction Patterns' → transactionPatterns"
echo "  - 'Account Age' → accountAge"
echo "  - 'Token Diversity' → activity"
echo "  - 'Address Clustering' → clustering"
echo "  - 'Gas Patterns' → behavior"
echo ""

echo "======================================"
echo "Test Complete!"
echo "======================================"
echo ""
echo "Now test in browser at: http://localhost:3001"
echo "  1. Go to Sybil Detection page"
echo "  2. Enter: 0xFc46DA4cbAbDca9f903863De571E03A39D9079aD"
echo "  3. Click Analyze"
echo "  4. You should see Confidence: 100% (not 1%)"
echo "  5. All factor scores should display"
echo ""
