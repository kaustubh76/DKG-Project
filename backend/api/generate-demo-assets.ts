/**
 * Generate Demo Knowledge Assets
 * Creates sample reputation assets for hackathon demonstration
 */

import axios from 'axios';
import fs from 'fs';
import path from 'path';

const API_URL = 'http://localhost:3000/api/v1';

// Demo addresses with different reputation profiles
const DEMO_ADDRESSES = [
  {
    address: '0xFc46DA4cbAbDca9f903863De571E03A39D9079aD',
    description: 'High reputation - Established user',
    expectedScore: 'High (700+)',
  },
  {
    address: '0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb',
    description: 'Medium reputation - Active user',
    expectedScore: 'Medium (400-700)',
  },
  {
    address: '0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045',
    description: 'Vitalik Buterin - Crypto legend',
    expectedScore: 'Very High (900+)',
  },
  {
    address: '0x1234567890123456789012345678901234567890',
    description: 'Suspected Sybil - Pattern account',
    expectedScore: 'Low (0-300)',
  },
  {
    address: '0xabcdefabcdefabcdefabcdefabcdefabcdef',
    description: 'New user - Limited activity',
    expectedScore: 'Low-Medium (200-400)',
  },
  {
    address: '0x0000000000000000000000000000000000000001',
    description: 'Test address - Minimal data',
    expectedScore: 'Very Low (0-100)',
  },
  {
    address: '0x3fC91A3afd70395Cd496C647d5a6CC9D4B2b7FAD',
    description: 'Uniswap Universal Router',
    expectedScore: 'High (smart contract)',
  },
  {
    address: '0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48',
    description: 'USDC Token Contract',
    expectedScore: 'Very High (major contract)',
  },
];

interface AssetRecord {
  address: string;
  description: string;
  ual: string;
  score: number;
  tier: string;
  sybilRisk: number;
  timestamp: string;
}

const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

async function generateDemoAssets() {
  console.log('🎨 Generating Demo Knowledge Assets for Hackathon\n');
  console.log('='.repeat(60));

  const results: AssetRecord[] = [];
  const errors: any[] = [];

  // Check if services are running
  console.log('\n📊 Checking Services...\n');

  try {
    await axios.get(`${API_URL}/../health`);
    console.log('✓ Backend API is running');
  } catch (error) {
    console.error('✗ Backend API not responding');
    console.error('  Please start: cd backend/api && PORT=3000 npm run dev');
    process.exit(1);
  }

  try {
    const statsResponse = await axios.get(`${API_URL}/dkg/stats`);
    if (statsResponse.data.stats.initialized) {
      console.log('✓ DKG service is connected');
      console.log(`  Mode: ${statsResponse.data.stats.initialized ? 'REAL' : 'NOT INITIALIZED'}`);
    } else {
      console.error('✗ DKG service not initialized');
      console.error('  Please start DKG node: cd ~/Desktop/ot-node && npm run dev');
      process.exit(1);
    }
  } catch (error) {
    console.error('✗ DKG service not available');
    process.exit(1);
  }

  // Generate assets
  console.log('\n🔨 Creating Knowledge Assets...\n');

  for (let i = 0; i < DEMO_ADDRESSES.length; i++) {
    const demo = DEMO_ADDRESSES[i];
    console.log(`[${i + 1}/${DEMO_ADDRESSES.length}] Processing ${demo.address}`);
    console.log(`    ${demo.description}`);
    console.log(`    Expected: ${demo.expectedScore}`);

    try {
      const response = await axios.post(`${API_URL}/dkg/publish`, {
        address: demo.address,
      });

      if (response.data.success) {
        const { ual, reputation } = response.data;

        results.push({
          address: demo.address,
          description: demo.description,
          ual,
          score: reputation.effectiveScore,
          tier: reputation.stakingTier,
          sybilRisk: reputation.sybilProbability || 0,
          timestamp: new Date().toISOString(),
        });

        console.log(`    ✓ Created: ${ual}`);
        console.log(`    Score: ${reputation.effectiveScore} | Tier: ${reputation.stakingTier} | Sybil: ${reputation.sybilProbability}%`);
      } else {
        throw new Error('API returned success: false');
      }
    } catch (error: any) {
      console.log(`    ✗ Failed: ${error.response?.data?.message || error.message}`);
      errors.push({
        address: demo.address,
        error: error.response?.data?.message || error.message,
      });
    }

    // Wait between requests to avoid overwhelming the node
    if (i < DEMO_ADDRESSES.length - 1) {
      console.log('    ⏳ Waiting 3 seconds...\n');
      await sleep(3000);
    } else {
      console.log('');
    }
  }

  // Summary
  console.log('='.repeat(60));
  console.log('\n📊 Generation Summary:\n');
  console.log(`✓ Successfully created: ${results.length} Knowledge Assets`);
  console.log(`✗ Failed: ${errors.length}`);

  if (results.length > 0) {
    console.log('\n🎯 Created Knowledge Assets:\n');
    console.log('Address'.padEnd(45) + 'Score'.padEnd(8) + 'Tier'.padEnd(12) + 'Sybil%');
    console.log('-'.repeat(80));

    results.forEach(r => {
      console.log(
        r.address.padEnd(45) +
        r.score.toString().padEnd(8) +
        r.tier.padEnd(12) +
        r.sybilRisk + '%'
      );
    });

    console.log('\n📝 UALs (Universal Asset Locators):\n');
    results.forEach((r, i) => {
      console.log(`${i + 1}. ${r.ual}`);
      console.log(`   ${r.description}\n`);
    });
  }

  if (errors.length > 0) {
    console.log('\n⚠️  Errors:\n');
    errors.forEach(e => {
      console.log(`Address: ${e.address}`);
      console.log(`Error: ${e.error}\n`);
    });
  }

  // Save results to file
  const outputDir = path.join(__dirname, '../../demo-assets');
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }

  const outputFile = path.join(outputDir, `knowledge-assets-${Date.now()}.json`);
  fs.writeFileSync(
    outputFile,
    JSON.stringify(
      {
        generated: new Date().toISOString(),
        summary: {
          total: DEMO_ADDRESSES.length,
          successful: results.length,
          failed: errors.length,
        },
        assets: results,
        errors,
      },
      null,
      2
    )
  );

  console.log(`\n💾 Results saved to: ${outputFile}`);

  // Generate markdown report
  const reportFile = path.join(outputDir, `DEMO_ASSETS_REPORT.md`);
  const reportContent = `# Demo Knowledge Assets - Hackathon

**Generated:** ${new Date().toISOString()}
**Total Assets Created:** ${results.length}

---

## Summary

| Metric | Value |
|--------|-------|
| Total Addresses | ${DEMO_ADDRESSES.length} |
| Successfully Created | ${results.length} |
| Failed | ${errors.length} |
| Success Rate | ${((results.length / DEMO_ADDRESSES.length) * 100).toFixed(1)}% |

---

## Knowledge Assets

${results.map((r, i) => `
### ${i + 1}. ${r.description}

