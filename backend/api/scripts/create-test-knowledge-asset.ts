import DKG from 'dkg.js';

/**
 * Script to create a test Knowledge Asset on NeuroWeb Testnet
 * This will create a Knowledge Asset that you can view on the DKG Explorer
 * https://dkg.origintrail.io/
 */

async function createTestKnowledgeAsset() {
  console.log('\n🚀 Creating Test Knowledge Asset on NeuroWeb Testnet...\n');

  // Initialize DKG client for NeuroWeb Testnet
  const dkg = new DKG({
    endpoint: 'https://v6-testnet-gateway.origin-trail.network',
    port: 8900,
    blockchain: {
      name: 'otp:20430', // NeuroWeb Testnet
      publicKey: process.env.DKG_PUBLIC_KEY,
      privateKey: process.env.DKG_PRIVATE_KEY,
      rpcEndpoint: 'https://lofar-testnet.origin-trail.network',
    },
    maxNumberOfRetries: 10,
    frequency: 2,
    contentType: 'all',
  });

  try {
    // Sample Knowledge Asset - Reputation Score for a test user
    const knowledgeAsset = {
      '@context': 'https://schema.org',
      '@type': 'Person',
      '@id': 'did:example:test-user-123',
      name: 'Test DKG User',
      identifier: '0xFc46DA4cbAbDca9f903863De571E03A39D9079aD',
      description: 'Test reputation record for DKG Explorer demo',
      additionalProperty: [
        {
          '@type': 'PropertyValue',
          name: 'reputationScore',
          value: 85.5,
          description: 'Overall reputation score',
        },
        {
          '@type': 'PropertyValue',
          name: 'stakingTier',
          value: 'Gold',
          description: 'Current staking tier',
        },
        {
          '@type': 'PropertyValue',
          name: 'totalStaked',
          value: '15000',
          unitCode: 'TRAC',
          description: 'Total TRAC tokens staked',
        },
        {
          '@type': 'PropertyValue',
          name: 'githubContributions',
          value: 234,
          description: 'Total GitHub contributions',
        },
        {
          '@type': 'PropertyValue',
          name: 'dkgKnowledgeAssets',
          value: 12,
          description: 'Number of Knowledge Assets created',
        },
      ],
      dateCreated: new Date().toISOString(),
      dateModified: new Date().toISOString(),
    };

    console.log('📋 Knowledge Asset Content:');
    console.log(JSON.stringify(knowledgeAsset, null, 2));
    console.log('\n');

    console.log('📤 Publishing to DKG...');

    // Create the Knowledge Asset on the DKG
    const result = await dkg.asset.create(
      {
        public: knowledgeAsset,
      },
      {
        epochsNum: 2, // Number of epochs to store
      }
    );

    console.log('\n✅ Knowledge Asset Created Successfully!');
    console.log('─'.repeat(70));
    console.log('UAL (Universal Asset Locator):', result.UAL);
    console.log('─'.repeat(70));

    console.log('\n🔍 View on DKG Explorer:');
    console.log(`https://dkg.origintrail.io/explore?ual=${encodeURIComponent(result.UAL)}`);

    console.log('\n📊 Knowledge Asset Details:');
    console.log('State:', result.operation?.status || 'COMPLETED');
    console.log('Blockchain:', 'NeuroWeb Testnet (otp:20430)');

    console.log('\n💾 Saving result to file...');
    const fs = require('fs');
    const resultData = {
      ual: result.UAL,
      timestamp: new Date().toISOString(),
      blockchain: 'otp:20430',
      network: 'neuroweb-testnet',
      explorerUrl: `https://dkg.origintrail.io/explore?ual=${encodeURIComponent(result.UAL)}`,
      content: knowledgeAsset,
      result: result,
    };

    fs.writeFileSync(
      './test-knowledge-asset.json',
      JSON.stringify(resultData, null, 2)
    );

    console.log('✅ Result saved to: test-knowledge-asset.json');

    console.log('\n' + '═'.repeat(70));
    console.log('🎉 SUCCESS! Your Knowledge Asset is now on the DKG!');
    console.log('═'.repeat(70));
    console.log('\nNext steps:');
    console.log('1. Copy the UAL above');
    console.log('2. Visit https://dkg.origintrail.io/');
    console.log('3. Paste the UAL in the search bar');
    console.log('4. Explore your Knowledge Asset!');
    console.log('\n');

    return result;
  } catch (error) {
    console.error('\n❌ Error creating Knowledge Asset:');
    console.error(error);

    if (error.message?.includes('insufficient funds')) {
      console.log('\n💡 You need TRAC tokens to create Knowledge Assets!');
      console.log('Get test TRAC from Discord:');
      console.log('1. Join: https://discord.gg/origintrail');
      console.log('2. Go to #faucet-bot');
      console.log('3. Run: !fundme_neuroweb (for MNEURO gas)');
      console.log('4. Run: !fundme_trac_neuroweb (for TRAC)');
    }

    throw error;
  }
}

// Run the script
if (require.main === module) {
  createTestKnowledgeAsset()
    .then(() => {
      console.log('✅ Script completed successfully');
      process.exit(0);
    })
    .catch((error) => {
      console.error('❌ Script failed:', error.message);
      process.exit(1);
    });
}

export { createTestKnowledgeAsset };
