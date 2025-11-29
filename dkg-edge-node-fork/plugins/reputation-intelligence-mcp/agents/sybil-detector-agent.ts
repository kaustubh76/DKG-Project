import Anthropic from '@anthropic-ai/sdk';
import { ethers } from 'ethers';
import DKG from 'dkg.js';

/**
 * Sybil Detector Agent
 *
 * AI-powered agent that detects sybil attacks and fake identities
 * by analyzing on-chain behavior patterns, social graphs, and DKG activity
 */
export class SybilDetectorAgent {
  private anthropic: Anthropic;
  private dkg: DKG;
  private provider: ethers.JsonRpcProvider;
  private config: any;

  constructor(config: any) {
    this.config = config;
    this.anthropic = new Anthropic({
      apiKey: process.env.ANTHROPIC_API_KEY || '',
    });

    this.dkg = new DKG({
      endpoint: config.dkg.endpoint,
      port: config.dkg.port,
      blockchain: {
        name: config.dkg.blockchain,
        publicKey: process.env.DKG_PUBLIC_KEY,
        privateKey: process.env.DKG_PRIVATE_KEY,
      },
    });

    this.provider = new ethers.JsonRpcProvider(
      'https://lofar-testnet.origin-trail.network'
    );
  }

  /**
   * Detect sybil behavior for a given address
   */
  async detectSybil(address: string, depth: number = 3) {
    console.log(`Analyzing address ${address} for sybil behavior (depth: ${depth})`);

    // 1. Gather on-chain data
    const onChainData = await this.gatherOnChainData(address);

    // 2. Analyze transaction patterns
    const txPatterns = await this.analyzeTransactionPatterns(address);

    // 3. Build social graph
    const socialGraph = await this.buildSocialGraph(address, depth);

    // 4. Check DKG activity
    const dkgActivity = await this.analyzeDKGActivity(address);

    // 5. Use AI to detect sybil patterns
    const aiAnalysis = await this.performAIAnalysis({
      address,
      onChainData,
      txPatterns,
      socialGraph,
      dkgActivity,
    });

    // 6. Calculate final sybil score
    const sybilScore = this.calculateSybilScore(aiAnalysis);

    return {
      isSybil: sybilScore > this.config.reputation.sybilThreshold,
      confidence: aiAnalysis.confidence,
      score: sybilScore,
      reasons: aiAnalysis.reasons,
      connectedAddresses: socialGraph.connectedAddresses,
      recommendations: aiAnalysis.recommendations,
      evidence: {
        onChainData,
        txPatterns,
        socialGraph,
        dkgActivity,
      },
    };
  }

  /**
   * Gather on-chain data for address
   */
  private async gatherOnChainData(address: string) {
    try {
      const [balance, txCount, code] = await Promise.all([
        this.provider.getBalance(address),
        this.provider.getTransactionCount(address),
        this.provider.getCode(address),
      ]);

      const isContract = code !== '0x';

      return {
        balance: ethers.formatEther(balance),
        transactionCount: txCount,
        isContract,
        accountAge: await this.getAccountAge(address),
      };
    } catch (error) {
      console.error('Error gathering on-chain data:', error);
      return null;
    }
  }

  /**
   * Analyze transaction patterns for sybil indicators
   */
  private async analyzeTransactionPatterns(address: string) {
    // Analyze:
    // - Transaction frequency
    // - Transaction amounts (round numbers indicate bots)
    // - Gas prices (bots use same gas prices)
    // - Recipient patterns (do they transact with same addresses?)
    // - Timing patterns (automated behavior)

    return {
      roundNumberTransactions: 0, // Count of txs with round amounts
      gasPatternScore: 0, // How similar are gas prices?
      timingPatternScore: 0, // Are transactions at regular intervals?
      recipientDiversity: 0, // How many unique recipients?
      dustTransactions: 0, // Small value txs (spam indicator)
    };
  }

  /**
   * Build social graph of connections
   */
  private async buildSocialGraph(address: string, depth: number) {
    const connectedAddresses: Set<string> = new Set();
    const relationships: Map<string, string[]> = new Map();

    // BFS traversal of transaction graph
    const queue: Array<{ addr: string; currentDepth: number }> = [
      { addr: address, currentDepth: 0 },
    ];
    const visited = new Set<string>();

    while (queue.length > 0 && connectedAddresses.size < 1000) {
      const { addr, currentDepth } = queue.shift()!;

      if (visited.has(addr) || currentDepth >= depth) {
        continue;
      }

      visited.add(addr);

      // Get transactions for this address (simplified)
      // In production, would query blockchain API
      const connections = await this.getDirectConnections(addr);

      connections.forEach((conn) => {
        connectedAddresses.add(conn);
        if (currentDepth + 1 < depth) {
          queue.push({ addr: conn, currentDepth: currentDepth + 1 });
        }
      });

      relationships.set(addr, connections);
    }

    return {
      connectedAddresses: Array.from(connectedAddresses),
      totalConnections: connectedAddresses.size,
      graphDensity: this.calculateGraphDensity(relationships),
      clusterCoefficient: this.calculateClusteringCoefficient(relationships),
    };
  }

