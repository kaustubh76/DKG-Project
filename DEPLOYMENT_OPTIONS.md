# 🚀 Deployment Options - Choose Your Path

Your DKG Reputation System can be deployed in two ways. Choose based on your needs!

---

## 🏠 Option 1: Local Development (Recommended for Development)

**Perfect for:**
- ✅ Development and testing
- ✅ Hackathon preparation
- ✅ Learning OriginTrail DKG
- ✅ Rapid iteration

**Benefits:**
- ⚡ Instant transactions (no waiting)
- 💰 Completely free (no testnet ETH needed)
- 🔧 Full control over environment
- 🌐 Works offline
- 🔄 Easy to reset and redeploy

**Setup Time:** 15 minutes (first time), 2 minutes after

**What you get:**
- Local Hardhat blockchain
- 5 OriginTrail DKG nodes running locally
- 1,000,000 TRAC tokens
- 10,000 ETH
- Full DApp functionality

**Quick Start:**
👉 **[LOCAL_QUICKSTART.md](LOCAL_QUICKSTART.md)** - 15-minute setup

**Full Guide:**
👉 **[LOCAL_DEVELOPMENT_SETUP.md](LOCAL_DEVELOPMENT_SETUP.md)** - Complete walkthrough

---

## 🌐 Option 2: Base Sepolia Testnet (Recommended for Demo/Production)

**Perfect for:**
- ✅ Hackathon demos
- ✅ Public testing
- ✅ Showcasing to others
- ✅ Production-like environment

**Benefits:**
- 🌍 Publicly accessible
- 🔗 Real blockchain explorer
- 🎯 Official OriginTrail TRAC token
- 📱 Works from any device
- 🤝 Easy to share with others

**Setup Time:** 5 minutes

**What you get:**
- Deployment to Base Sepolia testnet
- Official TRAC token: `0x9b17032749aa066a2DeA40b746AA6aa09CdE67d9`
- Free testnet ETH from faucet
- TRAC tokens from OriginTrail Discord
- Verifiable contracts on BaseScan

**Quick Start:**
👉 **[DEPLOY_NOW.md](DEPLOY_NOW.md)** - 3 steps, 5 minutes

**Full Guide:**
👉 **[BASE_SEPOLIA_DEPLOYMENT.md](BASE_SEPOLIA_DEPLOYMENT.md)** - Complete walkthrough

---

## 📊 Comparison

| Feature | Local Development | Base Sepolia Testnet |
|---------|------------------|---------------------|
| **Setup Time** | 15 min (first time) | 5 min |
| **Cost** | Free | Free (need faucet tokens) |
| **Speed** | Instant | ~2 seconds per tx |
| **Internet** | Not required | Required |
| **Public Access** | No | Yes |
| **TRAC Tokens** | Unlimited (local) | From Discord faucet |
| **Explorer** | Local only | BaseScan public |
| **DKG Nodes** | 5 local nodes | OriginTrail network |
| **Reset** | Easy | Need to redeploy |
| **Sharing** | Hard | Easy (share URL) |

---

## 🎯 Recommended Workflow

### For Development (Day-to-day)
1. Use **Local Development** for building and testing
2. Fast iteration with instant transactions
3. Unlimited TRAC tokens for testing all scenarios

### For Demo/Production
1. Deploy to **Base Sepolia** when ready to demo
2. Get TRAC from OriginTrail Discord
3. Share public URL with judges/users
4. Verify contracts on BaseScan

---

## 🚀 Quick Commands

### Local Development
```bash
# Terminal 1: Start Blazegraph
java -server -Xmx4g -jar ~/blazegraph.jar

# Terminal 2: Start Hardhat
cd "/Users/apple/Desktop/DKG Project/contracts"
npx hardhat node

# Terminal 3: Deploy
npx hardhat run scripts/deploy-local.ts --network localhost

# Terminal 4: Start Frontend
cd "/Users/apple/Desktop/DKG Project/frontend"
npm run dev
```

### Base Sepolia Testnet
```bash
# 1. Get Base Sepolia ETH
# Visit: https://www.alchemy.com/faucets/base-sepolia

# 2. Create .env
cd "/Users/apple/Desktop/DKG Project/contracts"
echo "DEPLOYER_PRIVATE_KEY=your_key" > .env

# 3. Deploy
npx hardhat run scripts/deploy-base-sepolia.ts --network baseSepolia

# 4. Start Frontend
cd ../frontend
npm run dev
```

---

## 📚 All Documentation

### Local Development
- **[LOCAL_QUICKSTART.md](LOCAL_QUICKSTART.md)** - Quick 15-minute setup
- **[LOCAL_DEVELOPMENT_SETUP.md](LOCAL_DEVELOPMENT_SETUP.md)** - Detailed guide
- **Script:** `contracts/scripts/deploy-local.ts`

