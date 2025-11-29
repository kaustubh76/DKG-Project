import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
  Tool,
} from '@modelcontextprotocol/sdk/types.js';
import { ZKProofAgent } from './agents/zk-proof-agent.js';
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const pluginConfig = JSON.parse(readFileSync(join(__dirname, 'plugin.json'), 'utf-8'));

/**
 * ZK Proof MCP Server
 *
 * Specialized MCP server for zero-knowledge proof generation and verification
 */
class ZKProofMCP {
  private server: Server;
  private zkProofGenerator: ZKProofAgent;

  constructor() {
    this.server = new Server(
      {
        name: 'zk-proof-generator',
        version: pluginConfig.version,
      },
      {
        capabilities: {
          tools: {},
        },
      }
    );

    this.zkProofGenerator = new ZKProofAgent(pluginConfig.config);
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
          case 'generate_zk_proof':
            return await this.handleZKProofGeneration(args);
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
        name: 'generate_zk_proof',
        description: 'Generate zero-knowledge proof for reputation claims without revealing sensitive data. Supports min_reputation, tier_membership, and stake_threshold claims.',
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
        name: 'verify_reputation_claim',
        description: 'Verify a zero-knowledge proof for a reputation claim. Returns verification status and details without revealing the underlying data.',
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

    console.error('ZK Proof MCP Server running on stdio');
    console.error(`Version: ${pluginConfig.version}`);
  }
}

const mcpServer = new ZKProofMCP();
mcpServer.start().catch(console.error);
