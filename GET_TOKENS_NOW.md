# 🎁 Get Testnet Tokens - Step by Step

## Your Wallet Address
```
0xFc46DA4cbAbDca9f903863De571E03A39D9079aD
```

## Current Status
- ✅ Connected to NeuroWeb Testnet
- ✅ Deployment script ready
- ❌ Need MNEURO for gas fees (you have 0.0000099, need ~1-5 MNEURO)

## 🚀 Get MNEURO Right Now

### Step 1: Join Discord (if not already)
1. Visit: https://discord.gg/origintrail
2. Accept server rules
3. Verify if required

### Step 2: Go to #faucet-bot Channel
1. Find `#faucet-bot` in the channel list (left sidebar)
2. Click to open it

### Step 3: Request MNEURO
Type exactly this in the chat:
```
!fundme_neuroweb
```

**Press Enter and wait ~1-2 minutes**

### Step 4: Check MetaMask
1. Open MetaMask
2. Make sure you're on **NeuroWeb Testnet** (Chain ID: 20430)
3. You should see MNEURO balance increase (you need at least 1-5 MNEURO)

### Step 5: Request TRAC (After MNEURO arrives)
Once you have MNEURO, request TRAC:
```
!fundme_trac_neuroweb
```

Wait ~1-2 minutes again.

### Step 6: Add TRAC Token to MetaMask
1. Open MetaMask
2. Scroll down
3. Click "Import tokens"
4. Enter:
   - **Token Address**: `0xFfFFFFff00000000000000000000000000000001`
   - **Symbol**: TRAC
   - **Decimals**: 18
5. Click "Add Custom Token"
6. You should see your TRAC balance!

## 🔄 Deploy Again

After you have MNEURO (at least 1-5 tokens), run:

```bash
cd "/Users/apple/Desktop/DKG Project/contracts"
npx hardhat run scripts/deploy-neuroweb-testnet.ts --network neurowebTestnet
```

## 📊 Expected Balances After Faucet

- **MNEURO**: ~10 tokens (for gas fees)
- **TRAC**: ~1000-10000 tokens (for staking)

## ⚠️ Important Notes

1. **MUST request MNEURO first!** - You can't receive TRAC without MNEURO
2. **Wait between requests** - Give it 1-2 minutes between commands
3. **Cooldown period** - You can request again after ~24 hours if needed
4. **Multiple requests** - You can request from faucet multiple times if you run out

## 🆘 Troubleshooting

### Faucet bot not responding?
- Wait a few minutes (rate limiting)
- Check you're in the right channel (#faucet-bot)
- Type `!help` to see available commands

### TRAC not showing in wallet?
- Make sure you added the token manually (Step 6 above)
- Token address: `0xFfFFFFff00000000000000000000000000000001`

### Still getting "insufficient funds"?
- Check your MNEURO balance in MetaMask
- You need at least 1-5 MNEURO for deployment
- Request more from faucet if needed

## 📝 Discord Commands Reference

```
!help                    - Show all available commands
!fundme_neuroweb         - Get MNEURO (run this FIRST!)
!fundme_trac_neuroweb    - Get TRAC (run after MNEURO arrives)
```

## ✅ Checklist

Before deploying, make sure you have:
- [ ] Joined OriginTrail Discord
- [ ] Found #faucet-bot channel
- [ ] Requested MNEURO with `!fundme_neuroweb`
- [ ] Waited for MNEURO to arrive
- [ ] Have at least 1-5 MNEURO in wallet
- [ ] Requested TRAC with `!fundme_trac_neuroweb`
- [ ] Added TRAC token to MetaMask
- [ ] Can see both MNEURO and TRAC balances

## 🎯 Once You Have Tokens

Your deployment command is ready:
```bash
cd "/Users/apple/Desktop/DKG Project/contracts"
npx hardhat run scripts/deploy-neuroweb-testnet.ts --network neurowebTestnet
```

The deployment should succeed once you have enough MNEURO! 🚀

---

**Need help?** Ask in Discord #v8-discussion channel
