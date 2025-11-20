# Base Sepolia Deployment Guide

Complete guide for deploying the DKG Reputation System to Base Sepolia testnet using your Alchemy RPC endpoint.

## Prerequisites

✅ **You Already Have:**
- Alchemy Base Sepolia RPC URL: `https://base-sepolia.g.alchemy.com/v2/D_nVfVX7_PT0ImmrOlAPn`
- Wallet Address: `0xFc46DA4cbAbDca9f903863De571E03A39D9079aD`
- Hardhat configuration updated

🔧 **You Still Need:**
1. Base Sepolia ETH for gas fees
2. TRAC token address (from OriginTrail)
3. Your wallet's private key in `.env` file

---

## Step 1: Get Base Sepolia ETH

You need ETH on Base Sepolia for gas fees. Get it from one of these faucets:

### Option A: Alchemy Faucet (Recommended)
1. Go to: https://www.alchemy.com/faucets/base-sepolia
2. Connect your wallet or enter address: `0xFc46DA4cbAbDca9f903863De571E03A39D9079aD`
3. Complete captcha
4. Receive 0.1 ETH (usually instant)

### Option B: Base Official Faucet
1. Go to: https://docs.base.org/docs/tools/network-faucets
2. Follow their faucet instructions
3. May require social account verification

### Option C: Coinbase Wallet Faucet
1. Use Coinbase Wallet app
2. Built-in faucet for Base Sepolia
3. Easy for Coinbase users

**Check your balance:**
```bash
# Add Base Sepolia to MetaMask first
Network Name: Base Sepolia
RPC URL: https://base-sepolia.g.alchemy.com/v2/D_nVfVX7_PT0ImmrOlAPn
Chain ID: 84532
Currency Symbol: ETH
Block Explorer: https://sepolia.basescan.org
```

---

## Step 2: Get TRAC Token Address

You have two options:

### Option A: Use Official OriginTrail TRAC (Recommended for Production)

1. **Join OriginTrail Discord:**
   - Discord: https://discord.gg/origintrail

2. **Request TRAC Tokens:**
   - Go to `#faucet-bot` channel
   - Try these commands (exact command may vary):
     ```
     !fundme_trac_base_sepolia
     !fundme_base_sepolia
     ```
   - If commands don't work, ask in `#general` or `#developers` channel

3. **Alternative: Email Request**
   - Contact: [email protected]
   - Request: TRAC token contract address for Base Sepolia
   - They should provide the official token address

4. **Save the Address:**
   - Once you get the TRAC token address, save it to `.env`:
   ```bash
   BASE_SEPOLIA_TRAC_ADDRESS=0x... # Address from Discord/email
   ```

### Option B: Deploy Test TRAC Token (For Testing Only)

If you can't get the official TRAC address immediately, deploy a test token:

```bash
# In your .env file, add:
DEPLOY_TEST_TOKEN=true
```

⚠️ **Note:** This creates a test token ONLY for development. For production/hackathon demo, use the official TRAC token from OriginTrail.

---

## Step 3: Setup Environment Variables

Create or update your `.env` file in the `contracts` folder:

```bash
cd "/Users/apple/Desktop/DKG Project/contracts"
nano .env  # or use any text editor
```

Add these variables:

```env
# Deployer Wallet
DEPLOYER_PRIVATE_KEY=your_private_key_here

# Base Sepolia TRAC Token (get from OriginTrail Discord)
BASE_SEPOLIA_TRAC_ADDRESS=0x...  # Official TRAC token address

# Optional: Deploy test token instead
# DEPLOY_TEST_TOKEN=true
```

**Get your private key from MetaMask:**
1. Open MetaMask
2. Click three dots → Account Details
3. Click "Show Private Key"
4. Enter password
5. Copy private key (DO NOT share this!)

⚠️ **Security Warning:** Never commit `.env` file to git! It's already in `.gitignore`.

---

## Step 4: Deploy Contracts

### Check Your Setup

