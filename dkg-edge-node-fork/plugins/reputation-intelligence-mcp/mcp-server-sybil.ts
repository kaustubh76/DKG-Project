import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
  Tool,
} from '@modelcontextprotocol/sdk/types.js';
import { SybilDetectorAgent } from './agents/sybil-detector-agent.js';
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const pluginConfig = JSON.parse(readFileSync(join(__dirname, 'plugin.json'), 'utf-8'));

/**
 * Sybil Detection MCP Server
 *
 * Specialized MCP server for Sybil attack detection
 */
class SybilDetectionMCP {
  private server: Server;
  private sybilDetector: SybilDetectorAgent;

  constructor() {
    this.server = new Server(
      {
        name: 'sybil-detector',
        version: pluginConfig.version,
      },
      {
        capabilities: {
          tools: {},
        },
      }
    );

    this.sybilDetector = new SybilDetectorAgent(pluginConfig.config);
    this.setupHandlers();
  }

  private setupHandlers() {
    this.server.setRequestHandler(ListToolsRequestSchema, async () => ({
      tools: this.getTools(),
    }));

    this.server.setRequestHandler(CallToolRequestSchema, async (request) => {
      const { name, arguments: args } = request.params;

      try {
        if (name === 'detect_sybil') {
          return await this.handleSybilDetection(args);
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
        name: 'detect_sybil',
        description: 'Detect potential sybil attacks by analyzing on-chain behavior patterns and social graph connections. Uses 7-factor ML analysis including transaction patterns, account age, social connections, and DKG activity.',
        inputSchema: {
          type: 'object',
          properties: {
            address: {
              type: 'string',
              description: 'Ethereum address to analyze for sybil behavior',
            },
            depth: {
              type: 'number',
              description: 'Graph traversal depth for connection analysis (default: 3)',
              default: 3,
            },
          },
          required: ['address'],
        },
      },
    ];
  }

  private async handleSybilDetection(args: any) {
    const result = await this.sybilDetector.detectSybil(args.address, args.depth || 3);

    // Format as readable markdown text instead of JSON string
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

  async start() {
    const transport = new StdioServerTransport();
    await this.server.connect(transport);

    console.error('Sybil Detection MCP Server running on stdio');
    console.error(`Version: ${pluginConfig.version}`);
  }
}

const mcpServer = new SybilDetectionMCP();
mcpServer.start().catch(console.error);
