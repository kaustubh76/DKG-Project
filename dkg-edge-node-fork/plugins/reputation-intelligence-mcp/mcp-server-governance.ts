import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
  Tool,
} from '@modelcontextprotocol/sdk/types.js';
import { GovernanceAgent } from './agents/governance-agent.js';
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const pluginConfig = JSON.parse(readFileSync(join(__dirname, 'plugin.json'), 'utf-8'));

/**
 * Governance Advisory MCP Server
 *
 * Specialized MCP server for AI-powered governance recommendations
 */
class GovernanceAdvisoryMCP {
  private server: Server;
  private governanceAdvisor: GovernanceAgent;

  constructor() {
    this.server = new Server(
      {
        name: 'governance-advisor',
        version: pluginConfig.version,
      },
      {
        capabilities: {
          tools: {},
        },
      }
    );

    this.governanceAdvisor = new GovernanceAgent(pluginConfig.config);
    this.setupHandlers();
  }

  private setupHandlers() {
    this.server.setRequestHandler(ListToolsRequestSchema, async () => ({
      tools: this.getTools(),
    }));

    this.server.setRequestHandler(CallToolRequestSchema, async (request) => {
      const { name, arguments: args } = request.params;

      try {
        if (name === 'get_governance_recommendation') {
          return await this.handleGovernanceRecommendation(args);
        } else {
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
        name: 'get_governance_recommendation',
        description: 'Get AI-powered governance voting recommendation based on reputation analysis and proposal content. Analyzes historical voting patterns, community alignment, and risk assessment.',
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
              description: 'Depth of AI analysis (quick/standard/deep)',
              default: 'standard',
            },
          },
          required: ['proposalId', 'voterAddress'],
        },
      },
    ];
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

  async start() {
    const transport = new StdioServerTransport();
    await this.server.connect(transport);

    console.error('Governance Advisory MCP Server running on stdio');
    console.error(`Version: ${pluginConfig.version}`);
  }
}

const mcpServer = new GovernanceAdvisoryMCP();
mcpServer.start().catch(console.error);
