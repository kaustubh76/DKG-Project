# 🚀 Deploy to Base Sepolia - READY NOW!

**Official TRAC Token Found!** ✅
Address: `0x9b17032749aa066a2DeA40b746AA6aa09CdE67d9`

---

## ⚡ Quick Deploy (3 Steps - 5 Minutes)

### Step 1: Get Base Sepolia ETH (2 minutes)

Visit: **https://www.alchemy.com/faucets/base-sepolia**

Enter your wallet: `0xFc46DA4cbAbDca9f903863De571E03A39D9079aD`

Get: **0.1 ETH** (instant, free)

### Step 2: Setup Private Key (1 minute)

```bash
cd "/Users/apple/Desktop/DKG Project/contracts"

# Create .env file with your MetaMask private key
echo "DEPLOYER_PRIVATE_KEY=your_private_key_here" > .env
```

**Get your private key from MetaMask:**
- Open MetaMask → Three dots (⋮) → Account Details
- Show Private Key → Enter password → Copy
- Paste in command above (replace `your_private_key_here`)

### Step 3: Deploy! (30 seconds)

```bash
cd "/Users/apple/Desktop/DKG Project/contracts"
npx hardhat run scripts/deploy-base-sepolia.ts --network baseSepolia
```

**Done!** 🎉

---

## What You Get

✅ **ReputationStaking** contract deployed to Base Sepolia
✅ **Official TRAC Token** configured: `0x9b17032749aa066a2DeA40b746AA6aa09CdE67d9`
✅ **Frontend** auto-configured with contract addresses
✅ **Ready** to test staking, reputation, governance, ZK proofs

---

## Expected Output

```
🚀 Deploying to Base Sepolia Testnet...

📋 Deploying with account: 0xFc46DA4cbAbDca9f903863De571E03A39D9079aD
💰 Account balance: 0.1 ETH

📌 Using Official TRAC Token: 0x9b17032749aa066a2DeA40b746AA6aa09CdE67d9
   Source: OriginTrail DKG EVM Module (Base Sepolia Testnet)
   Get TRAC: https://discord.gg/origintrail (#faucet-bot)

📌 Token Configuration:
   TRAC Token: 0x9b17032749aa066a2DeA40b746AA6aa09CdE67d9
   ETH (native): 0x0000000000000000000000000000000000000000
   Explorer: https://sepolia.basescan.org/token/0x9b17032749aa066a2DeA40b746AA6aa09CdE67d9

📦 Deploying ReputationStaking contract...
✅ ReputationStaking deployed to: 0x...

📝 Deployment Summary:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Network:              Base Sepolia (Chain ID: 84532)
TRAC Token:           0x9b17032749aa066a2DeA40b746AA6aa09CdE67d9
ReputationStaking:    0x...
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

💾 Saving deployment addresses...
✅ Saved to frontend/.env.local

🎉 Deployment Complete!
```

---

## After Deployment

### Get TRAC Tokens

1. **Join OriginTrail Discord:** https://discord.gg/origintrail
2. **Go to #faucet-bot channel**
3. **Request TRAC tokens** for your wallet: `0xFc46DA4cbAbDca9f903863De571E03A39D9079aD`

### Add TRAC to MetaMask

1. Open MetaMask on Base Sepolia network
2. Click "Import Tokens"
3. Enter:
   - **Token Address:** `0x9b17032749aa066a2DeA40b746AA6aa09CdE67d9`
   - **Symbol:** TRAC
   - **Decimals:** 18
4. Import and see your TRAC balance!

### Start Frontend

```bash
cd "/Users/apple/Desktop/DKG Project/frontend"
npm run dev
```

Open: **http://localhost:5173**

### Test Staking

1. Connect Wallet (make sure on Base Sepolia - Chain ID 84532)
2. Go to Staking page
3. Approve TRAC spending
4. Stake tokens:
   - 🥉 **Bronze:** 100 TRAC
   - 🥈 **Silver:** 1,000 TRAC
   - 🥇 **Gold:** 10,000 TRAC
   - 💎 **Platinum:** 100,000 TRAC

---

## Network Info (Add to MetaMask)

```
Network Name: Base Sepolia
RPC URL: https://base-sepolia.g.alchemy.com/v2/D_nVfVX7_PT0ImmrOlAPn
Chain ID: 84532
Currency Symbol: ETH
Block Explorer: https://sepolia.basescan.org
```

---

## Official TRAC Token Info

**Contract Address:** `0x9b17032749aa066a2DeA40b746AA6aa09CdE67d9`

**View on BaseScan:**
https://sepolia.basescan.org/token/0x9b17032749aa066a2DeA40b746AA6aa09CdE67d9

**Source:**
OriginTrail DKG EVM Module
https://github.com/OriginTrail/dkg-evm-module/blob/main/deployments/base_sepolia_test_contracts.json

**Other Deployed Contracts (Base Sepolia):**
- Hub: `0xf21CE8f8b01548D97DCFb36869f1ccB0814a4e05`
- Staking: `0x42b5938C40649CcDdB531349eE9fd1A951193BE5`
- Profile: `0xB46A7bF33fD34a710Cf497196bEb7c17a0af56Fc`

---

## Troubleshooting

**"Insufficient funds"**
→ Get Base Sepolia ETH: https://www.alchemy.com/faucets/base-sepolia

**"Private key not found"**
→ Check `.env` file has: `DEPLOYER_PRIVATE_KEY=0x...`

**"Cannot connect to network"**
→ Check internet connection, RPC is already configured ✅

**Need more help?**
→ Check [BASE_SEPOLIA_DEPLOYMENT.md](BASE_SEPOLIA_DEPLOYMENT.md) for full guide

---

## One-Line Deploy (Copy-Paste)

```bash
cd "/Users/apple/Desktop/DKG Project/contracts" && npx hardhat run scripts/deploy-base-sepolia.ts --network baseSepolia
```

**Requirements:**
- ✅ Have Base Sepolia ETH
- ✅ Created `.env` with private key

---

## Summary

🎯 **Official TRAC Token:** `0x9b17032749aa066a2DeA40b746AA6aa09CdE67d9`
🌐 **Network:** Base Sepolia (84532)
💰 **Your Wallet:** `0xFc46DA4cbAbDca9f903863De571E03A39D9079aD`
🔗 **RPC:** Your Alchemy endpoint (configured)
📝 **Faucet:** https://www.alchemy.com/faucets/base-sepolia
💬 **TRAC Faucet:** Discord #faucet-bot

**Ready to deploy!** 🚀
