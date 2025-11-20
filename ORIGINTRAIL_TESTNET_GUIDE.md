# OriginTrail DKG Testnet Integration Guide

## Official OriginTrail Testnets

Based on the official OriginTrail documentation at https://docs.origintrail.io

### Supported DKG Testnets

OriginTrail DKG supports **3 testnet environments**:

1. **NeuroWeb Testnet** (Recommended)
2. **Base Sepolia**
3. **Gnosis Chiado**

## Network Configurations

### NeuroWeb Testnet (Recommended)

```
Network Name: NeuroWeb Testnet
Chain ID: 20430
RPC URL: https://lofar-testnet.origin-trail.network
Currency Symbol: MNEURO
Block Explorer: https://neuroweb-testnet.subscan.io/
```

**TRAC Token Address:** `0xFfFFFFff00000000000000000000000000000001` (XC20 format)

### Base Sepolia

```
Network Name: Base Sepolia
Chain ID: 84532
RPC URL: https://sepolia.base.org
Currency Symbol: ETH
Block Explorer: https://sepolia.basescan.org
```

**TRAC Token Address:** TBD (check OriginTrail docs or Discord)

### Gnosis Chiado

```
Network Name: Gnosis Chiado
Chain ID: 10200
RPC URL: https://rpc.chiadochain.net
Currency Symbol: xDAI
Block Explorer: https://blockscout.chiadochain.net
```

**TRAC Token Address:** TBD (check OriginTrail docs or Discord)

## Getting Test Tokens - Faucet

### Access the Faucet

**Location:** OriginTrail Discord Server → `#faucet-bot` channel

**Discord Invite:** Join at https://discord.gg/origintrail

### Available Faucet Commands

Run `!help` in the #faucet-bot channel to see all commands.

### NeuroWeb Testnet Faucet

**⚠️ IMPORTANT ORDER:**

1. **First**, get NEURO tokens (required to initialize wallet):
   ```
   !fundme_neuroweb
   ```

2. **Then**, get test TRAC tokens:
   ```
   !fundme_trac_neuroweb
   ```

**Why this order?**
You MUST initialize your wallet with NEURO first. Without NEURO, you cannot receive TRAC on NeuroWeb.

### Base Sepolia Faucet

1. **Get test ETH** (for gas):
   - Visit https://www.alchemy.com/faucets/base-sepolia
   - Or https://docs.base.org/docs/tools/network-faucets

2. **Get test TRAC**:
   ```
   !fundme_trac_base_sepolia
   ```

### Gnosis Chiado Faucet

1. **Get test xDAI**:
   ```
   !fundme_xdai_chiado
   ```

2. **Get test TRAC**:
   ```
   !fundme_trac_chiado
   ```

## Step-by-Step Setup

### Option 1: NeuroWeb Testnet (Recommended for DKG)

#### 1. Add Network to MetaMask

Click "Add Network" in MetaMask and enter:

```
Network Name: NeuroWeb Testnet
New RPC URL: https://lofar-testnet.origin-trail.network
Chain ID: 20430
Currency Symbol: MNEURO
Block Explorer: https://neuroweb-testnet.subscan.io/
```

Or use this MetaMask deep link:
```
metamask://add-network?chainId=0x4FDE&chainName=NeuroWeb%20Testnet&rpcUrl=https://lofar-testnet.origin-trail.network&nativeCurrency.name=MNEURO&nativeCurrency.symbol=MNEURO&nativeCurrency.decimals=18&blockExplorerUrl=https://neuroweb-testnet.subscan.io/
```

#### 2. Join OriginTrail Discord

1. Visit https://discord.gg/origintrail
2. Navigate to `#faucet-bot` channel

#### 3. Get NEURO Tokens First

In the #faucet-bot channel, type:
```
!fundme_neuroweb
```

Wait for confirmation and check your wallet. You should receive NEURO tokens.

#### 4. Get TRAC Tokens

After you have NEURO, request TRAC:
```
!fundme_trac_neuroweb
```

#### 5. Verify Tokens

Check your MetaMask wallet:
- MNEURO balance should show (native token)
- Add TRAC token to see balance:
  - Click "Import tokens"
  - Token Address: `0xFfFFFFff00000000000000000000000000000001`
  - Symbol: TRAC
  - Decimals: 18