  /**
   * Analyze DKG node activity
   */
  private async analyzeDKGActivity(address: string) {
    try {
      // Query DKG for knowledge assets created/owned by this address
      const knowledgeAssets = await this.dkg.asset.query({
        query: `SELECT ?asset WHERE { ?asset <http://schema.org/creator> <${address}> }`,
        graphLocation: 'public',
        graphState: 'current',
      });

      return {
        assetsCreated: knowledgeAssets?.data?.length || 0,
        lastActivityTimestamp: Date.now(),
        isActiveNode: false, // Check if running DKG node
      };
    } catch (error) {
      console.error('Error analyzing DKG activity:', error);
      return {
        assetsCreated: 0,
        lastActivityTimestamp: 0,
        isActiveNode: false,
      };
    }
  }

  /**
   * Use Claude AI to analyze all data and detect sybil patterns
   */
  private async performAIAnalysis(data: any) {
    const prompt = `You are a blockchain security expert specializing in sybil attack detection.

Analyze the following address for signs of sybil behavior:

Address: ${data.address}

On-Chain Data:
${JSON.stringify(data.onChainData, null, 2)}

Transaction Patterns:
${JSON.stringify(data.txPatterns, null, 2)}

Social Graph:
${JSON.stringify(data.socialGraph, null, 2)}

DKG Activity:
${JSON.stringify(data.dkgActivity, null, 2)}

Please analyze this data and provide:
1. Is this likely a sybil/fake identity? (yes/no/uncertain)
2. Confidence level (0-1)
3. Key reasons for your determination
4. Red flags or suspicious patterns detected
5. Recommendations for further investigation

Provide your analysis in JSON format.`;

    try {
      const response = await this.anthropic.messages.create({
        model: this.config.ai.model,
        max_tokens: this.config.ai.maxTokens,
        temperature: this.config.ai.temperature,
        messages: [
          {
            role: 'user',
            content: prompt,
          },
        ],
      });

      const content = response.content[0];
      if (content.type === 'text') {
        const analysis = JSON.parse(content.text);
        return {
          isSybil: analysis.isSybil === 'yes',
          confidence: analysis.confidence,
          reasons: analysis.reasons,
          redFlags: analysis.redFlags,
          recommendations: analysis.recommendations,
        };
      }

      throw new Error('Unexpected response format');
    } catch (error) {
      console.error('AI analysis error:', error);
      // Fallback to rule-based detection
      return this.ruleBasedDetection(data);
    }
  }

  /**
   * Calculate final sybil score (0-1, higher = more likely sybil)
   */
  private calculateSybilScore(aiAnalysis: any): number {
    // Weighted combination of factors
    let score = 0;

    if (aiAnalysis.isSybil) {
      score += 0.5 * aiAnalysis.confidence;
    }

    // Add points for red flags
    score += Math.min(0.3, (aiAnalysis.redFlags?.length || 0) * 0.1);

    return Math.min(1, score);
  }

  /**
   * Rule-based sybil detection (fallback)
   */
  private ruleBasedDetection(data: any) {
    const redFlags = [];
    let score = 0;

    // Low transaction count
    if (data.onChainData?.transactionCount < 10) {
      redFlags.push('Very low transaction count');
      score += 0.2;
    }

    // Low balance
    if (parseFloat(data.onChainData?.balance || '0') < 0.01) {
      redFlags.push('Very low balance');
      score += 0.1;
    }

    // New account
    if (data.onChainData?.accountAge < 30) {
      redFlags.push('Account created less than 30 days ago');
      score += 0.15;
    }

    // No DKG activity
    if (data.dkgActivity?.assetsCreated === 0) {
      redFlags.push('No DKG knowledge assets created');
      score += 0.1;
    }

    // Limited social connections
    if (data.socialGraph?.totalConnections < 5) {
      redFlags.push('Very few social connections');
      score += 0.2;
    }

    return {
      isSybil: score > 0.5,
      confidence: Math.min(0.7, score),
      reasons: redFlags,
      redFlags,
      recommendations: [
        'Monitor activity for suspicious patterns',
        'Require additional verification for high-value operations',
      ],
    };
  }

  // Helper methods
  private async getAccountAge(address: string): Promise<number> {
    // Simplified - would need to find first transaction timestamp
    return 365; // days
  }

  private async getDirectConnections(address: string): Promise<string[]> {
    // Simplified - would query actual transactions
    return [];
  }

  private calculateGraphDensity(relationships: Map<string, string[]>): number {
    // Graph density = 2E / (V * (V-1))
    const V = relationships.size;
    if (V < 2) return 0;

    const E = Array.from(relationships.values()).reduce(
      (sum, conns) => sum + conns.length,
      0
    );

    return (2 * E) / (V * (V - 1));
  }

  private calculateClusteringCoefficient(
    relationships: Map<string, string[]>
  ): number {
    // Simplified clustering coefficient
    return 0.5; // Placeholder
  }
}
