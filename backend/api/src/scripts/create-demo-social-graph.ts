/**
 * Create Demo Social Graph Knowledge Asset
 * Publishes a sample social graph to DKG and returns the UAL
 * Use this if Guardian data is not available
 */

import DKG from 'dkg.js';
import { config } from 'dotenv';
import path from 'path';

config({ path: path.join(__dirname, '../../.env') });

// Generate sample social graph data
function generateDemoSocialGraph(nodeCount: number = 50) {
  const platforms = ['twitter', 'reddit', 'tiktok', 'youtube'];
  const nodes: any[] = [];
  const edges: any[] = [];

  // Create nodes (users)
  for (let i = 0; i < nodeCount; i++) {
    const platform = platforms[Math.floor(Math.random() * platforms.length)];
    nodes.push({
      '@type': 'Person',
      '@id': `demo_${platform}_user_${i}`,
      name: `DemoUser${i}`,
      accountName: `user${i}`,
      platform: platform,
      followerCount: Math.floor(Math.random() * 10000),
      followingCount: Math.floor(Math.random() * 5000),
      verified: Math.random() > 0.9,
      dateCreated: new Date(Date.now() - Math.random() * 365 * 24 * 60 * 60 * 1000).toISOString(),
    });
  }

  // Create edges (connections)
  const edgeCount = Math.floor(nodeCount * 3); // Average 3 connections per user
  for (let i = 0; i < edgeCount; i++) {
    const source = nodes[Math.floor(Math.random() * nodeCount)];
    const target = nodes[Math.floor(Math.random() * nodeCount)];

    if (source['@id'] !== target['@id']) {
      edges.push({
        '@type': 'FollowAction',
        agent: { '@id': source['@id'] },
        object: { '@id': target['@id'] },
        startTime: new Date().toISOString(),
      });
    }
  }

  return { nodes, edges };
}

async function createDemoAsset() {
  console.log('🚀 Creating Demo Social Graph Knowledge Asset...\n');

  // Check for required environment variables
  if (!process.env.DKG_PUBLIC_KEY || !process.env.DKG_PRIVATE_KEY) {
    console.error('❌ Error: DKG_PUBLIC_KEY and DKG_PRIVATE_KEY required in .env');
    console.log('\n💡 To get these:');
    console.log('1. Create wallet: npx hardhat run scripts/create-wallet.js');
    console.log('2. Get testnet NEURO from Discord: !fundme_neuroweb');
    console.log('3. Add keys to backend/api/.env:');
    console.log('   DKG_PUBLIC_KEY=0x...');
    console.log('   DKG_PRIVATE_KEY=0x...');
    process.exit(1);
  }

  try {
    const dkg = new DKG({
      environment: 'testnet',
      endpoint: process.env.DKG_NODE_URL || 'https://v6-dkg-testnet.origin-trail.network',
      port: parseInt(process.env.DKG_NODE_PORT || '8900'),
      blockchain: {
        name: 'otp:2043', // NeuroWeb Testnet (Chain ID 2043)
        publicKey: process.env.DKG_PUBLIC_KEY,
        privateKey: process.env.DKG_PRIVATE_KEY,
        hubContract: process.env.DKG_HUB_CONTRACT || '0xBbfF7Ea6b2Addc1f38A0798329e12C08f03750A6',
        rpc: process.env.DKG_BLOCKCHAIN_RPC || 'https://lofar-testnet.origin-trail.network',
      },
      auth: {
        strategy: 'api-key',
        token: process.env.DKG_API_KEY || '',
      },
      maxNumberOfRetries: 30,
      frequency: 2,
      contentType: 'all',
    });

    console.log('✅ DKG client initialized\n');

    // Generate demo data
    console.log('📊 Generating demo social graph data...');
    const { nodes, edges } = generateDemoSocialGraph(50);
    console.log(`   Created ${nodes.length} users`);
    console.log(`   Created ${edges.length} connections\n`);

    // Create JSON-LD Knowledge Asset
    const assetContent = {
      '@context': 'https://schema.org/',
      '@type': 'Dataset',
      name: 'Demo Social Graph for Hackathon',
      description: 'Sample social network dataset for reputation system demonstration',
      creator: {
        '@type': 'Organization',
        name: 'DKG Reputation System',
      },
      dateCreated: new Date().toISOString(),
      keywords: ['social graph', 'reputation', 'demo', 'hackathon'],
      '@graph': [...nodes, ...edges],
    };

    console.log('📝 Publishing to DKG...');
    console.log('   This will create an NFT on NeuroWeb Testnet');
    console.log('   Please wait (this may take 30-60 seconds)...\n');

    // Publish to DKG
    console.log('   Calling dkg.asset.create()...');
    const result = await dkg.asset.create(assetContent, {
      epochsNum: 2,
    });

    console.log('✅ SUCCESS! Knowledge Asset Created!\n');
    console.log('📋 Asset Details:');
    console.log(`   UAL: ${result.UAL}`);
    console.log(`   Assertion ID: ${result.assertionId || 'N/A'}`);

    // Parse UAL to show components
    const parts = result.UAL.split('/');
    if (parts.length >= 2) {
      const contractAddress = parts[parts.length - 2];
      const tokenId = parts[parts.length - 1];
      console.log(`\n   NFT Contract: ${contractAddress}`);
      console.log(`   Token ID: ${tokenId}`);
    }

    console.log('\n🎯 Next Steps:');
    console.log('\n1. Add UAL to backend/api/.env:');
    console.log(`   GUARDIAN_KNOWLEDGE_BASE_UAL=${result.UAL}`);
    console.log('\n2. Restart backend:');
    console.log('   cd backend/api && npm run dev');
    console.log('\n3. Test ingestion:');
    console.log('   curl -X POST http://localhost:8000/api/v1/ingestion/ingest \\');
    console.log('     -d \'{"platforms": ["twitter"], "limit": 50}\'');
    console.log('\n4. View on DKG Explorer:');
    console.log(`   https://dkg.origintrail.io/explore?ual=${encodeURIComponent(result.UAL)}`);

    console.log('\n💡 Note: This is DEMO data. In production, you would use real Guardian data.');
    console.log('    But for hackathon demo purposes, this shows full DKG integration!');

  } catch (error: any) {
    console.error('\n❌ Error creating asset:', error.message);
    console.log('\n💡 Troubleshooting:');
    console.log('1. Check you have NEURO tokens for gas fees');
    console.log('2. Verify DKG keys are correct in .env');
    console.log('3. Ensure network connectivity to testnet');
    console.log('\nGet testnet NEURO:');
    console.log('   Discord: !fundme_neuroweb');
  }
}

createDemoAsset()
  .then(() => process.exit(0))
  .catch(error => {
    console.error('Fatal error:', error);
    process.exit(1);
  });
