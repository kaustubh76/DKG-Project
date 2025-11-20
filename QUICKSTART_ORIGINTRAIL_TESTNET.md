# ⚡ Quick Start: OriginTrail Testnet Integration

## 🎯 Goal
Get your DKG Reputation System running on OriginTrail's NeuroWeb Testnet with real testnet TRAC tokens from their faucet.

## 📋 Prerequisites
- MetaMask installed
- Discord account
- 15 minutes

## 🚀 5-Step Setup

### Step 1: Add NeuroWeb Testnet to MetaMask (2 min)

**Option A: Automatic (Recommended)**
1. Visit https://chainlist.org
2. Search for "NeuroWeb Testnet"
3. Click "Add to MetaMask"

**Option B: Manual**
1. Open MetaMask
2. Click network dropdown → "Add Network" → "Add network manually"
3. Enter:
   ```
   Network Name: NeuroWeb Testnet
   RPC URL: https://lofar-testnet.origin-trail.network
   Chain ID: 20430
   Currency Symbol: MNEURO
   Block Explorer: https://neuroweb-testnet.subscan.io/
   ```
4. Save

### Step 2: Get Test Tokens from Faucet (5 min)

1. **Join OriginTrail Discord**
   - Visit: https://discord.gg/origintrail
   - Accept rules and verify

2. **Navigate to #faucet-bot channel**
   - Find it in the channel list

3. **Request MNEURO (MUST BE FIRST!)**
   Type in chat:
   ```
   !fundme_neuroweb
   ```
   Wait ~1 minute for MNEURO to arrive

4. **Request TRAC tokens**
   After MNEURO arrives, type:
   ```
   !fundme_trac_neuroweb
   ```
   Wait ~1 minute for TRAC to arrive

5. **Verify in MetaMask**
   - MNEURO should show as network balance
   - TRAC won't show yet (need to add token)

### Step 3: Add TRAC Token to MetaMask (1 min)

1. In MetaMask, scroll down and click "Import tokens"
2. Enter:
   ```
   Token Address: 0xFfFFFFff00000000000000000000000000000001
   Symbol: TRAC
   Decimals: 18
   ```
3. Click "Add Custom Token"
4. You should now see your TRAC balance!

### Step 4: Deploy Staking Contract (3 min)

1. **Configure Hardhat**

   Create `.env` in contracts folder:
   ```env
   PRIVATE_KEY=your_metamask_private_key_here
   ```

   Copy `hardhat.config.example.ts` to `hardhat.config.ts` (if not done)

2. **Deploy**
   ```bash
   cd contracts
   npm install
   npx hardhat compile
   npx hardhat run scripts/deploy-neuroweb-testnet.ts --network neurowebTestnet
   ```

3. **Save the output!**
   Copy the staking contract address from the output

### Step 5: Configure Frontend (2 min)

1. **Update frontend/.env**
   ```env
   # NeuroWeb Testnet
   VITE_NETWORK_NAME=neuroweb-testnet
   VITE_CHAIN_ID=20430
   VITE_RPC_URL=https://lofar-testnet.origin-trail.network
   VITE_TRAC_TOKEN_ADDRESS=0xFfFFFFff00000000000000000000000000000001
   VITE_STAKING_CONTRACT_ADDRESS=<paste-your-deployed-address>

   # API (keep existing)
   VITE_API_BASE_URL=http://localhost:8000/api/v1
   VITE_WS_URL=http://localhost:8000
   ```

2. **Use OriginTrail contracts utility**

   Update your frontend imports to use:
   ```typescript
   import { CONTRACT_ADDRESSES, NETWORKS } from '@/utils/contracts-origintrail'
   ```

3. **Start frontend**
   ```bash
   cd frontend
   npm run dev
   ```

## ✅ Test the Full Flow

1. **Open app**: http://localhost:5173

2. **Connect MetaMask**
   - Click "Connect Wallet"
   - Approve connection
   - Switch to NeuroWeb Testnet when prompted

3. **Check TRAC Balance**
   - Should show balance from faucet

4. **Approve TRAC**
   - Click "Approve TRAC" button
   - Confirm in MetaMask
   - Wait for confirmation

5. **Stake Tokens**
   - Enter amount (e.g., 100 TRAC)
   - Click "Stake TRAC"
   - Confirm in MetaMask
   - Wait for confirmation