#### 6. Deploy Your Staking Contract

```bash
cd contracts
npx hardhat run scripts/deploy-neuroweb-testnet.ts --network neurowebTestnet
```

#### 7. Test Staking

- Connect wallet to your DApp
- Approve TRAC
- Stake tokens
- Verify on NeuroWeb Testnet explorer

### Option 2: Base Sepolia

#### 1. Add Network to MetaMask

Base Sepolia should be available in MetaMask by default. If not:

```
Network Name: Base Sepolia
RPC URL: https://sepolia.base.org
Chain ID: 84532
Currency Symbol: ETH
Block Explorer: https://sepolia.basescan.org
```

#### 2. Get Test ETH

Visit Base Sepolia faucet:
- https://www.alchemy.com/faucets/base-sepolia
- https://docs.base.org/docs/tools/network-faucets

#### 3. Get Test TRAC from Discord

In OriginTrail Discord #faucet-bot:
```
!fundme_trac_base_sepolia
```

#### 4. Deploy and Test

```bash
npx hardhat run scripts/deploy-base-sepolia.ts --network baseSepolia
```

### Option 3: Gnosis Chiado

#### 1. Add Network to MetaMask

```
Network Name: Gnosis Chiado
RPC URL: https://rpc.chiadochain.net
Chain ID: 10200
Currency Symbol: xDAI
Block Explorer: https://blockscout.chiadochain.net
```

#### 2. Get Test Tokens from Discord

In #faucet-bot:
```
!fundme_xdai_chiado
!fundme_trac_chiado
```

#### 3. Deploy and Test

```bash
npx hardhat run scripts/deploy-gnosis-chiado.ts --network gnosisChiado
```

## Environment Configuration

### Frontend .env

```env
# Choose one testnet (NeuroWeb recommended)

# NeuroWeb Testnet
VITE_NETWORK_NAME=neuroweb-testnet
VITE_CHAIN_ID=20430
VITE_RPC_URL=https://lofar-testnet.origin-trail.network
VITE_TRAC_TOKEN_ADDRESS=0xFfFFFFff00000000000000000000000000000001
VITE_STAKING_CONTRACT_ADDRESS=<your-deployed-contract>

# Base Sepolia
# VITE_NETWORK_NAME=base-sepolia
# VITE_CHAIN_ID=84532
# VITE_RPC_URL=https://sepolia.base.org
# VITE_TRAC_TOKEN_ADDRESS=<check-discord-or-docs>
# VITE_STAKING_CONTRACT_ADDRESS=<your-deployed-contract>

# Gnosis Chiado
# VITE_NETWORK_NAME=gnosis-chiado
# VITE_CHAIN_ID=10200
# VITE_RPC_URL=https://rpc.chiadochain.net
# VITE_TRAC_TOKEN_ADDRESS=<check-discord-or-docs>
# VITE_STAKING_CONTRACT_ADDRESS=<your-deployed-contract>

# API
VITE_API_BASE_URL=http://localhost:8000/api/v1
VITE_WS_URL=http://localhost:8000
```

### Hardhat Configuration

Add to `hardhat.config.ts`:

```typescript
import { HardhatUserConfig } from 'hardhat/config';
import '@nomicfoundation/hardhat-toolbox';
import * as dotenv from 'dotenv';

dotenv.config();

const config: HardhatUserConfig = {
  solidity: '0.8.20',
  networks: {
    neurowebTestnet: {
      url: 'https://lofar-testnet.origin-trail.network',
      chainId: 20430,
      accounts: process.env.PRIVATE_KEY ? [process.env.PRIVATE_KEY] : [],
    },
    baseSepolia: {
      url: 'https://sepolia.base.org',
      chainId: 84532,
      accounts: process.env.PRIVATE_KEY ? [process.env.PRIVATE_KEY] : [],
    },
    gnosisChiado: {
      url: 'https://rpc.chiadochain.net',
      chainId: 10200,
      accounts: process.env.PRIVATE_KEY ? [process.env.PRIVATE_KEY] : [],
    },
  },
};

export default config;
```

## Deployment Scripts