### Base Sepolia Testnet
- **[DEPLOY_NOW.md](DEPLOY_NOW.md)** - Quick 5-minute deploy
- **[BASE_SEPOLIA_DEPLOYMENT.md](BASE_SEPOLIA_DEPLOYMENT.md)** - Full guide
- **[BASE_SEPOLIA_READY.md](BASE_SEPOLIA_READY.md)** - Checklist & overview
- **Script:** `contracts/scripts/deploy-base-sepolia.ts`

### User Guide
- **[USER_GUIDE.md](USER_GUIDE.md)** - Complete DApp user guide

---

## 💡 Pro Tips

### For Hackathons

**During Development (Local):**
```bash
# Use local for fast development
# Test all features thoroughly
# Iterate quickly with instant txs
```

**Before Demo (Deploy to Testnet):**
```bash
# Deploy to Base Sepolia
# Get TRAC from Discord
# Test the public deployment
# Prepare demo flow
```

**During Demo:**
- Use Base Sepolia deployment
- Show BaseScan transactions
- Highlight OriginTrail integration
- Share public URL with judges

### For Learning

**Start Local:**
1. Follow [LOCAL_QUICKSTART.md](LOCAL_QUICKSTART.md)
2. Experiment freely
3. Learn how DKG works
4. Test all features

**Then Testnet:**
1. Deploy to Base Sepolia
2. Use real OriginTrail network
3. See how production works

---

## 🔧 Your Project Structure

```
DKG Project/
├── contracts/
│   ├── scripts/
│   │   ├── deploy-local.ts           ← Local deployment
│   │   └── deploy-base-sepolia.ts    ← Testnet deployment
│   ├── src/
│   │   ├── ReputationStaking.sol     ← Main contract
│   │   └── MockERC20.sol             ← For local testing
│   └── hardhat.config.ts             ← Both configs
├── frontend/
│   └── .env.local                    ← Auto-generated
├── LOCAL_QUICKSTART.md               ← Start here (local)
├── LOCAL_DEVELOPMENT_SETUP.md        ← Full local guide
├── DEPLOY_NOW.md                     ← Start here (testnet)
├── BASE_SEPOLIA_DEPLOYMENT.md        ← Full testnet guide
└── DEPLOYMENT_OPTIONS.md             ← This file
```

---

## 🆘 Need Help?

### Local Development Issues
- Check [LOCAL_DEVELOPMENT_SETUP.md](LOCAL_DEVELOPMENT_SETUP.md) troubleshooting section
- Make sure all services are running (Blazegraph, MySQL, Hardhat, DKG nodes)
- Verify Node.js v20 is being used

### Testnet Issues
- Check [BASE_SEPOLIA_DEPLOYMENT.md](BASE_SEPOLIA_DEPLOYMENT.md) troubleshooting section
- Make sure you have Base Sepolia ETH
- Verify private key is correct in `.env`

### OriginTrail Help
- **Discord:** https://discord.gg/origintrail
- **Docs:** https://docs.origintrail.io
- **GitHub:** https://github.com/OriginTrail

---

## ✅ Ready to Start?

### Choose your path:

**🏠 Local Development?**
→ Go to **[LOCAL_QUICKSTART.md](LOCAL_QUICKSTART.md)**

**🌐 Base Sepolia Testnet?**
→ Go to **[DEPLOY_NOW.md](DEPLOY_NOW.md)**

**Both!** (Recommended)
1. Start with local for development
2. Deploy to testnet when ready to demo

---

## 🎯 Summary

| Your Goal | Choose | Guide |
|-----------|--------|-------|
| Development | Local | [LOCAL_QUICKSTART.md](LOCAL_QUICKSTART.md) |
| Testing | Local | [LOCAL_DEVELOPMENT_SETUP.md](LOCAL_DEVELOPMENT_SETUP.md) |
| Demo | Base Sepolia | [DEPLOY_NOW.md](DEPLOY_NOW.md) |
| Production | Base Sepolia | [BASE_SEPOLIA_DEPLOYMENT.md](BASE_SEPOLIA_DEPLOYMENT.md) |
| Learning | Both | Start local, then testnet |

---

**Your Wallet Address:** `0xFc46DA4cbAbDca9f903863De571E03A39D9079aD`

**Official TRAC Token (Base Sepolia):** `0x9b17032749aa066a2DeA40b746AA6aa09CdE67d9`

**Alchemy RPC (Base Sepolia):** `https://base-sepolia.g.alchemy.com/v2/D_nVfVX7_PT0ImmrOlAPn`

🚀 **Happy Building!**
