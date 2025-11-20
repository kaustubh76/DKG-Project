# NeuroWeb Testnet Addresses for DKG Testing

## Your Deployed Contracts

### Smart Contracts
- **ReputationStaking Contract**: `0x5A074CE9d7eFd787065467c0937010214B69978D`
  - [View on Subscan](https://neuroweb-testnet.subscan.io/account/0x5A074CE9d7eFd787065467c0937010214B69978D)

- **TRAC Token (Official XC20)**: `0xFfFFFFff00000000000000000000000000000001`
  - [View on Subscan](https://neuroweb-testnet.subscan.io/account/0xFfFFFFff00000000000000000000000000000001)

### Your Wallet
- **Deployer Address**: `0xFc46DA4cbAbDca9f903863De571E03A39D9079aD`
  - [View on Subscan](https://neuroweb-testnet.subscan.io/account/0xFc46DA4cbAbDca9f903863De571E03A39D9079aD)

## Network Information

- **Network**: NeuroWeb Testnet
- **Chain ID**: 20430
- **RPC URL**: https://lofar-testnet.origin-trail.network
- **Currency**: MNEURO (testnet tokens)
- **Explorer**: https://neuroweb-testnet.subscan.io/
- **DKG Explorer**: https://dkg.origintrail.io/

## Get Test Tokens

You need MNEURO and TRAC tokens to test on the network.

### Discord Faucet (Recommended)
1. Join Discord: https://discord.gg/origintrail
2. Go to **#faucet-bot** channel
3. Run these commands:
   ```
   !fundme_neuroweb
   ```
   Wait for MNEURO to arrive (check your wallet), then:
   ```
   !fundme_trac_neuroweb
   ```

### Check Your Balance
```bash
# Check MNEURO balance
curl https://lofar-testnet.origin-trail.network \
  -X POST \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","method":"eth_getBalance","params":["0xFc46DA4cbAbDca9f903863De571E03A39D9079aD","latest"],"id":1}'
```

## Testing on DKG Explorer

The DKG Explorer (https://dkg.origintrail.io/) displays **Knowledge Assets**, not smart contracts.

### Create a Test Knowledge Asset

1. **Get test tokens** (see above)

2. **Configure your DKG credentials**:
   - You need a DKG public/private key pair
   - Update `.env` file with your credentials

3. **Run the test script**:
   ```bash
   cd backend/api
   npx ts-node scripts/create-test-knowledge-asset.ts
   ```

4. **View on Explorer**:
   - Copy the UAL (Universal Asset Locator) from the output
   - Go to https://dkg.origintrail.io/
   - Paste the UAL in the search bar
   - Explore your Knowledge Asset!

### Example Knowledge Asset Structure

The script creates a reputation Knowledge Asset with:
- User identity (DID)
- Reputation score
- Staking tier
- GitHub contributions
- DKG activity metrics

## Add NeuroWeb Testnet to MetaMask

To interact with your contracts in MetaMask:

1. Open MetaMask
2. Click network dropdown
3. Click "Add Network"
4. Enter these details:

```
Network Name: NeuroWeb Testnet
RPC URL: https://lofar-testnet.origin-trail.network
Chain ID: 20430
Currency Symbol: MNEURO
Block Explorer: https://neuroweb-testnet.subscan.io/
```

## Add TRAC Token to MetaMask

After adding the network:

1. Click "Import tokens"
2. Enter:
   - Token Address: `0xFfFFFFff00000000000000000000000000000001`
   - Token Symbol: `TRAC`
   - Decimals: `18`

## Redeploy Contracts (if needed)

If you need to redeploy with more gas:

```bash
cd contracts
npx hardhat run scripts/deploy-neuroweb-testnet.ts --network neurowebTestnet
```

Current issue: Low MNEURO balance (0.0000099 MNEURO)
- Need at least ~0.1 MNEURO for deployment

## Integration with Your App

Update your frontend `.env`:

```env
VITE_TRAC_TOKEN_ADDRESS=0xFfFFFFff00000000000000000000000000000001
VITE_STAKING_CONTRACT_ADDRESS=0x5A074CE9d7eFd787065467c0937010214B69978D
VITE_NETWORK_NAME=neuroweb-testnet
VITE_CHAIN_ID=20430
VITE_RPC_URL=https://lofar-testnet.origin-trail.network
VITE_EXPLORER_URL=https://neuroweb-testnet.subscan.io/
```

## Important Notes

- These are TESTNET tokens - they have NO real value
- Testnet can be reset at any time
- MNEURO is required for gas fees
- TRAC is required for staking and DKG operations
- Must get MNEURO first (for gas), then TRAC

## Resources

- [OriginTrail Docs](https://docs.origintrail.io/)
- [DKG SDK Docs](https://docs.origintrail.io/dkg-v6-previous-version/dkg-sdk)
- [Discord Support](https://discord.gg/origintrail)
- [GitHub](https://github.com/OriginTrail)

## Quick Test Checklist

- [ ] Join Discord and get faucet access
- [ ] Request MNEURO tokens (`!fundme_neuroweb`)
- [ ] Request TRAC tokens (`!fundme_trac_neuroweb`)
- [ ] Add NeuroWeb Testnet to MetaMask
- [ ] Add TRAC token to MetaMask
- [ ] Verify tokens arrived in wallet
- [ ] Run Knowledge Asset creation script
- [ ] View on DKG Explorer
- [ ] Test staking in your app

---

**Last Updated**: 2025-11-13
**Network**: NeuroWeb Testnet (otp:20430)
**Status**: Ready for testing (after getting faucet tokens)
