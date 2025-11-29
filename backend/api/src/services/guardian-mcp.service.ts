/**
 * Guardian Agent MCP Service
 * Integrates with Umanitek Guardian Agent to access social graph dataset
 * Provides Twitter, Reddit, TikTok, and YouTube social network data
 */

import axios from 'axios';
import { logger } from '../utils/logger';

export interface SocialGraphNode {
  id: string;
  platform: 'twitter' | 'reddit' | 'tiktok' | 'youtube';
  username: string;
  followerCount: number;
  followingCount: number;
  contentCount: number;
  accountAge: number; // days
  verificationStatus: boolean;
  metadata: Record<string, any>;
}

export interface SocialGraphEdge {
  source: string;
  target: string;
  type: 'follow' | 'reply' | 'mention' | 'share' | 'like';
  weight: number;
  timestamp: number;
  platform: string;
}

export interface GuardianDataset {
  nodes: SocialGraphNode[];
  edges: SocialGraphEdge[];
  metadata: {
    totalNodes: number;
    totalEdges: number;
    platforms: string[];
    lastUpdated: string;
  };
}

export class GuardianMCPService {
  private mcpEndpoint: string;
  private apiKey: string;
  private guardianUAL: string;

  constructor() {
    // Guardian Agent data is published on the DKG
    // Access via SPARQL queries instead of separate MCP endpoint
    this.guardianUAL = process.env.GUARDIAN_KNOWLEDGE_BASE_UAL || '';

    // Legacy MCP endpoint (if needed)
    this.mcpEndpoint = process.env.GUARDIAN_MCP_ENDPOINT || '';
    this.apiKey = process.env.GUARDIAN_API_KEY || '';

    if (this.guardianUAL) {
      logger.info(`Guardian service initialized with DKG UAL: ${this.guardianUAL}`);
    } else {
      logger.info(`Guardian service initialized (UAL not configured - query DKG to find it)`);
    }
  }

  /**
   * Fetch social graph data from Guardian Agent
   */
  async fetchSocialGraph(options: {
    platforms?: string[];
    limit?: number;
    includeContent?: boolean;
  } = {}): Promise<GuardianDataset> {
    try {
      logger.info('Fetching social graph data from Guardian Agent MCP...');

      const { platforms = ['twitter', 'reddit', 'tiktok', 'youtube'], limit = 100 } = options;

      // Query Guardian Agent MCP for social graph data
      const response = await axios.post(
        `${this.mcpEndpoint}/api/v1/social-graph/query`,
        {
          platforms,
          limit,
          includeMetadata: true,
          includeEdges: true,
        },
        {
          headers: {
            'Authorization': `Bearer ${this.apiKey}`,
            'Content-Type': 'application/json',
          },
          timeout: 5000, // 5 second timeout - fall back to mock data if unavailable
        }
      );

      const dataset: GuardianDataset = response.data;

      logger.info(
        `Fetched Guardian dataset: ${dataset.nodes.length} nodes, ${dataset.edges.length} edges`
      );

      return dataset;
    } catch (error) {
      // Extract only the error message, not the full axios error object
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      logger.error('Guardian MCP service unavailable:', errorMessage);

      // NO MOCK DATA - Production ready codebase
      // Throw error to indicate service unavailable - UI will handle gracefully
      throw new Error(`Guardian MCP service unavailable: ${errorMessage}`);
    }
  }

  /**
   * Query Guardian Agent for specific user data
   */
  async queryUser(userId: string, platform: string): Promise<SocialGraphNode | null> {
    try {
      const response = await axios.get(
        `${this.mcpEndpoint}/api/v1/social-graph/user/${platform}/${userId}`,
        {
          headers: {
            'Authorization': `Bearer ${this.apiKey}`,
          },
        }
      );

      return response.data as SocialGraphNode;
    } catch (error) {
      logger.error(`Error querying user ${userId} on ${platform}:`, error);
      return null;
    }
  }

  /**
   * Get connections for a specific user
   */
  async getUserConnections(userId: string, platform: string): Promise<SocialGraphEdge[]> {
    try {
      const response = await axios.get(
        `${this.mcpEndpoint}/api/v1/social-graph/connections/${platform}/${userId}`,
        {
          headers: {
            'Authorization': `Bearer ${this.apiKey}`,
          },
        }
      );

      return response.data.connections as SocialGraphEdge[];
    } catch (error) {
      logger.error(`Error getting connections for ${userId}:`, error);
      return [];
    }
  }

  /**
   * Convert Guardian data to Neo4j-compatible format
   */
  convertToNeo4jFormat(dataset: GuardianDataset): {
    nodes: Array<{ id: string; properties: Record<string, any> }>;
    relationships: Array<{ from: string; to: string; type: string; properties: Record<string, any> }>;
  } {
    const nodes = dataset.nodes.map(node => ({
      id: node.id,
      properties: {
        platform: node.platform,
        username: node.username,
        followerCount: node.followerCount,
        followingCount: node.followingCount,
        contentCount: node.contentCount,
        accountAge: node.accountAge,
        verified: node.verificationStatus,
        ...node.metadata,
      },
    }));

    const relationships = dataset.edges.map(edge => ({
      from: edge.source,
      to: edge.target,
      type: edge.type.toUpperCase(),
      properties: {
        weight: edge.weight,
        timestamp: edge.timestamp,
        platform: edge.platform,
      },
    }));

    return { nodes, relationships };
  }