```bash
cd "/Users/apple/Desktop/DKG Project/contracts"

# Verify hardhat config
npx hardhat console --network baseSepolia

# In console, check connection:
await ethers.provider.getBlockNumber()
# Should return a block number

# Check your balance:
const [signer] = await ethers.getSigners()
console.log(await signer.getAddress())
console.log(ethers.formatEther(await signer.provider.getBalance(signer.address)), "ETH")
```

Press `Ctrl+C` to exit console.

### Run Deployment

```bash
npx hardhat run scripts/deploy-base-sepolia.ts --network baseSepolia
```

### Expected Output

**If you have TRAC address:**
```
🚀 Deploying to Base Sepolia Testnet...

📋 Deploying with account: 0xFc46DA4cbAbDca9f903863De571E03A39D9079aD
💰 Account balance: 0.1 ETH

📌 Token Addresses:
   TRAC Token: 0x... (from OriginTrail)
   ETH (native): 0x0000000000000000000000000000000000000000

📦 Deploying ReputationStaking contract...
✅ ReputationStaking deployed to: 0x...

📝 Deployment Summary:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Network:              Base Sepolia (Chain ID: 84532)
TRAC Token:           0x...
ReputationStaking:    0x...
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

💾 Saving deployment addresses...
✅ Saved to frontend/.env.local

🎉 Deployment Complete!
```

**If deploying test token:**
```
📦 Deploying Test TRAC Token...
✅ Test TRAC Token deployed to: 0x...
🪙 Minting 100,000 TRAC to deployer...
✅ Tokens minted!

[... rest of deployment ...]
```

---

## Step 5: Verify Contract (Optional but Recommended)

Verify your contract on BaseScan for transparency:

```bash
# Get BaseScan API key (free)
# 1. Go to https://sepolia.basescan.org
# 2. Create account
# 3. API Keys → Create new key

# Add to .env:
# BASESCAN_API_KEY=your_api_key_here

# Verify contract
npx hardhat verify --network baseSepolia <STAKING_CONTRACT_ADDRESS> <TRAC_TOKEN_ADDRESS> 0x0000000000000000000000000000000000000000
```

---

## Step 6: Get TRAC Tokens for Testing

### If Using Official TRAC Token

1. **Discord Faucet:**
   ```
   # In Discord #faucet-bot channel
   !fundme_trac_base_sepolia
   ```

2. **Check your TRAC balance:**
   - Add TRAC token to MetaMask
   - Contract Address: (the one from Discord)
   - Token Symbol: TRAC
   - Decimals: 18

### If Using Test Token

You already have 100,000 test TRAC tokens from deployment!

---

## Step 7: Configure Frontend

The deployment script automatically created `frontend/.env.local`:

```env
# Base Sepolia Deployment - 2025-XX-XX
VITE_CHAIN_ID=84532
VITE_TRAC_TOKEN_ADDRESS=0x...
VITE_STAKING_CONTRACT_ADDRESS=0x...
VITE_RPC_URL=https://base-sepolia.g.alchemy.com/v2/D_nVfVX7_PT0ImmrOlAPn
```

**Start the frontend:**

```bash
cd "/Users/apple/Desktop/DKG Project/frontend"
npm run dev
```

Open: http://localhost:5173

---

## Step 8: Test Staking

1. **Connect Wallet:**
   - Open DApp in browser
   - Click "Connect Wallet"
   - Approve MetaMask connection

2. **Check Network:**
   - Make sure MetaMask is on Base Sepolia
   - Chain ID should be 84532

3. **Approve TRAC Spending:**
   - Go to Staking page
   - Enter amount (e.g., 100 for Bronze tier)
   - Click "Approve TRAC"
   - Confirm in MetaMask

4. **Stake Tokens:**
   - After approval, click "Stake"
   - Choose tier:
     - 🥉 Bronze: 100 TRAC
     - 🥈 Silver: 1,000 TRAC
     - 🥇 Gold: 10,000 TRAC
     - 💎 Platinum: 100,000 TRAC
   - Confirm transaction

5. **View Your Stake:**
   - Check Dashboard for reputation score
   - View staking details
   - Monitor rewards

---

