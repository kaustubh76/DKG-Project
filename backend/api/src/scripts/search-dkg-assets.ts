/**
 * Search DKG for Guardian Agent Assets
 * This searches the OriginTrail DKG to find if Guardian data is already published
 */

import DKG from 'dkg.js';
import { config } from 'dotenv';
import path from 'path';

config({ path: path.join(__dirname, '../../.env') });

async function searchGuardianAssets() {
  console.log('🔍 Searching OriginTrail DKG for Guardian Agent assets...\n');

  try {
    const dkg = new DKG({
      environment: 'testnet',
      endpoint: 'https://v6-dkg-testnet.origin-trail.network',
      port: 8900,
      blockchain: {
        name: 'otp:20430',
        publicKey: '',
        privateKey: '',
        rpc: 'https://lofar-testnet.origin-trail.network',
      },
    });

    console.log('✅ DKG client initialized\n');

    // Try different search strategies
    const searches = [
      { query: 'Guardian', description: 'Search by "Guardian"' },
      { query: 'Umanitek', description: 'Search by creator "Umanitek"' },
      { query: 'social network', description: 'Search by content type' },
      { query: 'twitter reddit tiktok', description: 'Search by platforms' },
    ];

    let foundAssets: any[] = [];

    for (const search of searches) {
      console.log(`🔎 ${search.description}`);

      try {
        const results = await dkg.asset.search({
          query: search.query,
          resultType: 'entities',
        });

        if (results && results.length > 0) {
          console.log(`   ✅ Found ${results.length} assets`);
          foundAssets.push(...results);
        } else {
          console.log(`   ❌ No results`);
        }
      } catch (error: any) {
        console.log(`   ⚠️  Search error: ${error.message}`);
      }
      console.log('');
    }

    // Deduplicate by UAL
    const unique = Array.from(
      new Map(foundAssets.map(a => [a.UAL, a])).values()
    );

    if (unique.length > 0) {
      console.log('📊 Found Assets:\n');
      unique.forEach((asset, i) => {
        console.log(`${i + 1}. UAL: ${asset.UAL}`);
        console.log(`   Assertion ID: ${asset.assertionId || 'N/A'}`);

        // Parse UAL to show components
        if (asset.UAL) {
          const parts = asset.UAL.split('/');
          if (parts.length >= 2) {
            const contractAddress = parts[parts.length - 2];
            const tokenId = parts[parts.length - 1].split('#')[0];
            console.log(`   Contract: ${contractAddress}`);
            console.log(`   Token ID: ${tokenId}`);
          }
        }
        console.log('');
      });

      console.log('\n✅ FOUND GUARDIAN UAL!');
      console.log('\n📋 Next steps:');
      console.log('1. Add to backend/api/.env:');
      console.log(`   GUARDIAN_KNOWLEDGE_BASE_UAL=${unique[0].UAL}`);
      console.log('\n2. Restart backend and test');

    } else {
      console.log('❌ No Guardian assets found on DKG testnet\n');
      console.log('This means Guardian data has NOT been published yet.\n');
      console.log('📋 Options:\n');
      console.log('1. Ask in Discord if Guardian will publish data');
      console.log('2. Create your own demo social graph dataset');
      console.log('3. Use the mock data generation (for demo only)');
    }

  } catch (error: any) {
    console.error('❌ Error:', error.message);
  }
}

searchGuardianAssets()
  .then(() => process.exit(0))
  .catch(error => {
    console.error('Fatal error:', error);
    process.exit(1);
  });
