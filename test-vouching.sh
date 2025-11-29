#!/bin/bash

echo "Testing Community Vouching Endpoints..."
echo ""

# Test 1: Create vouch
echo "1. Testing CREATE VOUCH endpoint..."
curl -s -X POST http://localhost:8000/api/v1/vouching/create \
  -H "Content-Type: application/json" \
  -d '{"voucherAddress":"0xFc46DA4cbAbDca9f903863De571E03A39D9079aD","voucheeAddress":"0x1234567890123456789012345678901234567890","stakeAmount":"100"}' | jq .

echo ""
echo "2. Testing GET VOUCHES endpoint..."
curl -s http://localhost:8000/api/v1/vouching/0x1234567890123456789012345678901234567890 | jq .

echo ""
echo "3. Testing GET VOUCHING STATS endpoint..."
curl -s http://localhost:8000/api/v1/vouching/0x1234567890123456789012345678901234567890/stats | jq .

echo ""
echo "4. Testing GET VOUCHER HISTORY endpoint..."
curl -s http://localhost:8000/api/v1/vouching/0xFc46DA4cbAbDca9f903863De571E03A39D9079aD/history | jq .

echo ""
echo "All vouching tests complete!"
