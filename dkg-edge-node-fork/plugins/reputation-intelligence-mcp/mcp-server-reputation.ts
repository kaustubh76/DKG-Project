import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
  Tool,
} from '@modelcontextprotocol/sdk/types.js';
import { ReputationScorerAgent } from './agents/reputation-scorer-agent.js';
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const pluginConfig = JSON.parse(readFileSync(join(__dirname, 'plugin.json'), 'utf-8'));

/**
 * Reputation Scoring MCP Server
 *
 * Specialized MCP server for multi-dimensional reputation calculation
 */
class ReputationScoringMCP {
  private server: Server;
  private reputationScorer: ReputationScorerAgent;

  constructor() {
    this.server = new Server(
      {
        name: 'reputation-scorer',
        version: pluginConfig.version,
      },
      {
        capabilities: {
          tools: {},
        },
      }
    );

    this.reputationScorer = new ReputationScorerAgent(pluginConfig.config);
    this.setupHandlers();
  }

  private setupHandlers() {
    this.server.setRequestHandler(ListToolsRequestSchema, async () => ({
      tools: this.getTools(),
    }));

    this.server.setRequestHandler(CallToolRequestSchema, async (request) => {
      const { name, arguments: args } = request.params;

      try {
        switch (name) {
          case 'calculate_reputation':
            return await this.handleReputationScoring(args);
          case 'analyze_network_graph':
            return await this.handleNetworkGraphAnalysis(args);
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
        name: 'calculate_reputation',
        description: 'Calculate multi-dimensional reputation score from DKG knowledge assets, staking history, and on-chain activity. Returns total score, tier, breakdown, and recommendations.',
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
        name: 'analyze_network_graph',
        description: 'Analyze reputation network graph to identify clusters, influencers, and anomalies. Includes PageRank calculation and community detection.',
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
    ];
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

  async start() {
    const transport = new StdioServerTransport();
    await this.server.connect(transport);

    console.error('Reputation Scoring MCP Server running on stdio');
    console.error(`Version: ${pluginConfig.version}`);
  }
}

const mcpServer = new ReputationScoringMCP();
mcpServer.start().catch(console.error);
