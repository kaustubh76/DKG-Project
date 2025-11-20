# ✅ Base Sepolia Deployment - READY TO GO!

Everything is configured for Base Sepolia deployment using your Alchemy RPC endpoint.

---

## What's Been Configured

### ✅ Network Configuration
- **Network:** Base Sepolia (Chain ID: 84532)
- **RPC URL:** `https://base-sepolia.g.alchemy.com/v2/D_nVfVX7_PT0ImmrOlAPn` (your Alchemy endpoint)
- **Status:** Configured in [hardhat.config.ts](contracts/hardhat.config.ts#L37-L41)

### ✅ Your Wallet
- **Address:** `0xFc46DA4cbAbDca9f903863De571E03A39D9079aD`
- **Needs:**
  - Base Sepolia ETH for gas (get from faucet)
  - Private key in `.env` file

### ✅ Deployment Script
- **File:** [contracts/scripts/deploy-base-sepolia.ts](contracts/scripts/deploy-base-sepolia.ts)
- **Features:**
  - Deploys ReputationStaking contract
  - Option to use official TRAC or deploy test token
  - Automatic frontend configuration
  - Balance checks and warnings
  - Deployment summary and next steps

### ✅ Test Token Contract
- **File:** [contracts/src/TestToken.sol](contracts/src/TestToken.sol)
- **Purpose:** For testing if official TRAC not available
- **Supply:** 1,000,000 TRAC (100,000 minted to deployer)

### ✅ Documentation
- **Full Guide:** [BASE_SEPOLIA_DEPLOYMENT.md](BASE_SEPOLIA_DEPLOYMENT.md) - Complete walkthrough
- **Quick Start:** [DEPLOY_BASE_SEPOLIA_NOW.md](DEPLOY_BASE_SEPOLIA_NOW.md) - Fast deployment
- **This File:** Summary and checklist

---

## Before You Deploy - Checklist

### 1. Get Base Sepolia ETH ⏱️ 2 minutes

```bash
# Visit Alchemy faucet
open https://www.alchemy.com/faucets/base-sepolia

# Enter your address:
# 0xFc46DA4cbAbDca9f903863De571E03A39D9079aD

# You'll get: 0.1 ETH (enough for ~100 deployments)
```

**Check your balance:**
```bash
# Add Base Sepolia to MetaMask:
Network Name: Base Sepolia
RPC URL: https://base-sepolia.g.alchemy.com/v2/D_nVfVX7_PT0ImmrOlAPn
Chain ID: 84532
Currency Symbol: ETH
Block Explorer: https://sepolia.basescan.org
```

### 2. Setup .env File ⏱️ 1 minute

```bash
cd "/Users/apple/Desktop/DKG Project/contracts"

# Create .env file from example
cp .env.example .env

# Edit with your private key
nano .env  # or use any editor
```

Add these lines to `.env`:

```env
# REQUIRED: Your wallet private key (from MetaMask)
DEPLOYER_PRIVATE_KEY=0x_your_64_character_private_key_here

# OPTIONAL: Use test TRAC token (recommended for quick testing)
DEPLOY_TEST_TOKEN=true

# OPTIONAL: Official TRAC token (get from OriginTrail Discord)
# BASE_SEPOLIA_TRAC_ADDRESS=0x...
```

**Get your private key from MetaMask:**
1. Open MetaMask extension
2. Click three dots (⋮) → Account Details
3. Click "Show Private Key"
4. Enter MetaMask password
5. Copy the private key (starts with `0x`)
6. Paste in `.env` file

⚠️ **Security:** Never share your private key! Never commit `.env` to git!

### 3. Verify Setup ⏱️ 30 seconds

```bash
cd "/Users/apple/Desktop/DKG Project/contracts"

# Check .env file exists
ls -la .env

# Test connection to Base Sepolia
npx hardhat console --network baseSepolia
```

In the console, run:
```javascript
await ethers.provider.getBlockNumber()
// Should return a number like 18234567

const [signer] = await ethers.getSigners()
console.log("Your address:", await signer.getAddress())
// Should show: 0xFc46DA4cbAbDca9f903863De571E03A39D9079aD

const balance = await signer.provider.getBalance(signer.address)
console.log("Your balance:", ethers.formatEther(balance), "ETH")
// Should show your faucet ETH

// Exit console
.exit
```

If all commands work, you're ready! ✅

---

## Deploy Now! 🚀

### Quick Deploy (Test Token)

```bash
cd "/Users/apple/Desktop/DKG Project/contracts"
npx hardhat run scripts/deploy-base-sepolia.ts --network baseSepolia
```

This will:
1. ✅ Deploy a test TRAC token (100,000 tokens to your wallet)
2. ✅ Deploy ReputationStaking contract
3. ✅ Save addresses to `frontend/.env.local`
4. ✅ Show deployment summary

**Expected output:**
```
🚀 Deploying to Base Sepolia Testnet...

📋 Deploying with account: 0xFc46DA4cbAbDca9f903863De571E03A39D9079aD
💰 Account balance: 0.1 ETH

📦 Deploying Test TRAC Token...
✅ Test TRAC Token deployed to: 0xABCD1234...
🪙 Minting 100,000 TRAC to deployer...
✅ Tokens minted!

📌 Token Addresses:
   TRAC Token: 0xABCD1234...
   ETH (native): 0x0000000000000000000000000000000000000000

📦 Deploying ReputationStaking contract...
✅ ReputationStaking deployed to: 0xEF567890...

📝 Deployment Summary:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Network:              Base Sepolia (Chain ID: 84532)
TRAC Token:           0xABCD1234...
ReputationStaking:    0xEF567890...
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

💾 Saving deployment addresses...
✅ Saved to frontend/.env.local

🎉 Deployment Complete!

📋 Next Steps:
   1. Verify the contract on BaseScan (optional)
   2. Get TRAC tokens from OriginTrail Discord faucet
   3. Test the staking
   4. Start the frontend
```

Save the contract addresses from the output!

---

## After Deployment

### 1. Verify Contract (Optional but Recommended)

Get a free BaseScan API key:
1. Go to https://sepolia.basescan.org
2. Sign up / Login
3. API Keys → Create new key
4. Add to `.env`: `BASESCAN_API_KEY=your_key_here`

Verify:
```bash
# Replace <ADDRESSES> with actual addresses from deployment output
npx hardhat verify --network baseSepolia <STAKING_ADDRESS> <TRAC_ADDRESS> 0x0000000000000000000000000000000000000000
```

### 2. Add TRAC Token to MetaMask

1. Copy TRAC token address from deployment output
2. Open MetaMask
3. Switch to Base Sepolia network
4. Click "Import Tokens"
5. Paste TRAC token address
6. Token Symbol: TRAC
7. Decimals: 18
8. Import

You should see **100,000 TRAC** in your wallet! 🎉

### 3. Start the Frontend

```bash
cd "/Users/apple/Desktop/DKG Project/frontend"
npm run dev
```

Open browser: http://localhost:5173

### 4. Test Staking

1. **Connect Wallet**
   - Click "Connect Wallet" button
   - Approve MetaMask connection
   - Make sure you're on Base Sepolia (84532)

2. **Navigate to Staking Page**
   - Go to Staking tab
   - You should see your 100,000 TRAC balance

3. **Approve TRAC Spending**
   - Enter amount: `100` (for Bronze tier)
   - Click "Approve TRAC"
   - Confirm transaction in MetaMask
   - Wait for confirmation

4. **Stake Tokens**
   - Click "Stake" button
   - Confirm transaction
   - Wait for confirmation

5. **Check Dashboard**
   - Go to Dashboard
   - See your staked amount
   - See your reputation score
   - See your tier (Bronze 🥉)

**Staking Tiers:**
- 🥉 Bronze: 100 TRAC (1.0x reputation)
- 🥈 Silver: 1,000 TRAC (1.2x reputation)
- 🥇 Gold: 10,000 TRAC (1.5x reputation)
- 💎 Platinum: 100,000 TRAC (2.0x reputation)

---

## Using Official TRAC Token

If you want to use the official OriginTrail TRAC token:

### Step 1: Get TRAC Address from OriginTrail

**Option A: Discord Faucet**
1. Join: https://discord.gg/origintrail
2. Go to `#faucet-bot` channel
3. Try commands:
   ```
   !fundme_trac_base_sepolia
   !fundme_base_sepolia
   ```
4. Check message for token address
5. Request TRAC tokens for your address: `0xFc46DA4cbAbDca9f903863De571E03A39D9079aD`

**Option B: Email**
- Email: [email protected]
- Subject: "Base Sepolia TRAC Token Address Request"
- Request: TRAC token contract address for Base Sepolia testnet

### Step 2: Update .env

```bash
# Edit .env
cd "/Users/apple/Desktop/DKG Project/contracts"
nano .env

# Update these lines:
BASE_SEPOLIA_TRAC_ADDRESS=0x... # Address from Discord/email
# DEPLOY_TEST_TOKEN=true  # Comment out or remove this line
```

### Step 3: Re-deploy

```bash
npx hardhat run scripts/deploy-base-sepolia.ts --network baseSepolia
```

Now it will use the official TRAC token! 🎯

---

## View on BaseScan

**Your Wallet:**
```
https://sepolia.basescan.org/address/0xFc46DA4cbAbDca9f903863De571E03A39D9079aD
```

**After deployment, check:**
- TRAC Token contract
- ReputationStaking contract
- Your transactions
- Token transfers
- Contract interactions

---

## Troubleshooting

### "Insufficient funds for gas"
```bash
# Get more ETH from faucet
open https://www.alchemy.com/faucets/base-sepolia
```

### "Private key not found" or "Invalid private key"
```bash
# Check .env file format
cat .env

# Should look like:
# DEPLOYER_PRIVATE_KEY=0x1234567890abcdef...

# Make sure:
# - Starts with 0x
# - 64 characters after 0x (no spaces)
# - No quotes around the key
```

### "Network baseSepolia doesn't exist"
This is already fixed! ✅ Your hardhat.config.ts is configured correctly.

### "Error: could not detect network"
```bash
# Check internet connection
# Check Alchemy RPC is working:
curl https://base-sepolia.g.alchemy.com/v2/D_nVfVX7_PT0ImmrOlAPn \
  -X POST \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","method":"eth_blockNumber","params":[],"id":1}'

# Should return: {"jsonrpc":"2.0","id":1,"result":"0x..."}
```

### Transaction fails in MetaMask
- ✅ Check you're on Base Sepolia network
- ✅ Check you have enough ETH
- ✅ Try increasing gas limit manually
- ✅ Check BaseScan for revert reason

---

## Project Structure

```
DKG Project/
├── contracts/
│   ├── src/
│   │   ├── ReputationStaking.sol    ← Main staking contract
│   │   ├── TestToken.sol             ← Test TRAC token
│   │   └── MockERC20.sol             ← Base ERC20 implementation
│   ├── scripts/
│   │   └── deploy-base-sepolia.ts    ← Deployment script ✨
│   ├── hardhat.config.ts             ← Network config (Base Sepolia) ✨
│   ├── .env.example                  ← Environment template
│   └── .env                          ← Your secrets (create this!)
├── frontend/
│   ├── .env.local                    ← Auto-generated by deployment ✨
│   └── src/
│       └── utils/
│           └── contracts-origintrail.ts  ← Frontend utilities
├── BASE_SEPOLIA_DEPLOYMENT.md        ← Full guide ✨
├── DEPLOY_BASE_SEPOLIA_NOW.md        ← Quick start ✨
└── BASE_SEPOLIA_READY.md             ← This file ✨
```

Files marked with ✨ are newly created/updated for Base Sepolia deployment.

---

## Quick Command Reference

```bash
# 1. Get to contracts directory
cd "/Users/apple/Desktop/DKG Project/contracts"

# 2. Check setup
ls -la .env                              # Should exist
npx hardhat console --network baseSepolia  # Should connect

# 3. Deploy
npx hardhat run scripts/deploy-base-sepolia.ts --network baseSepolia

# 4. Verify (optional)
npx hardhat verify --network baseSepolia <STAKING_ADDR> <TRAC_ADDR> 0x0000000000000000000000000000000000000000

# 5. Start frontend
cd ../frontend
npm run dev
```

---

## Next Steps After Successful Deployment

1. ✅ **Test all features:**
   - Staking (all tiers)
   - Reputation tracking
   - Governance voting
   - ZK proof generation
   - Sybil detection

2. ✅ **Get official TRAC token** (optional):
   - Join OriginTrail Discord
   - Get TRAC address for Base Sepolia
   - Re-deploy with official token

3. ✅ **Prepare for hackathon:**
   - Test demo flow
   - Prepare presentation
   - Document features
   - Record demo video

4. ✅ **Monitor contracts:**
   - Watch BaseScan for transactions
   - Check event logs
   - Monitor gas usage

---

## Support & Resources

**Base Sepolia:**
- Faucet: https://www.alchemy.com/faucets/base-sepolia
- Explorer: https://sepolia.basescan.org
- Docs: https://docs.base.org

**OriginTrail:**
- Discord: https://discord.gg/origintrail
- Docs: https://docs.origintrail.io
- Email: [email protected]

**Your Deployment:**
- Wallet: `0xFc46DA4cbAbDca9f903863De571E03A39D9079aD`
- RPC: `https://base-sepolia.g.alchemy.com/v2/D_nVfVX7_PT0ImmrOlAPn`
- Chain ID: 84532

---

## 🚀 Ready to Deploy?

**Run this command now:**

```bash
cd "/Users/apple/Desktop/DKG Project/contracts" && npx hardhat run scripts/deploy-base-sepolia.ts --network baseSepolia
```

**Before you run:**
- [ ] Got Base Sepolia ETH from faucet?
- [ ] Created `.env` with your private key?
- [ ] Set `DEPLOY_TEST_TOKEN=true` in `.env`?

**If all checked, GO! 🚀**

---

## Summary

✅ **Network:** Base Sepolia (84532) configured with your Alchemy RPC
✅ **Wallet:** `0xFc46DA4cbAbDca9f903863De571E03A39D9079aD`
✅ **Scripts:** Deployment script ready with test token option
✅ **Docs:** Comprehensive guides created
✅ **Frontend:** Auto-configuration setup

**You're ready to deploy! Good luck! 🎯**