6. **Verify**
   - See your staked amount
   - Check your tier (Bronze for 100 TRAC)
   - View on explorer:
     https://neuroweb-testnet.subscan.io/

## 🎓 Understanding the Testnet

### What You're Using

- **Network**: NeuroWeb Testnet (OriginTrail's L1 blockchain)
- **TRAC Token**: `0xFfFFFFff00000000000000000000000000000001` (XC20 standard)
- **Gas Token**: MNEURO (free from faucet)
- **Explorer**: https://neuroweb-testnet.subscan.io/

### Faucet Rules

- **Cooldown**: Can request tokens periodically (check Discord for exact time)
- **Limits**: Reasonable amounts for testing
- **Order**: Must get MNEURO before TRAC on NeuroWeb
- **Support**: Ask in #v8-discussion if issues

### Staking Tiers

| Tier | Min TRAC | Multiplier | Test Amount |
|------|----------|------------|-------------|
| Bronze | 100 | 1.1x | ✅ Testable with faucet |
| Silver | 1,000 | 1.25x | ✅ Request more from faucet |
| Gold | 10,000 | 1.5x | ⚠️ May need multiple requests |
| Platinum | 100,000 | 2.0x | ⚠️ Not realistic for testnet |

## 🔧 Troubleshooting

### "Cannot receive TRAC"
**Problem**: Wallet not initialized on NeuroWeb
**Solution**: Request MNEURO first with `!fundme_neuroweb`

### "Faucet bot not responding"
**Solutions**:
- Check you're in #faucet-bot channel
- Wait a few minutes (rate limiting)
- Try `!help` to see available commands
- Ask in #v8-discussion

### "Transaction failing"
**Check**:
1. Do you have MNEURO for gas?
2. Did you approve TRAC?
3. Is wallet connected to NeuroWeb Testnet?
4. Do you have enough TRAC balance?

### "TRAC not showing in wallet"
**Solution**: Add TRAC token manually (see Step 3)

### "Wrong network"
**Solution**: Switch to NeuroWeb Testnet in MetaMask

## 📚 Full Documentation

- **Complete Guide**: [ORIGINTRAIL_TESTNET_GUIDE.md](ORIGINTRAIL_TESTNET_GUIDE.md)
- **Deployment Details**: Check deployment output
- **OriginTrail Docs**: https://docs.origintrail.io
- **Network Info**: https://docs.origintrail.io/useful-resources/networks
- **Faucet Guide**: https://docs.origintrail.io/useful-resources/test-token-faucet

## 🎯 Next Steps

Once basic testing works:

### Test All Features
- [ ] Stake different amounts
- [ ] Test tier upgrades (100 → 1,000 TRAC)
- [ ] Test unstaking (wait 30 days or emergency unstake with 10% penalty)
- [ ] Test with multiple accounts

### Deploy to Other Testnets
- Base Sepolia (Ethereum L2)
- Gnosis Chiado (xDAI chain)

### Prepare for Mainnet
- Get security audit
- Test thoroughly on testnet
- Deploy to NeuroWeb Mainnet (lower fees than Ethereum)
- Buy real TRAC for mainnet

## 💡 Pro Tips

1. **Save Transaction Hashes**: Keep record of all testnet transactions
2. **Document Issues**: Note any problems for debugging
3. **Join Community**: Engage in OriginTrail Discord for support
4. **Test Edge Cases**: Try maximum amounts, minimum amounts, etc.
5. **Monitor Gas**: Track MNEURO consumption for mainnet estimates

## 🆘 Need Help?

### Discord Channels
- `#faucet-bot` - Get test tokens
- `#v8-discussion` - Technical questions
- `#developer-chat` - Development support
- `#general` - Community help

### Resources
- **Discord**: https://discord.gg/origintrail
- **Docs**: https://docs.origintrail.io
- **GitHub**: https://github.com/OriginTrail
- **Website**: https://origintrail.io

---

## 🎉 Summary

You now have:
✅ NeuroWeb Testnet configured in MetaMask
✅ Free TRAC and MNEURO tokens from faucet
✅ Staking contract deployed
✅ Frontend connected to testnet
✅ Ready to test full staking flow

**Total cost**: $0 (all free testnet tokens!)

**You're ready to build and test your DKG Reputation System!** 🚀
