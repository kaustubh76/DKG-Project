# Deploy to Base Sepolia RIGHT NOW! ⚡

Your wallet: `0xFc46DA4cbAbDca9f903863De571E03A39D9079aD`

---

## 1️⃣ Get Base Sepolia ETH (2 minutes)

```
Go to: https://www.alchemy.com/faucets/base-sepolia
Enter: 0xFc46DA4cbAbDca9f903863De571E03A39D9079aD
Get: 0.1 ETH (instant)
```

---

## 2️⃣ Setup .env File (1 minute)

```bash
cd "/Users/apple/Desktop/DKG Project/contracts"

# Create .env file
cat > .env << 'EOF'
# Your wallet private key (get from MetaMask)
DEPLOYER_PRIVATE_KEY=your_private_key_here

# Deploy test TRAC token (remove this line if you have official TRAC address)
DEPLOY_TEST_TOKEN=true
EOF
```

**Get your private key:**
1. Open MetaMask
2. Click three dots → Account Details
3. Show Private Key → Enter password → Copy
4. Paste in `.env` file

---

## 3️⃣ Deploy! (30 seconds)

```bash
cd "/Users/apple/Desktop/DKG Project/contracts"
npx hardhat run scripts/deploy-base-sepolia.ts --network baseSepolia
```

**Expected output:**
```
🚀 Deploying to Base Sepolia Testnet...
📦 Deploying Test TRAC Token...
✅ Test TRAC Token deployed to: 0x...
✅ ReputationStaking deployed to: 0x...
🎉 Deployment Complete!
```

---

## 4️⃣ Start DApp (10 seconds)

```bash
cd "/Users/apple/Desktop/DKG Project/frontend"
npm run dev
```

Open: http://localhost:5173

---

## 5️⃣ Test Staking

1. Connect wallet (MetaMask)
2. Make sure you're on Base Sepolia (chain ID 84532)
3. Go to Staking page
4. Approve TRAC → Stake 100 tokens (Bronze tier)
5. Done! 🎉

---

## Full Command Sequence (Copy-Paste)

```bash
# 1. Navigate to contracts folder
cd "/Users/apple/Desktop/DKG Project/contracts"

# 2. Create .env (replace YOUR_PRIVATE_KEY)
echo 'DEPLOYER_PRIVATE_KEY=YOUR_PRIVATE_KEY_HERE' > .env
echo 'DEPLOY_TEST_TOKEN=true' >> .env

# 3. Deploy contracts
npx hardhat run scripts/deploy-base-sepolia.ts --network baseSepolia

# 4. Start frontend
cd ../frontend
npm run dev
```

---

## What You Get

✅ **Deployed Contracts:**
- Test TRAC Token (100,000 tokens in your wallet)
- ReputationStaking Contract
- All on Base Sepolia testnet

✅ **Ready to Use:**
- Staking: Stake TRAC tokens for reputation
- Governance: Vote on proposals
- Reputation: Track your DKG reputation score
- ZK Proofs: Privacy-preserving verification

✅ **Auto-Configured:**
- Frontend `.env.local` created automatically
- Network settings configured
- Contract addresses saved

---

## Troubleshooting

**Error: "Insufficient funds"**
→ Get ETH from faucet: https://www.alchemy.com/faucets/base-sepolia

**Error: "Private key not found"**
→ Make sure `.env` has `DEPLOYER_PRIVATE_KEY=0x...`

**Error: "Network not found"**
→ Already fixed! Your hardhat.config.ts is configured ✅

---

## After Deployment

**View on BaseScan:**
```
https://sepolia.basescan.org/address/0xFc46DA4cbAbDca9f903863De571E03A39D9079aD
```

**Add to MetaMask:**
```
Network: Base Sepolia
Chain ID: 84532
RPC: https://base-sepolia.g.alchemy.com/v2/D_nVfVX7_PT0ImmrOlAPn
```

**Add TRAC Token to MetaMask:**
1. Copy TRAC token address from deployment output
2. MetaMask → Import Tokens
3. Paste address
4. Should see 100,000 TRAC!

---

## Ready? Run This:

```bash
cd "/Users/apple/Desktop/DKG Project/contracts"
npx hardhat run scripts/deploy-base-sepolia.ts --network baseSepolia
```

🚀 **LET'S GO!**

---

## Get Official TRAC Token (Optional - For Production)

If you want to use the official OriginTrail TRAC token instead of test token:

1. Join Discord: https://discord.gg/origintrail
2. Go to #faucet-bot channel
3. Try: `!fundme_trac_base_sepolia`
4. Or ask in #developers for Base Sepolia TRAC address
5. Update `.env`:
   ```
   BASE_SEPOLIA_TRAC_ADDRESS=0x... (from Discord)
   # Remove DEPLOY_TEST_TOKEN=true line
   ```
6. Re-deploy

For hackathon demo, test token works perfectly! 🎯
