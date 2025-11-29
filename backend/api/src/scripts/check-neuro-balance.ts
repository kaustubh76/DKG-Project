/**
 * Check NEURO balance on NeuroWeb Testnet
 */

import { ethers } from 'ethers';
import { config } from 'dotenv';
import path from 'path';

config({ path: path.join(__dirname, '../../.env') });

async function checkBalance() {
  const rpcUrl = process.env.DKG_BLOCKCHAIN_RPC || 'https://lofar-testnet.origin-trail.network';
  const walletAddress = process.env.DKG_PUBLIC_KEY;

  if (!walletAddress) {
    console.error('❌ DKG_PUBLIC_KEY not found in .env');
    process.exit(1);
  }

  console.log('🔍 Checking NEURO balance on NeuroWeb Testnet...\n');
  console.log(`Wallet: ${walletAddress}`);
  console.log(`RPC: ${rpcUrl}\n`);

  try {
    const provider = new ethers.JsonRpcProvider(rpcUrl);
    const balance = await provider.getBalance(walletAddress);
    const balanceInNeuro = ethers.formatEther(balance);

    console.log(`💰 Balance: ${balanceInNeuro} NEURO\n`);

    if (parseFloat(balanceInNeuro) < 0.001) {
      console.log('⚠️  WARNING: Low balance!');
      console.log('   You need NEURO tokens to publish to DKG.\n');
      console.log('📝 To get testnet NEURO:');
      console.log('1. Join Discord: https://discord.gg/origintrail');
      console.log('2. Go to #hackathon-support or #faucet channel');
      console.log(`3. Type: !fundme_neuroweb ${walletAddress}`);
      console.log('4. Wait 1-2 minutes for tokens\n');
    } else {
      console.log('✅ Sufficient balance to publish to DKG!');
    }
  } catch (error: any) {
    console.error('❌ Error checking balance:', error.message);
  }
}

checkBalance()
  .then(() => process.exit(0))
  .catch(error => {
    console.error('Fatal error:', error);
    process.exit(1);
  });