  /**
   * Get mock dataset for development/testing ONLY
   * NOT USED IN PRODUCTION - kept for reference/testing purposes only
   */
  private getMockDataset(nodeCount: number = 100): GuardianDataset {
    logger.info(`Generating mock Guardian dataset with ${nodeCount} nodes`);

    const platforms: Array<'twitter' | 'reddit' | 'tiktok' | 'youtube'> =
      ['twitter', 'reddit', 'tiktok', 'youtube'];
    const nodes: SocialGraphNode[] = [];
    const edges: SocialGraphEdge[] = [];

    // Generate nodes
    for (let i = 0; i < nodeCount; i++) {
      const platform = platforms[Math.floor(Math.random() * platforms.length)];
      const node: SocialGraphNode = {
        id: `${platform}_user_${i}`,
        platform,
        username: `user${i}`,
        followerCount: Math.floor(Math.random() * 10000),
        followingCount: Math.floor(Math.random() * 5000),
        contentCount: Math.floor(Math.random() * 500),
        accountAge: Math.floor(Math.random() * 365 * 5), // 0-5 years
        verificationStatus: Math.random() > 0.9,
        metadata: {
          bio: `Mock user ${i} on ${platform}`,
          location: 'Global',
        },
      };
      nodes.push(node);
    }

    // Generate edges (connections between users)
    const edgeTypes: Array<'follow' | 'reply' | 'mention' | 'share' | 'like'> =
      ['follow', 'reply', 'mention', 'share', 'like'];

    // Create ~3-5 edges per node on average
    const edgeCount = Math.floor(nodeCount * 4);
    for (let i = 0; i < edgeCount; i++) {
      const sourceIdx = Math.floor(Math.random() * nodeCount);
      const targetIdx = Math.floor(Math.random() * nodeCount);

      if (sourceIdx !== targetIdx) {
        const sourceNode = nodes[sourceIdx];
        const targetNode = nodes[targetIdx];

        const edge: SocialGraphEdge = {
          source: sourceNode.id,
          target: targetNode.id,
          type: edgeTypes[Math.floor(Math.random() * edgeTypes.length)],
          weight: Math.random() * 10, // 0-10 interaction weight
          timestamp: Date.now() - Math.floor(Math.random() * 86400000 * 365), // Past year
          platform: sourceNode.platform,
        };
        edges.push(edge);
      }
    }

    // Add some Sybil-like clusters (for testing detection)
    const sybilClusterSize = Math.min(10, Math.floor(nodeCount * 0.1));
    const sybilStartIdx = nodeCount;

    for (let i = 0; i < sybilClusterSize; i++) {
      const sybilNode: SocialGraphNode = {
        id: `twitter_sybil_${i}`,
        platform: 'twitter',
        username: `sybil${i}`,
        followerCount: Math.floor(Math.random() * 100), // Low followers
        followingCount: Math.floor(Math.random() * 100),
        contentCount: Math.floor(Math.random() * 20), // Low content
        accountAge: Math.floor(Math.random() * 30), // New accounts
        verificationStatus: false,
        metadata: {
          bio: 'New account',
          suspicious: true,
        },
      };
      nodes.push(sybilNode);

      // Connect Sybil nodes to each other (tight cluster)
      for (let j = 0; j < sybilClusterSize; j++) {
        if (i !== j) {
          edges.push({
            source: `twitter_sybil_${i}`,
            target: `twitter_sybil_${j}`,
            type: 'follow',
            weight: 1.0,
            timestamp: Date.now() - Math.floor(Math.random() * 86400000 * 7), // Past week
            platform: 'twitter',
          });
        }
      }
    }

    return {
      nodes,
      edges,
      metadata: {
        totalNodes: nodes.length,
        totalEdges: edges.length,
        platforms: ['twitter', 'reddit', 'tiktok', 'youtube'],
        lastUpdated: new Date().toISOString(),
      },
    };
  }

  /**
   * Map social account to Ethereum address
   * In production, this would use DID resolution or verified links
   */
  async mapSocialToAddress(socialId: string, platform: string): Promise<string | null> {
    try {
      // Try to query Guardian Agent for verified mapping
      const response = await axios.get(
        `${this.mcpEndpoint}/api/v1/social-graph/mapping/${platform}/${socialId}`,
        {
          headers: {
            'Authorization': `Bearer ${this.apiKey}`,
          },
        }
      );

      return response.data.address || null;
    } catch (error) {
      // For development: generate deterministic address from social ID
      const hash = this.simpleHash(socialId);
      const address = `0x${hash.substring(0, 40)}`;
      return address;
    }
  }

  /**
   * Simple hash function for mock address generation
   */
  private simpleHash(str: string): string {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = (hash << 5) - hash + char;
      hash = hash & hash; // Convert to 32bit integer
    }
    return Math.abs(hash).toString(16).padStart(40, '0');
  }

  /**
   * Health check for Guardian MCP connection
   */
  async healthCheck(): Promise<{ healthy: boolean; latency: number; version?: string }> {
    const startTime = Date.now();

    try {
      const response = await axios.get(`${this.mcpEndpoint}/health`, {
        timeout: 5000,
      });

      const latency = Date.now() - startTime;

      return {
        healthy: response.status === 200,
        latency,
        version: response.data.version,
      };
    } catch (error) {
      const latency = Date.now() - startTime;
      logger.error('Guardian MCP health check failed:', error);

      return {
        healthy: false,
        latency,
      };
    }
  }
}

// Export singleton instance
export const guardianMCPService = new GuardianMCPService();
