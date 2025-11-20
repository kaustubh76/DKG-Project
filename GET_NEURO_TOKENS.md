# Get NeuroWeb Testnet Tokens

## Current Status

✅ **TRAC Tokens**: 10,000,000 TRAC (Plenty!)
⚠️ **NEURO Tokens**: 0.000019 NEURO (Need more for gas)

## How to Get NEURO Testnet Tokens

### Option 1: NeuroWeb Faucet (Recommended)

1. **Visit the faucet:**
   ```
   https://faucet.neuroweb.ai
   ```

2. **Enter your wallet address:**
   ```
   0xFc46DA4cbAbDca9f903863De571E03A39D9079aD
   ```

3. **Request tokens**
   - You should receive ~1-10 NEURO
   - Wait time: Usually instant

### Option 2: OriginTrail Discord

1. **Join OriginTrail Discord:**
   ```
   https://discord.gg/origintrail
   ```

2. **Go to #testnet-faucet channel**

3. **Request tokens:**
   ```
   !faucet 0xFc46DA4cbAbDca9f903863De571E03A39D9079aD
   ```

### Option 3: Direct Request

If faucets are down, request from OriginTrail team:
- Twitter: [@origin_trail](https://twitter.com/origin_trail)
- Telegram: [OriginTrail Community](https://t.me/OriginTrail)

## What You Need

| Token | Current | Needed | Purpose |
|-------|---------|--------|---------|
| NEURO | 0.00002 | ~0.1 | Gas fees for transactions |
| TRAC | 10,000,000 | 100+ | Staking (you have plenty!) |

## After Getting NEURO

Once you have NEURO tokens, run:

```bash
# Check balance
cd contracts
npx ts-node scripts/check-neuroweb-balance.ts

# Test staking
npx ts-node scripts/test-staking-neuroweb.ts
```

## Gas Fee Estimates

Typical transactions on NeuroWeb testnet:

| Transaction | Estimated NEURO |
|-------------|-----------------|
| Token Approval | ~0.0001 NEURO |
| Staking | ~0.0002 NEURO |
| Unstaking | ~0.0002 NEURO |
| DKG Publish | ~0.0005 NEURO |

**Total needed for full testing:** ~0.05 NEURO

## Network Configuration

If you need to add NeuroWeb Testnet to MetaMask:

```
Network Name: NeuroWeb Testnet
RPC URL: https://lofar-testnet.origin-trail.network
Chain ID: 2043
Currency Symbol: NEURO
Block Explorer: https://neuroweb-testnet.subscan.io
```

## Troubleshooting

### Faucet says "Too many requests"
- Wait 24 hours
- Try from different IP
- Use Discord bot instead

### Transaction fails with "insufficient funds"
- You need more NEURO for gas
- Each transaction requires small amount of NEURO

### Can't find faucet
- Check [OriginTrail docs](https://docs.origintrail.io)
- Ask in Discord community

## Ready to Test?

Once you have NEURO (recommended: at least 0.1), you can:

1. ✅ Test staking with your 10M TRAC
2. ✅ Deploy/interact with smart contracts
3. ✅ Publish Knowledge Assets to DKG
4. ✅ Run full end-to-end tests

---

**Your Wallet:** `0xFc46DA4cbAbDca9f903863De571E03A39D9079aD`

**Next Step:** Get NEURO from faucet, then run staking tests!