## Troubleshooting

### Error: "Insufficient ETH for gas"

**Solution:**
```bash
# Get more Base Sepolia ETH from faucet
# https://www.alchemy.com/faucets/base-sepolia
```

### Error: "TRAC token address not found"

**Solution:**
```bash
# Make sure .env has:
BASE_SEPOLIA_TRAC_ADDRESS=0x...

# OR deploy test token:
DEPLOY_TEST_TOKEN=true
```

### Error: "Network baseSepolia doesn't exist"

**Solution:**
Your hardhat.config.ts should have:
```typescript
baseSepolia: {
  url: "https://base-sepolia.g.alchemy.com/v2/D_nVfVX7_PT0ImmrOlAPn",
  accounts: process.env.DEPLOYER_PRIVATE_KEY ? [process.env.DEPLOYER_PRIVATE_KEY] : [],
  chainId: 84532,
},
```

This is already configured! ✅

### Error: "Cannot read private key"

**Solution:**
```bash
# Check .env file exists in contracts folder
ls -la .env

# If not, create it:
echo "DEPLOYER_PRIVATE_KEY=your_key_here" > .env
```

### MetaMask Transaction Fails

**Possible causes:**
1. Low gas limit - Increase in MetaMask
2. Wrong network - Switch to Base Sepolia
3. Insufficient ETH - Get more from faucet
4. Contract not deployed - Re-run deployment

---

## Network Information

**Base Sepolia Testnet:**
```
Network Name: Base Sepolia
RPC URL: https://base-sepolia.g.alchemy.com/v2/D_nVfVX7_PT0ImmrOlAPn
Chain ID: 84532
Currency Symbol: ETH
Block Explorer: https://sepolia.basescan.org
```

**Your Wallet:**
```
Address: 0xFc46DA4cbAbDca9f903863De571E03A39D9079aD
```

**Faucets:**
- ETH: https://www.alchemy.com/faucets/base-sepolia
- TRAC: Discord #faucet-bot or [email protected]

**Explorer:**
- BaseScan: https://sepolia.basescan.org
- Check your txs: https://sepolia.basescan.org/address/0xFc46DA4cbAbDca9f903863De571E03A39D9079aD

---

## Quick Reference Commands

```bash
# Navigate to contracts
cd "/Users/apple/Desktop/DKG Project/contracts"

# Deploy to Base Sepolia
npx hardhat run scripts/deploy-base-sepolia.ts --network baseSepolia

# Check deployment
npx hardhat console --network baseSepolia

# Verify contract
npx hardhat verify --network baseSepolia <ADDRESS> <TRAC_ADDRESS> 0x0000000000000000000000000000000000000000

# Start frontend
cd "/Users/apple/Desktop/DKG Project/frontend"
npm run dev
```

---

## Next Steps

After successful deployment:

1. ✅ Get TRAC tokens from faucet
2. ✅ Test staking functionality
3. ✅ Test reputation system
4. ✅ Test governance features
5. ✅ Prepare demo for hackathon

---

## Support

**OriginTrail:**
- Discord: https://discord.gg/origintrail
- Docs: https://docs.origintrail.io
- Email: [email protected]

**Base:**
- Docs: https://docs.base.org
- Discord: https://discord.gg/buildonbase

**Issues:**
- Check BaseScan for transaction details
- Check console logs in browser (F12)
- Check terminal output for errors

---

## Summary Checklist

- [ ] Got Base Sepolia ETH from faucet
- [ ] Got TRAC token address from OriginTrail
- [ ] Created `.env` with private key
- [ ] Deployed ReputationStaking contract
- [ ] Verified contract on BaseScan
- [ ] Got TRAC tokens for testing
- [ ] Started frontend and connected wallet
- [ ] Successfully staked TRAC tokens
- [ ] Tested all DApp features

**Ready to deploy? Run this now:**

```bash
cd "/Users/apple/Desktop/DKG Project/contracts"
npx hardhat run scripts/deploy-base-sepolia.ts --network baseSepolia
```

🚀 **Good luck with your hackathon!**
