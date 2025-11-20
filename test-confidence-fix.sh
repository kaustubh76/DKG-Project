#!/bin/bash

echo "=== Testing Confidence Fix - Should Show DIFFERENT Values ==="
echo ""

echo "Test 1: Address 0xFc46...9aD"
curl -s 'http://localhost:3000/api/v1/sybil/analyze' \
  -H 'Content-Type: application/json' \
  --data '{"address":"0xFc46DA4cbAbDca9f903863De571E03A39D9079aD"}' \
  | python3 -m json.tool | grep "confidence"

echo ""
echo "Test 2: Address 0x0000...0001"
curl -s 'http://localhost:3000/api/v1/sybil/analyze' \
  -H 'Content-Type: application/json' \
  --data '{"address":"0x0000000000000000000000000000000000000001"}' \
  | python3 -m json.tool | grep "confidence"

echo ""
echo "Test 3: Address 0xfBD0...b99D"
curl -s 'http://localhost:3000/api/v1/sybil/analyze' \
  -H 'Content-Type: application/json' \
  --data '{"address":"0xfBD05eE3e711b03Bb67EEec982E49c81eE1db99D"}' \
  | python3 -m json.tool | grep "confidence"

echo ""
echo "=== If all values are the same (0.14285714285714285), the fix did NOT work ==="
echo "=== If values are different (0.42857, 0.57142, etc.), the fix WORKED! ==="