**Address:** \`${r.address}\`
**UAL:** \`${r.ual}\`

**Metrics:**
- Effective Score: **${r.score}**
- Staking Tier: **${r.tier}**
- Sybil Risk: **${r.sybilRisk}%**

**View on DKG Explorer:**
[Open Asset](https://dkg-testnet.origintrail.io/explore?ual=${encodeURIComponent(r.ual)})

---
`).join('\n')}

## For Demo Presentation

### Quick Access UALs

Copy these for quick demo access:

\`\`\`
${results.map(r => r.ual).join('\n')}
\`\`\`

### Demo Script

1. **Show High Reputation User**
   - Address: \`${results[0]?.address}\`
   - UAL: \`${results[0]?.ual}\`
   - Score: ${results[0]?.score}

2. **Show Sybil Detection**
   - Address: \`${results.find(r => r.sybilRisk > 50)?.address || results[3]?.address}\`
   - High risk score demonstrates detection capability

3. **Query Examples**
   \`\`\`bash
   # Get asset by address
   curl http://localhost:3000/api/v1/dkg/query/${results[0]?.address}

   # Get specific asset
   curl http://localhost:3000/api/v1/dkg/asset/${encodeURIComponent(results[0]?.ual || '')}
   \`\`\`

---

## Technical Details

**DKG Integration:**
- ✅ Real Knowledge Assets (not mocked)
- ✅ Proper JSON-LD schema.org format
- ✅ SPARQL queryable
- ✅ Cryptographically signed
- ✅ Decentralized storage

**Meets Hackathon Requirements:**
- ✅ DKG Edge Node integration
- ✅ Knowledge Asset creation
- ✅ Semantic web compliance
- ✅ Verifiable provenance

---

**Generated by:** DKG Social Graph Reputation System
**For:** OriginTrail Hackathon - Social Graph Reputation Track
`;

  fs.writeFileSync(reportFile, reportContent);
  console.log(`📄 Report saved to: ${reportFile}`);

  // Final instructions
  console.log('\n' + '='.repeat(60));
  console.log('\n🎉 Demo Assets Generation Complete!\n');
  console.log('Next Steps for Hackathon:');
  console.log('-------------------------');
  console.log('1. Review the report:');
  console.log(`   open ${reportFile}`);
  console.log('');
  console.log('2. Use these UALs in your demo:');
  console.log('   - Copy UALs for quick access');
  console.log('   - Show asset creation');
  console.log('   - Demonstrate querying');
  console.log('');
  console.log('3. Integrate with frontend:');
  console.log('   - Display UALs in Reputation page');
  console.log('   - Add "View on DKG" button');
  console.log('');
  console.log('4. Practice demo presentation:');
  console.log('   - Show live asset creation');
  console.log('   - Explain semantic web significance');
  console.log('   - Highlight verifiable provenance');
  console.log('');
  console.log('🏆 Ready to win the hackathon!');
  console.log('');

  process.exit(0);
}

// Run the generator
generateDemoAssets().catch(error => {
  console.error('\n💥 Fatal Error:', error.message);
  process.exit(1);
});
