import { Request, Response } from 'express';
import { spawn } from 'child_process';
import path from 'path';

/**
 * MCP Integration Controller
 *
 * Integrates the custom Reputation Intelligence MCP Agent plugin
 * with the backend API, providing endpoints for:
 * - Sybil attack detection
 * - Reputation scoring
 * - ZK proof generation
 * - Governance recommendations
 * - Network graph analysis
 */
export class MCPIntegrationController {
  private mcpServerPath: string;

  constructor() {
    // Path to the compiled MCP server
    this.mcpServerPath = path.join(
      __dirname,
      '../../../../dkg-edge-node-fork/plugins/reputation-intelligence-mcp/dist/mcp-server.js'
    );
  }

  /**
   * Call MCP tool via stdio communication
   */
  private async callMCPTool(toolName: string, args: any): Promise<any> {
    return new Promise((resolve, reject) => {
      const mcpProcess = spawn('node', [this.mcpServerPath], {
        env: {
          ...process.env,
          ANTHROPIC_API_KEY: process.env.ANTHROPIC_API_KEY,
          DKG_PUBLIC_KEY: process.env.DKG_PUBLIC_KEY,
          DKG_PRIVATE_KEY: process.env.DKG_PRIVATE_KEY,
        },
      });

      let stdout = '';
      let stderr = '';

      // Build MCP request
      const request = {
        jsonrpc: '2.0',
        id: Date.now(),
        method: 'tools/call',
        params: {
          name: toolName,
          arguments: args,
        },
      };

      mcpProcess.stdin.write(JSON.stringify(request) + '\n');
      mcpProcess.stdin.end();

      mcpProcess.stdout.on('data', (data) => {
        stdout += data.toString();
      });

      mcpProcess.stderr.on('data', (data) => {
        stderr += data.toString();
      });

      mcpProcess.on('close', (code) => {
        if (code !== 0) {
          reject(new Error(`MCP process exited with code ${code}: ${stderr}`));
          return;
        }

        try {
          // Parse MCP response
          const lines = stdout.trim().split('\n');
          const lastLine = lines[lines.length - 1];
          const response = JSON.parse(lastLine);

          if (response.error) {
            reject(new Error(response.error.message));
          } else {
            resolve(response.result);
          }
        } catch (error) {
          reject(new Error(`Failed to parse MCP response: ${error}`));
        }
      });

      // Timeout after 30 seconds
      setTimeout(() => {
        mcpProcess.kill();
        reject(new Error('MCP tool call timed out'));
      }, 30000);
    });
  }

  /**
   * Detect sybil attacks for an address
   * POST /api/v1/mcp/detect-sybil
   */
  async detectSybil(req: Request, res: Response) {
    try {
      const { address, depth = 3 } = req.body;

      if (!address) {
        return res.status(400).json({
          success: false,
          error: 'Address is required',
        });
      }

      console.log(`[MCP] Detecting sybil for address: ${address} (depth: ${depth})`);

      const result = await this.callMCPTool('detect_sybil', { address, depth });

      res.json({
        success: true,
        data: result,
      });
    } catch (error) {
      console.error('[MCP] Sybil detection error:', error);
      res.status(500).json({
        success: false,
        error: error instanceof Error ? error.message : 'Sybil detection failed',
      });
    }
  }

  /**
   * Calculate reputation score for an address
   * POST /api/v1/mcp/calculate-reputation
   */
  async calculateReputation(req: Request, res: Response) {
    try {
      const {
        address,
        includeStaking = true,
        includeDKGActivity = true,
      } = req.body;

      if (!address) {
        return res.status(400).json({
          success: false,
          error: 'Address is required',
        });
      }

      console.log(`[MCP] Calculating reputation for address: ${address}`);

      const result = await this.callMCPTool('calculate_reputation', {
        address,
        includeStaking,
        includeDKGActivity,
      });

      res.json({
        success: true,
        data: result,
      });
    } catch (error) {
      console.error('[MCP] Reputation calculation error:', error);
      res.status(500).json({
        success: false,
        error: error instanceof Error ? error.message : 'Reputation calculation failed',
      });
    }
  }