### NeuroWeb Testnet Deployment

```typescript
// contracts/scripts/deploy-neuroweb-testnet.ts
import { ethers } from 'hardhat';

async function main() {
  console.log('Deploying to NeuroWeb Testnet...\n');

  const [deployer] = await ethers.getSigners();
  console.log('Deploying with account:', deployer.address);

  // NeuroWeb Testnet TRAC token (XC20 format)
  const TRAC_ADDRESS = '0xFfFFFFff00000000000000000000000000000001';
  const NEURO_ADDRESS = ethers.constants.AddressZero; // Using native MNEURO

  console.log('Using TRAC token:', TRAC_ADDRESS);

  const ReputationStaking = await ethers.getContractFactory('ReputationStaking');
  const staking = await ReputationStaking.deploy(TRAC_ADDRESS, NEURO_ADDRESS);

  await staking.deployed();

  console.log('\n✅ ReputationStaking deployed to:', staking.address);
  console.log('\n📝 Add to frontend/.env:');
  console.log(`VITE_STAKING_CONTRACT_ADDRESS=${staking.address}`);
  console.log(`VITE_TRAC_TOKEN_ADDRESS=${TRAC_ADDRESS}`);
  console.log(`VITE_NETWORK_NAME=neuroweb-testnet`);
  console.log(`VITE_CHAIN_ID=20430`);

  console.log('\n🔍 Verify on explorer:');
  console.log(`https://neuroweb-testnet.subscan.io/account/${staking.address}`);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
```

## User Flow with Testnet

### 1. User Preparation

```
1. Install MetaMask
2. Add NeuroWeb Testnet to MetaMask
3. Join OriginTrail Discord
4. Request test tokens from faucet bot
   - First: !fundme_neuroweb
   - Then: !fundme_trac_neuroweb
5. Add TRAC token to MetaMask
```

### 2. In Your DApp

```
1. Connect MetaMask
2. Switch to NeuroWeb Testnet
3. Check TRAC balance (from faucet)
4. Approve TRAC for staking
5. Stake tokens
6. View staking position
```

### 3. Faucet Cooldown

- Users can request tokens periodically
- Check Discord for cooldown times
- Alternative: Use multiple test addresses

## Frontend Integration

### Network Detection

```typescript
// utils/network.ts
export const SUPPORTED_TESTNETS = {
  neurowebTestnet: {
    chainId: 20430,
    name: 'NeuroWeb Testnet',
    rpcUrl: 'https://lofar-testnet.origin-trail.network',
    tracAddress: '0xFfFFFFff00000000000000000000000000000001',
    explorer: 'https://neuroweb-testnet.subscan.io/',
  },
  baseSepolia: {
    chainId: 84532,
    name: 'Base Sepolia',
    rpcUrl: 'https://sepolia.base.org',
    tracAddress: '0x...', // Check Discord/docs
    explorer: 'https://sepolia.basescan.org',
  },
  gnosisChiado: {
    chainId: 10200,
    name: 'Gnosis Chiado',
    rpcUrl: 'https://rpc.chiadochain.net',
    tracAddress: '0x...', // Check Discord/docs
    explorer: 'https://blockscout.chiadochain.net',
  },
};

export async function getCurrentNetwork() {
  const chainId = await window.ethereum.request({ method: 'eth_chainId' });
  return parseInt(chainId, 16);
}

