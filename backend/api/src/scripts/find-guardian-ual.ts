/**
 * Guardian UAL Discovery Script
 * Searches the DKG for Guardian Agent knowledge base
 */

import DKG from 'dkg.js';
import { config } from 'dotenv';
import path from 'path';

// Load environment variables
config({ path: path.join(__dirname, '../../.env') });

interface SearchResult {
  UAL: string;
  publicAssertionId: string;
  assertionId: string;
  data: any;
}

async function findGuardianUAL() {
  console.log('🔍 Searching for Guardian Agent Knowledge Base on DKG...\n');

  try {
    // Initialize DKG connection
    const dkg = new DKG({
      environment: 'testnet',
      endpoint: process.env.DKG_NODE_URL || 'https://v6-dkg-testnet.origin-trail.network',
      port: parseInt(process.env.DKG_NODE_PORT || '8900'),
      blockchain: {
        name: process.env.DKG_BLOCKCHAIN || 'otp:20430', // Testnet
        publicKey: process.env.DKG_PUBLIC_KEY || '',
        privateKey: process.env.DKG_PRIVATE_KEY || '',
        hubContract: process.env.DKG_HUB_CONTRACT || '0xBbfF7Ea6b2Addc1f38A0798329e12C08f03750A6',
        rpc: process.env.DKG_BLOCKCHAIN_RPC || 'https://lofar-testnet.origin-trail.network',
      },
    });

    console.log('✅ DKG connection initialized\n');

    // Search queries to try
    const searchQueries = [
      'Guardian Agent',
      'Umanitek',
      'Guardian',
      'social network',
      'twitter reddit tiktok youtube',
      'hackathon challenge 3'
    ];

    const allResults: SearchResult[] = [];

    for (const query of searchQueries) {
      console.log(`🔎 Searching for: "${query}"`);

      try {
        const results = await dkg.asset.search({
          query,
          resultType: 'entities',
        });

        if (results && results.length > 0) {
          console.log(`   ✅ Found ${results.length} results`);
          allResults.push(...results);

          // Show first few results
          results.slice(0, 3).forEach((result: any, index: number) => {
            console.log(`   ${index + 1}. UAL: ${result.UAL || 'N/A'}`);
          });
        } else {
          console.log(`   ❌ No results`);
        }
      } catch (error: any) {
        console.log(`   ⚠️  Search failed: ${error.message}`);
      }

      console.log('');
    }

    // Deduplicate results by UAL
    const uniqueResults = Array.from(
      new Map(allResults.map(item => [item.UAL, item])).values()
    );

    console.log('\n📊 Summary:');
    console.log(`Total unique assets found: ${uniqueResults.length}\n`);

    if (uniqueResults.length > 0) {
      console.log('🎯 Potential Guardian UALs:\n');

      uniqueResults.forEach((result, index) => {
        console.log(`${index + 1}. ${result.UAL}`);

        // Try to get more details
        if (result.data) {
          const keywords = ['guardian', 'social', 'twitter', 'reddit', 'umanitek'];
          const dataStr = JSON.stringify(result.data).toLowerCase();
          const matches = keywords.filter(keyword => dataStr.includes(keyword));

          if (matches.length > 0) {
            console.log(`   Relevance: ${matches.join(', ')}`);
          }
        }
        console.log('');
      });

      console.log('\n💾 To use the Guardian UAL:');
      console.log('\n1. Add to backend/api/.env:');
      console.log(`   GUARDIAN_KNOWLEDGE_BASE_UAL=${uniqueResults[0].UAL}`);
      console.log('\n2. Restart backend server');
      console.log('\n3. Test ingestion:');
      console.log('   curl -X POST http://localhost:8000/api/v1/ingestion/ingest \\');
      console.log('     -d \'{"platforms": ["twitter"], "limit": 100}\'');
    } else {
      console.log('❌ No Guardian assets found on testnet DKG\n');
      console.log('📋 Next steps:\n');
      console.log('1. Check OriginTrail Discord (#hackathon-support)');
      console.log('2. Ask: "What is the Guardian Agent UAL for Challenge 3?"');
      console.log('3. Check DKG Explorer: https://dkg.origintrail.io/explore');
      console.log('4. Query testnet gateway: https://v6-dkg-testnet.origin-trail.network');
    }
  } catch (error: any) {
    console.error('\n❌ Error:', error.message);
    console.error('\n💡 Troubleshooting:');
    console.error('1. Check DKG_NODE_URL in .env');
    console.error('2. Verify network connectivity');
    console.error('3. Ensure DKG testnet is accessible');
  }
}

// Run the search
findGuardianUAL()
  .then(() => {
    console.log('\n✅ Search complete');
    process.exit(0);
  })
  .catch(error => {
    console.error('\n💥 Fatal error:', error);
    process.exit(1);
  });