  /**
   * Generate ZK proof for reputation claim
   * POST /api/v1/mcp/generate-zk-proof
   */
  async generateZKProof(req: Request, res: Response) {
    try {
      const { address, claimType, threshold } = req.body;

      if (!address || !claimType || threshold === undefined) {
        return res.status(400).json({
          success: false,
          error: 'Address, claimType, and threshold are required',
        });
      }

      console.log(`[MCP] Generating ZK proof for ${address}: ${claimType} >= ${threshold}`);

      const result = await this.callMCPTool('generate_zk_proof', {
        address,
        claimType,
        threshold,
      });

      res.json({
        success: true,
        data: result,
      });
    } catch (error) {
      console.error('[MCP] ZK proof generation error:', error);
      res.status(500).json({
        success: false,
        error: error instanceof Error ? error.message : 'ZK proof generation failed',
      });
    }
  }

  /**
   * Get AI-powered governance recommendation
   * POST /api/v1/mcp/governance-recommendation
   */
  async getGovernanceRecommendation(req: Request, res: Response) {
    try {
      const {
        proposalId,
        voterAddress,
        analysisDepth = 'standard',
      } = req.body;

      if (!proposalId || !voterAddress) {
        return res.status(400).json({
          success: false,
          error: 'proposalId and voterAddress are required',
        });
      }

      console.log(`[MCP] Getting governance recommendation for proposal: ${proposalId}`);

      const result = await this.callMCPTool('get_governance_recommendation', {
        proposalId,
        voterAddress,
        analysisDepth,
      });

      res.json({
        success: true,
        data: result,
      });
    } catch (error) {
      console.error('[MCP] Governance recommendation error:', error);
      res.status(500).json({
        success: false,
        error: error instanceof Error ? error.message : 'Governance recommendation failed',
      });
    }
  }

  /**
   * Analyze network graph
   * POST /api/v1/mcp/analyze-network-graph
   */
  async analyzeNetworkGraph(req: Request, res: Response) {
    try {
      const {
        centerAddress,
        maxNodes = 100,
        includePageRank = true,
      } = req.body;

      if (!centerAddress) {
        return res.status(400).json({
          success: false,
          error: 'centerAddress is required',
        });
      }

      console.log(`[MCP] Analyzing network graph centered at: ${centerAddress}`);

      const result = await this.callMCPTool('analyze_network_graph', {
        centerAddress,
        maxNodes,
        includePageRank,
      });

      res.json({
        success: true,
        data: result,
      });
    } catch (error) {
      console.error('[MCP] Network graph analysis error:', error);
      res.status(500).json({
        success: false,
        error: error instanceof Error ? error.message : 'Network graph analysis failed',
      });
    }
  }

  /**
   * Verify reputation claim with ZK proof
   * POST /api/v1/mcp/verify-reputation-claim
   */
  async verifyReputationClaim(req: Request, res: Response) {
    try {
      const { proof, publicInputs } = req.body;

      if (!proof || !publicInputs) {
        return res.status(400).json({
          success: false,
          error: 'proof and publicInputs are required',
        });
      }

      console.log('[MCP] Verifying reputation claim');

      const result = await this.callMCPTool('verify_reputation_claim', {
        proof,
        publicInputs,
      });

      res.json({
        success: true,
        data: result,
      });
    } catch (error) {
      console.error('[MCP] Reputation claim verification error:', error);
      res.status(500).json({
        success: false,
        error: error instanceof Error ? error.message : 'Reputation claim verification failed',
      });
    }
  }

  /**
   * Health check for MCP integration
   * GET /api/v1/mcp/health
   */
  async health(req: Request, res: Response) {
    try {
      // Check if MCP server file exists
      const fs = require('fs');
      const exists = fs.existsSync(this.mcpServerPath);

      res.json({
        success: true,
        data: {
          mcpServerPath: this.mcpServerPath,
          mcpServerExists: exists,
          status: exists ? 'ready' : 'mcp_server_not_found',
        },
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error instanceof Error ? error.message : 'Health check failed',
      });
    }
  }
}

export default new MCPIntegrationController();
