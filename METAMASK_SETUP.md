# MetaMask Setup for NeuroWeb Testnet

## Issue: MetaMask showing wrong balance

**Blockchain shows:** 9,999,000 TRAC (1,000 staked) ✅
**MetaMask shows:** 120,000 TRAC ❌

This means MetaMask is not properly configured for NeuroWeb testnet.

---

## Step 1: Add NeuroWeb Testnet to MetaMask

### Method A: Manual Configuration

1. **Open MetaMask**
2. **Click Network dropdown** (top left)
3. **Click "Add Network"**
4. **Click "Add a network manually"**
5. **Enter these details:**

```
Network Name: NeuroWeb Testnet
RPC URL: https://lofar-testnet.origin-trail.network
Chain ID: 2043
Currency Symbol: NEURO
Block Explorer: https://neuroweb-testnet.subscan.io
```

6. **Click "Save"**
7. **Switch to NeuroWeb Testnet**

### Method B: One-Click Add (Recommended)

Visit this auto-config link:
```
https://chainlist.org/?search=neuroweb&testnets=true
```

Or manually add via this data:
- **Chain ID:** `2043` (decimal) or `0x7FB` (hex)
- **Network:** NeuroWeb Testnet

---

## Step 2: Add TRAC Token to MetaMask

After switching to NeuroWeb Testnet:

1. **Scroll down in MetaMask**
2. **Click "Import tokens"**
3. **Select "Custom token"**
4. **Enter:**

```
Token Contract Address: 0x6943e7D39F3799d0b8fa9D6aD6B63861a15a8d26
Token Symbol: TRAC
Token Decimals: 18
```

5. **Click "Add Custom Token"**
6. **Click "Import Tokens"**

---

## Step 3: Verify Your Balance

After adding the token, MetaMask should show:

```
TRAC Balance: 9,999,000 TRAC
```

If you still see 120,000 TRAC, you're on the wrong network!

---

## Step 4: Check Your Wallet Address

Make sure MetaMask is showing this address:
```
0xFc46DA4cbAbDca9f903863De571E03A39D9079aD
```

**Note:** Ethereum addresses are case-insensitive, but verify it matches!

---

## Troubleshooting

### Problem: Still showing 120,000 TRAC

**Possible causes:**

1. **Wrong Network**
   - Check you're on "NeuroWeb Testnet" (Chain ID: 2043)
   - Not on "Ethereum", "Polygon", or other network

2. **Wrong Token Contract**
   - Remove the TRAC token
   - Re-add with correct address: `0x6943e7D39F3799d0b8fa9D6aD6B63861a15a8d26`

3. **Different Wallet**
   - You might have multiple accounts in MetaMask
   - Check you're viewing the correct account

4. **Cached Data**
   - Click the account circle → Settings → Advanced
   - Scroll down and click "Clear activity tab data"
   - Reconnect to the network

### Problem: "Could not fetch balance"

- The RPC might be slow
- Wait 30 seconds and refresh
- Try alternative RPC: `https://astrosat-parachain-rpc.origin-trail.network`

### Problem: MetaMask won't connect

- Check internet connection
- Try restarting MetaMask
- Clear browser cache

---

## Verify On-Chain (Command Line)

To double-check your real balance:

```bash
cd "/Users/apple/Desktop/DKG Project/contracts"
npx ts-node check-real-balance.ts
```

Expected output:
```
Real TRAC Balance: 9999000.0
```

---

## Your Staking Details

**Contract:** `0x8108e615E7858F246F820EAe0844c983eA5e9a12`

**Your Stake:**
- Amount: 1,000 TRAC
- Tier: Bronze
- Locked until: Dec 21, 2025

**How to view in MetaMask:**

You WON'T see staked tokens in your wallet balance because they're locked in the contract!

To see your stake:
```bash
cd contracts
npx ts-node scripts/verify-stake.ts
```

---

## Networks Comparison

| Network | Your Balance | Staked | Total |
|---------|--------------|--------|-------|
| **NeuroWeb Testnet (2043)** | 9,999,000 TRAC | 1,000 TRAC | 10,000,000 |
| Other networks | ??? | - | - |

**Important:** Staked tokens are NOT in your wallet - they're in the contract!

---

## Quick Verification Checklist

- [ ] MetaMask connected to "NeuroWeb Testnet"
- [ ] Chain ID shows 2043
- [ ] TRAC token added with correct contract address
- [ ] Viewing correct wallet (0xFc46...9aD)
- [ ] Balance shows 9,999,000 TRAC (not 120,000)

If all checked, you're correctly configured! ✅

---

## Visual Guide

```
MetaMask Top Bar:
┌─────────────────────────────┐
│ NeuroWeb Testnet      ▼     │  ← Must say this!
└─────────────────────────────┘

Account:
┌─────────────────────────────┐
│ Account 1                   │
│ 0xFc46...9aD                │  ← Verify your address
│                             │
│ 0.000033 NEURO              │  ← Native token
│ 9,999,000 TRAC              │  ← Should show this!
└─────────────────────────────┘
```

---

## Still Having Issues?

If MetaMask still shows 120,000 TRAC after following all steps:

1. **Export your private key** (backup!)
2. **Remove the wallet from MetaMask**
3. **Re-import it**
4. **Add NeuroWeb Testnet**
5. **Add TRAC token**

Or simply **trust the blockchain** - the on-chain data is the truth:
- Balance command shows: 9,999,000 TRAC ✅
- Stake verification shows: 1,000 TRAC staked ✅
- Transaction confirmed on block 9832593 ✅

**The staking is REAL!** MetaMask just needs proper configuration.

---

## Need Help?

Run this diagnostic script:
```bash
cd "/Users/apple/Desktop/DKG Project/contracts"
npx ts-node scripts/verify-stake.ts
```

This will show you the absolute truth from the blockchain!
