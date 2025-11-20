#!/bin/bash

# Quick readiness check for staking test

echo "🔍 Checking if you're ready to test staking..."
echo ""

cd "/Users/apple/Desktop/DKG Project/contracts"

# Run balance check
npx ts-node scripts/check-neuroweb-balance.ts

echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "📋 READY TO TEST CHECKLIST:"
echo ""
echo "  [ ] You have 10M+ TRAC tokens ✅ (confirmed)"
echo "  [ ] You have 0.01+ NEURO for gas (check above)"
echo "  [ ] Contract deployed at 0x8108e615...✅"
echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "🚀 If you have enough NEURO, run this now:"
echo ""
echo "   npx ts-node scripts/test-staking-neuroweb.ts"
echo ""
echo "❌ If you need NEURO tokens, get them from:"
echo "   https://faucet.neuroweb.ai"
echo ""
