# 🚀 Deployment Guide - Sepolia Testnet

## Prerequisites Checklist

- [x] Private key added to `.env`
- [ ] Sepolia ETH in deployer wallet
- [ ] RPC endpoint configured
- [ ] Etherscan API key (for verification)

---

## Step 1: Get Sepolia ETH

If you don't have Sepolia ETH yet:

### Faucets:
1. **Alchemy Sepolia Faucet**: https://sepoliafaucet.com/
2. **Infura Sepolia Faucet**: https://www.infura.io/faucet/sepolia
3. **Chainlink Faucet**: https://faucets.chain.link/sepolia

You'll need ~0.1 ETH for deployment and testing.

---

## Step 2: Configure Environment

Update your `.env` file:

```bash
# Network Configuration
TESTNET_RPC_URL=https://eth-sepolia.g.alchemy.com/v2/YOUR_ALCHEMY_KEY
TESTNET_CHAIN_ID=11155111

# Deployer
DEPLOYER_PRIVATE_KEY=your_private_key_here  # ✅ Already added

# Etherscan (for verification)
ETHERSCAN_API_KEY=your_etherscan_api_key

# Token Addresses (leave empty to deploy mocks)
TRAC_TOKEN_ADDRESS=
NEURO_TOKEN_ADDRESS=
```

---

## Step 3: Check Deployer Balance

```bash
cd contracts

# Check your balance
npx hardhat run --network sepolia scripts/check-balance.ts
```

Let me create this script:
