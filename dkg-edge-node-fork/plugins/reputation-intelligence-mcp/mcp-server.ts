import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
  Tool,
} from '@modelcontextprotocol/sdk/types.js';
import { SybilDetectorAgent } from './agents/sybil-detector-agent.js';
import { ReputationScorerAgent } from './agents/reputation-scorer-agent.js';
import { ZKProofAgent } from './agents/zk-proof-agent.js';
import { GovernanceAgent } from './agents/governance-agent.js';
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const pluginConfig = JSON.parse(readFileSync(join(__dirname, 'plugin.json'), 'utf-8'));

/**
 * Reputation Intelligence MCP Server
 *
 * This MCP server provides AI-powered reputation intelligence capabilities
 * for the DKG Edge Node, including:
 * - Sybil attack detection
 * - Multi-dimensional reputation scoring
 * - Zero-knowledge proof generation
 * - AI-powered governance recommendations
 */
class ReputationIntelligenceMCP {
  private server: Server;
  private sybilDetector: SybilDetectorAgent;
  private reputationScorer: ReputationScorerAgent;
  private zkProofGenerator: ZKProofAgent;
  private governanceAdvisor: GovernanceAgent;

  constructor() {
    this.server = new Server(
      {
        name: pluginConfig.name,
        version: pluginConfig.version,
      },
      {
        capabilities: {
          tools: {},
        },
      }
    );

    // Initialize AI agents
    this.sybilDetector = new SybilDetectorAgent(pluginConfig.config);
    this.reputationScorer = new ReputationScorerAgent(pluginConfig.config);
    this.zkProofGenerator = new ZKProofAgent(pluginConfig.config);
    this.governanceAdvisor = new GovernanceAgent(pluginConfig.config);

    this.setupHandlers();
  }

  private setupHandlers() {
    // List available tools
    this.server.setRequestHandler(ListToolsRequestSchema, async () => ({
      tools: this.getTools(),
    }));

    // Handle tool execution
    this.server.setRequestHandler(CallToolRequestSchema, async (request) => {
      const { name, arguments: args } = request.params;

      try {
        switch (name) {
          case 'detect_sybil':
            return await this.handleSybilDetection(args);

          case 'calculate_reputation':
            return await this.handleReputationScoring(args);

          case 'generate_zk_proof':
            return await this.handleZKProofGeneration(args);

          case 'get_governance_recommendation':
            return await this.handleGovernanceRecommendation(args);

          case 'analyze_network_graph':
            return await this.handleNetworkGraphAnalysis(args);

          case 'verify_reputation_claim':
            return await this.handleReputationVerification(args);

          default:
            throw new Error(`Unknown tool: ${name}`);
        }
      } catch (error) {
        return {
          content: [
            {
              type: 'text',
              text: `Error executing ${name}: ${error instanceof Error ? error.message : String(error)}`,
            },
          ],
          isError: true,
        };
      }
    });
  }

  private getTools(): Tool[] {
    return [
      {
        name: 'detect_sybil',
        description: 'Detect potential sybil attacks by analyzing on-chain behavior patterns and social graph connections',
        inputSchema: {
          type: 'object',
          properties: {
            address: {
              type: 'string',
              description: 'Ethereum address to analyze for sybil behavior',
            },
            depth: {
              type: 'number',
              description: 'Graph traversal depth for connection analysis',
              default: 3,
            },
          },
          required: ['address'],
        },
      },
      {
        name: 'calculate_reputation',
        description: 'Calculate multi-dimensional reputation score from DKG knowledge assets, staking history, and on-chain activity',
        inputSchema: {
          type: 'object',
          properties: {
            address: {
              type: 'string',
              description: 'Address to calculate reputation for',
            },
            includeStaking: {
              type: 'boolean',
              description: 'Include staking metrics in reputation calculation',
              default: true,
            },
            includeDKGActivity: {
              type: 'boolean',
              description: 'Include DKG node activity in calculation',
              default: true,
            },
          },
          required: ['address'],
        },
      },
      {
        name: 'generate_zk_proof',
        description: 'Generate zero-knowledge proof for reputation claims without revealing sensitive data',
        inputSchema: {
          type: 'object',
          properties: {
            address: {
              type: 'string',
              description: 'Address to generate proof for',
            },
            claimType: {
              type: 'string',
              enum: ['min_reputation', 'tier_membership', 'stake_threshold'],
              description: 'Type of reputation claim to prove',
            },
            threshold: {
              type: 'number',
              description: 'Threshold value for the claim',
            },
          },
          required: ['address', 'claimType', 'threshold'],
        },
      },
      {
        name: 'get_governance_recommendation',
        description: 'Get AI-powered governance voting recommendation based on reputation analysis and proposal content',
        inputSchema: {
          type: 'object',
          properties: {
            proposalId: {
              type: 'string',
              description: 'Governance proposal ID',
            },
            voterAddress: {
              type: 'string',
              description: 'Address of the voter requesting recommendation',
            },
            analysisDepth: {
              type: 'string',
              enum: ['quick', 'standard', 'deep'],
              description: 'Depth of AI analysis',
              default: 'standard',
            },
          },
          required: ['proposalId', 'voterAddress'],
        },
      },
      {
        name: 'analyze_network_graph',
        description: 'Analyze reputation network graph to identify clusters, influencers, and anomalies',
        inputSchema: {
          type: 'object',
          properties: {
            centerAddress: {
              type: 'string',
              description: 'Central address to start graph analysis from',
            },
            maxNodes: {
              type: 'number',
              description: 'Maximum number of nodes to include in analysis',
              default: 100,
            },
            includePageRank: {
              type: 'boolean',
              description: 'Calculate PageRank scores for nodes',
              default: true,
            },
          },
          required: ['centerAddress'],
        },
      },
      {
        name: 'verify_reputation_claim',
        description: 'Verify a zero-knowledge proof for a reputation claim',
        inputSchema: {
          type: 'object',
          properties: {
            proof: {
              type: 'string',
              description: 'ZK proof data to verify',
            },
            publicInputs: {
              type: 'object',
              description: 'Public inputs for proof verification',
            },
          },
          required: ['proof', 'publicInputs'],
        },
      },
    ];
  }

  private async handleSybilDetection(args: any) {
    const result = await this.sybilDetector.detectSybil(args.address, args.depth || 3);

    // Format as readable markdown text
    const text = `# Sybil Detection Results

**Address**: ${args.address}
**Is Sybil**: ${result.isSybil ? '⚠️ YES' : '✅ NO'}
**Confidence**: ${result.confidence}%
**Risk Score**: ${result.score}/100

## Analysis Reasons
${result.reasons.map((r: string) => `- ${r}`).join('\n')}

## Connected Addresses
${result.connectedAddresses?.length > 0 ? result.connectedAddresses.map((a: string) => `- ${a}`).join('\n') : 'None detected'}

## Recommendations
${result.recommendations.map((r: string) => `- ${r}`).join('\n')}`;

    return {
      content: [
        {
          type: 'text',
          text: text,
        },
      ],
    };
  }

  private async handleReputationScoring(args: any) {
    const result = await this.reputationScorer.calculateReputation(
      args.address,
      args.includeStaking !== false,
      args.includeDKGActivity !== false
    );

    // Format as readable markdown text
    const text = `# Reputation Score Analysis

**Address**: ${args.address}
**Total Score**: ${result.totalScore} points
**Tier**: ${result.tier}
**Trend**: ${result.historicalTrend}

## Score Breakdown
- **Staking Score**: ${result.breakdown.stakingScore} points
- **On-Chain Score**: ${result.breakdown.onChainScore} points
- **DKG Activity Score**: ${result.breakdown.dkgActivityScore} points

## Strengths
${result.strengths.map((s: string) => `- ✅ ${s}`).join('\n')}

## Areas for Improvement
${result.weaknesses.map((w: string) => `- ⚠️ ${w}`).join('\n')}

## Metadata
- Transaction Count: ${result.metadata.txCount}
- Balance: ${result.metadata.balance} ETH
- Account Age: ${result.metadata.accountAgeDays} days
- Staked Amount: ${result.metadata.stakedAmount} TRAC
- Staking Tier: ${result.metadata.stakingTier}`;

    return {
      content: [
        {
          type: 'text',
          text: text,
        },
      ],
    };
  }

  private async handleZKProofGeneration(args: any) {
    const result = await this.zkProofGenerator.generateProof(
      args.address,
      args.claimType,
      args.threshold
    );

    // Format as readable markdown text
    const proofStr = JSON.stringify(result.proof);
    const text = `# Zero-Knowledge Proof Generated

**Claim Type**: ${args.claimType}
**Address**: ${args.address}
**Threshold**: ${args.threshold}
**Verified**: ${result.verified ? '✅ YES' : '❌ NO'}

## Proof Details
\`\`\`
${proofStr.substring(0, 100)}...
\`\`\`

## Public Inputs
${Object.entries(result.publicInputs).map(([key, value]) => `- **${key}**: ${value}`).join('\n')}

**Timestamp**: ${new Date(result.timestamp).toISOString()}

ℹ️ This proof allows verification of the claim without revealing the actual reputation score or private data.`;

    return {
      content: [
        {
          type: 'text',
          text: text,
        },
      ],
    };
  }

  private async handleGovernanceRecommendation(args: any) {
    const result = await this.governanceAdvisor.getRecommendation(
      args.proposalId,
      args.voterAddress,
      args.analysisDepth || 'standard'
    );

    // Format as readable markdown text
    const text = `# Governance Voting Recommendation

**Proposal ID**: ${args.proposalId}
**Voter Address**: ${args.voterAddress}
**Analysis Depth**: ${args.analysisDepth || 'standard'}

## Recommendation
**Vote**: ${result.recommendation === 'FOR' ? '✅ FOR' : result.recommendation === 'AGAINST' ? '❌ AGAINST' : '⏸️ ABSTAIN'}
**Confidence**: ${result.confidence}%

## AI Reasoning
${result.reasoning}

## Risk Assessment
${result.riskAssessment}

## Community Alignment
${result.communityAlignment}

## Historical Context
${result.historicalContext}

---
ℹ️ This recommendation is based on AI analysis of on-chain data, reputation scores, and voting patterns. Make your own informed decision.`;

    return {
      content: [
        {
          type: 'text',
          text: text,
        },
      ],
    };
  }

  private async handleNetworkGraphAnalysis(args: any) {
    const result = await this.reputationScorer.analyzeNetworkGraph(
      args.centerAddress,
      args.maxNodes || 100,
      args.includePageRank !== false
    );

    // Format as readable markdown text
    const text = `# Network Graph Analysis

**Center Address**: ${args.centerAddress}
**Total Nodes Analyzed**: ${result.totalNodes}
**Clusters Detected**: ${result.clusters}

## Top Influencers
${result.influencers.map((addr: string, i: number) => `${i + 1}. ${addr}`).join('\n')}

## Anomalies Detected
${result.anomalies.length > 0 ? result.anomalies.map((addr: string) => `- ⚠️ ${addr}`).join('\n') : 'No anomalies detected'}

## PageRank Scores
${Object.entries(result.pageRankScores).slice(0, 5).map(([addr, score]) => `- ${addr}: ${score}`).join('\n')}

## Community Distribution
${Object.entries(result.communityDetection).map(([community, size]) => `- ${community}: ${size} members`).join('\n')}`;

    return {
      content: [
        {
          type: 'text',
          text: text,
        },
      ],
    };
  }

  private async handleReputationVerification(args: any) {
    const result = await this.zkProofGenerator.verifyProof(
      args.proof,
      args.publicInputs
    );

    // Format as readable markdown text
    const text = `# Proof Verification Results

**Status**: ${result.isValid ? '✅ VALID' : '❌ INVALID'}
**Claim Verified**: ${result.claimVerified ? '✅ YES' : '❌ NO'}

## Verification Details
${Object.entries(result.verificationDetails).map(([key, value]) => `- **${key}**: ${value}`).join('\n')}

**Timestamp**: ${new Date(result.timestamp).toISOString()}`;

    return {
      content: [
        {
          type: 'text',
          text: text,
        },
      ],
    };
  }

  async start() {
    const transport = new StdioServerTransport();
    await this.server.connect(transport);

    console.error('Reputation Intelligence MCP Server running on stdio');
    console.error(`Version: ${pluginConfig.version}`);
    console.error(`Capabilities: ${pluginConfig.capabilities.agents.length} agents, ${pluginConfig.capabilities.tools.length} tools`);
  }
}

// Start the MCP server
const mcpServer = new ReputationIntelligenceMCP();
mcpServer.start().catch(console.error);