export function getNetworkConfig(chainId: number) {
  return Object.values(SUPPORTED_TESTNETS).find(n => n.chainId === chainId);
}
```

### Faucet Instructions in UI

```typescript
// components/FaucetInstructions.tsx
export function FaucetInstructions() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Need Test TRAC?</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div>
            <h4 className="font-semibold mb-2">Step 1: Join Discord</h4>
            <Button
              onClick={() => window.open('https://discord.gg/origintrail', '_blank')}
            >
              Join OriginTrail Discord
            </Button>
          </div>

          <div>
            <h4 className="font-semibold mb-2">Step 2: Go to #faucet-bot</h4>
            <p className="text-sm text-gray-600">
              Find the #faucet-bot channel in Discord
            </p>
          </div>

          <div>
            <h4 className="font-semibold mb-2">Step 3: Request Tokens</h4>
            <div className="bg-gray-100 p-3 rounded font-mono text-sm">
              <div>1. !fundme_neuroweb</div>
              <div className="text-gray-500">(wait for NEURO)</div>
              <div className="mt-2">2. !fundme_trac_neuroweb</div>
            </div>
          </div>

          <div className="bg-yellow-50 p-3 rounded">
            <p className="text-sm text-yellow-800">
              <strong>Important:</strong> You must get NEURO tokens first before
              requesting TRAC on NeuroWeb!
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
```

## Troubleshooting

### "Cannot receive TRAC" on NeuroWeb

**Solution:** You must request NEURO first to initialize your wallet.
```
!fundme_neuroweb
```
Wait for NEURO to arrive, then request TRAC.

### TRAC not showing in wallet

**Solution:** Add the TRAC token manually:
- Token Address: `0xFfFFFFff00000000000000000000000000000001`
- Symbol: TRAC
- Decimals: 18

### Faucet bot not responding

**Solution:**
- Check you're in the correct channel (#faucet-bot)
- Wait a few minutes for rate limits
- Ask for help in #v8-discussion channel
- Check if there's a cooldown period

### Wrong network

**Solution:**
```typescript
await window.ethereum.request({
  method: 'wallet_switchEthereumChain',
  params: [{ chainId: '0x4FDE' }], // 20430 in hex
});
```

### Transaction failing

**Causes:**
1. Insufficient MNEURO for gas
2. Insufficient TRAC balance
3. Not approved TRAC spending

**Check:**
```typescript
// Check NEURO balance
const neuroBalance = await provider.getBalance(address);

// Check TRAC balance
const tracBalance = await tracContract.balanceOf(address);

// Check approval
const allowance = await tracContract.allowance(address, stakingAddress);
```

## Testing Checklist

- [ ] Added NeuroWeb Testnet to MetaMask
- [ ] Joined OriginTrail Discord
- [ ] Requested NEURO from faucet (`!fundme_neuroweb`)
- [ ] Requested TRAC from faucet (`!fundme_trac_neuroweb`)
- [ ] Added TRAC token to MetaMask
- [ ] Deployed staking contract to testnet
- [ ] Updated frontend/.env with contract address
- [ ] Connected wallet to DApp
- [ ] Switched to NeuroWeb Testnet
- [ ] Verified TRAC balance shows
- [ ] Approved TRAC for staking
- [ ] Staked tokens successfully
- [ ] Verified stake on explorer
- [ ] Tested unstake flow

## Important Notes

### Testnet vs Mainnet

**Testnets:**
- ✅ Free tokens from faucet
- ✅ Safe testing environment
- ✅ No real money at risk
- ❌ Tokens have no value
- ❌ May be reset/wiped

**Mainnet:**
- ✅ Real TRAC tokens
- ✅ Permanent blockchain
- ✅ Production ready
- ❌ Costs real money
- ❌ Higher gas fees

### Recommended Flow

1. **Develop on NeuroWeb Testnet** (free, fast)
2. **Test thoroughly** (all features)
3. **Get security audit** (before mainnet)
4. **Deploy to NeuroWeb Mainnet** (lower fees than Ethereum)
5. **Deploy to other mainnets** (Base, Gnosis) as needed

## Resources

- **OriginTrail Docs**: https://docs.origintrail.io
- **Network Details**: https://docs.origintrail.io/useful-resources/networks
- **Faucet Guide**: https://docs.origintrail.io/useful-resources/test-token-faucet
- **Discord**: https://discord.gg/origintrail
- **NeuroWeb Explorer**: https://neuroweb-testnet.subscan.io/
- **Base Sepolia Explorer**: https://sepolia.basescan.org
- **Gnosis Chiado Explorer**: https://blockscout.chiadochain.net

## Support

**Discord Channels:**
- `#faucet-bot` - Get test tokens
- `#v8-discussion` - Technical questions
- `#developer-chat` - Dev support
- `#general` - Community help

**GitHub:**
- OriginTrail: https://github.com/OriginTrail
- DKG Client: https://github.com/OriginTrail/ot-node

---

**You're now ready to build and test your DKG Reputation System on OriginTrail testnets!** 🚀
