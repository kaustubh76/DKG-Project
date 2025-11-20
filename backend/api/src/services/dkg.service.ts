/**
 * DKG Service - OriginTrail Decentralized Knowledge Graph Integration
 * Uses dkg.js SDK to create and query Knowledge Assets
 * NO MOCK IMPLEMENTATION - Real DKG only
 */

import DKG from 'dkg.js';
import { logger } from '../utils/logger';

export interface ReputationAssetData {
  address: string;
  baseScore: number;
  pagerankScore?: number;
  stakingTier: string;
  effectiveScore: number;
  sybilProbability?: number;
  socialProfiles?: Array<{ platform: string; id: string; username: string }>;
  breakdown?: any;
}

export interface SocialGraphAssetData {
  nodes: Array<{ id: string; properties: any }>;
  edges: Array<{ from: string; to: string; type: string }>;
  metadata: any;
}

export class DKGService {
  private dkg: any;
  private enabled: boolean;
  private initialized: boolean = false;

  constructor() {
    this.enabled = process.env.DKG_ENABLED !== 'false';
    if (this.enabled) {
      this.initializeDKG();
    } else {
      logger.info('DKG service is disabled');
    }
  }

  private async initializeDKG() {
    try {
      const nodeUrl = process.env.DKG_NODE_URL || 'http://localhost:8200';
      const port = parseInt(process.env.DKG_NODE_PORT || '8200');
      const blockchain = process.env.DKG_BLOCKCHAIN || 'otp:2043';
      const blockchainRpc = process.env.DKG_BLOCKCHAIN_RPC || process.env.TESTNET_RPC_URL;

      logger.info(`Initializing DKG service...`);
      logger.info(`  Node URL: ${nodeUrl}`);
      logger.info(`  Port: ${port}`);
      logger.info(`  Blockchain: ${blockchain}`);
      logger.info(`  RPC: ${blockchainRpc}`);

      this.dkg = new DKG({
        environment: process.env.DKG_ENVIRONMENT || 'testnet',
        endpoint: nodeUrl,
        port: port,
        blockchain: {
          name: blockchain,
          publicKey: process.env.DKG_PUBLIC_KEY || '',
          privateKey: process.env.DKG_PRIVATE_KEY || '',
          hubContract: process.env.DKG_HUB_CONTRACT || '0xBbfF7Ea6b2Addc1f38A0798329e12C08f03750A6',
          rpc: blockchainRpc,
        },
        maxNumberOfRetries: 30,
        frequency: 2,
        contentType: 'all',
      });

      // Mark as initialized (SDK instance created successfully)
      // Note: node.info() might not work with hosted gateways, but asset operations will work
      this.initialized = true;
      logger.info('✅ DKG service initialized successfully');

      // Optionally test connection (non-blocking)
      try {
        const nodeInfo = await this.dkg.node.info();
        logger.info(`  Node Version: ${nodeInfo.version || 'Unknown'}`);
      } catch (error) {
        logger.warn('⚠️  Node info endpoint unavailable (expected with hosted gateway)');
        logger.info('  Asset creation will work normally');
      }
    } catch (error) {
      logger.error('Failed to initialize DKG service:', error);
      logger.warn('DKG operations will fail until node is available');
      this.initialized = false;
    }
  }

  /**
   * Create a Knowledge Asset for reputation data
   */
  async createReputationAsset(data: ReputationAssetData): Promise<string> {
    if (!this.enabled) {
      throw new Error('DKG service is disabled');
    }

    if (!this.initialized) {
      throw new Error('DKG service not initialized - check if node is running');
    }

    try {
      logger.info(`Creating reputation Knowledge Asset for ${data.address}`);

      // Create proper JSON-LD Knowledge Asset following schema.org standards
      const assetContent = {
        '@context': 'https://schema.org/',
        '@type': ['Dataset', 'CreativeWork'],
        '@id': `urn:dkg:reputation:${data.address}`,
        name: `Reputation Score for ${data.address}`,
        description: `Decentralized reputation score calculated using PageRank, token staking, and Sybil detection for Ethereum address ${data.address}`,

        // Core reputation data
        identifier: data.address,
        ethereumAddress: data.address,

        // Scores
        value: {
          '@type': 'PropertyValue',
          name: 'Effective Reputation Score',
          value: data.effectiveScore,
          maxValue: 1000,
          minValue: 0,
        },

        // Base score
        measurementTechnique: 'Hybrid: PageRank + Token Staking + Sybil Detection',
        variableMeasured: [
          {
            '@type': 'PropertyValue',
            name: 'Base Score',
            value: data.baseScore,
            description: 'On-chain activity and account age score',
          },
          {
            '@type': 'PropertyValue',
            name: 'PageRank Score',
            value: data.pagerankScore || 0,
            description: 'Social graph centrality score',
          },
          {
            '@type': 'PropertyValue',
            name: 'Staking Tier',
            value: data.stakingTier,
            description: 'Token staking tier (Bronze/Silver/Gold/Platinum)',
          },
          {
            '@type': 'PropertyValue',
            name: 'Sybil Probability',
            value: data.sybilProbability || 0,
            maxValue: 100,
            description: 'Likelihood of being a Sybil account (0-100%)',
          },
        ],

        // Breakdown
        additionalProperty: data.breakdown || {},

        // Social profiles if available
        sameAs: data.socialProfiles?.map(p => `${p.platform}:${p.username}`) || [],

        // Metadata
        dateCreated: new Date().toISOString(),
        dateModified: new Date().toISOString(),
        creator: {
          '@type': 'Organization',
          name: 'DKG Social Graph Reputation System',
          description: 'OriginTrail-based decentralized reputation scoring',
        },
        publisher: {
          '@type': 'Organization',
          name: 'OriginTrail DKG',
        },

        // Provenance
        isBasedOn: [
          {
            '@type': 'SoftwareApplication',
            name: 'PageRank Algorithm',
            description: 'Graph-based reputation analysis',
          },
          {
            '@type': 'SmartContract',
            name: 'ReputationStaking',
            identifier: process.env.REPUTATION_STAKING_ADDRESS,
            description: 'Token staking smart contract',
          },
        ],

        license: 'https://creativecommons.org/publicdomain/zero/1.0/',
      };

      // Create the Knowledge Asset on DKG
      const result = await this.dkg.asset.create(assetContent, {
        epochsNum: 2, // Store for 2 epochs
      });

      const ual = result.UAL;
      logger.info(`✅ Created reputation Knowledge Asset: ${ual}`);

      return ual;
    } catch (error: any) {
      logger.error('Error creating reputation asset:', error);
      throw new Error(`DKG asset creation failed: ${error.message}`);
    }
  }

  /**
   * Create a Knowledge Asset for social graph data
   */
  async createSocialGraphAsset(data: SocialGraphAssetData): Promise<string> {
    if (!this.enabled) {
      throw new Error('DKG service is disabled');
    }

    if (!this.initialized) {
      throw new Error('DKG service not initialized');
    }

    try {
      logger.info(`Creating social graph Knowledge Asset with ${data.nodes.length} nodes`);

      const assetContent = {
        '@context': 'https://schema.org/',
        '@type': 'Dataset',
        '@id': `urn:dkg:social-graph:${Date.now()}`,
        name: 'Social Graph Network Data',
        description: 'Decentralized social network graph with nodes and edges',

        // Graph structure
        distribution: {
          '@type': 'DataDownload',
          encodingFormat: 'application/json',
          contentUrl: 'inline',
        },

        // Nodes
        hasPart: data.nodes.map(node => ({
          '@type': 'Thing',
          identifier: node.id,
          ...node.properties,
        })),

        // Metadata
        keywords: ['social-graph', 'reputation', 'network-analysis'],
        spatialCoverage: data.metadata.platforms || [],
        temporalCoverage: new Date().toISOString(),

        dateCreated: new Date().toISOString(),
        creator: {
          '@type': 'Organization',
          name: 'Guardian Agent MCP',
        },
      };

      const result = await this.dkg.asset.create(assetContent, {
        epochsNum: 5,
      });

      const ual = result.UAL;
      logger.info(`✅ Created social graph Knowledge Asset: ${ual}`);

      return ual;
    } catch (error: any) {
      logger.error('Error creating social graph asset:', error);
      throw new Error(`DKG asset creation failed: ${error.message}`);
    }
  }

  /**
   * Get a Knowledge Asset by UAL
   */
  async getAsset(ual: string): Promise<any> {
    if (!this.enabled) {
      throw new Error('DKG service is disabled');
    }

    if (!this.initialized) {
      throw new Error('DKG service not initialized');
    }

    try {
      logger.info(`Fetching asset: ${ual}`);

      const asset = await this.dkg.asset.get(ual);

      logger.info(`✅ Retrieved asset: ${ual}`);
      return asset;
    } catch (error: any) {
      logger.error('Error getting asset:', error);
      throw new Error(`Failed to get asset: ${error.message}`);
    }
  }

  /**
   * Update an existing Knowledge Asset
   */
  async updateAsset(ual: string, updateData: any): Promise<string> {
    if (!this.enabled) {
      throw new Error('DKG service is disabled');
    }

    if (!this.initialized) {
      throw new Error('DKG service not initialized');
    }

    try {
      logger.info(`Updating asset: ${ual}`);

      // Get existing asset
      const existing = await this.getAsset(ual);

      // Merge updates
      const updated = {
        ...existing.assertion,
        dateModified: new Date().toISOString(),
        ...updateData,
      };

      const result = await this.dkg.asset.update(ual, updated, {
        epochsNum: 2,
      });

      logger.info(`✅ Updated asset: ${result.UAL}`);
      return result.UAL;
    } catch (error: any) {
      logger.error('Error updating asset:', error);
      throw new Error(`Failed to update asset: ${error.message}`);
    }
  }

  /**
   * Query Knowledge Assets using SPARQL
   */
  async query(sparqlQuery: string): Promise<any[]> {
    if (!this.enabled) {
      throw new Error('DKG service is disabled');
    }

    if (!this.initialized) {
      throw new Error('DKG service not initialized');
    }

    try {
      logger.info('Executing SPARQL query');

      const results = await this.dkg.graph.query(sparqlQuery, 'SELECT');

      logger.info(`✅ Query returned ${results.length} results`);
      return results;
    } catch (error: any) {
      logger.error('Error executing query:', error);
      throw new Error(`Query failed: ${error.message}`);
    }
  }

  /**
   * Query reputation assets by Ethereum address
   */
  async queryByAddress(address: string): Promise<any[]> {
    if (!this.enabled) {
      return [];
    }

    if (!this.initialized) {
      logger.warn('DKG not initialized, cannot query by address');
      return [];
    }

    try {
      const query = `
        PREFIX schema: <https://schema.org/>

        SELECT ?asset ?score ?tier ?sybilProb ?created
        WHERE {
          ?asset schema:identifier "${address}" .
          ?asset schema:value ?valueNode .
          ?valueNode schema:value ?score .

          OPTIONAL {
            ?asset schema:variableMeasured ?tierNode .
            ?tierNode schema:name "Staking Tier" .
            ?tierNode schema:value ?tier .
          }

          OPTIONAL {
            ?asset schema:variableMeasured ?sybilNode .
            ?sybilNode schema:name "Sybil Probability" .
            ?sybilNode schema:value ?sybilProb .
          }

          OPTIONAL {
            ?asset schema:dateCreated ?created .
          }
        }
        ORDER BY DESC(?created)
        LIMIT 10
      `;

      return await this.query(query);
    } catch (error) {
      logger.error(`Error querying by address ${address}:`, error);
      return [];
    }
  }

  /**
   * Get service statistics
   */
  getStats() {
    return {
      enabled: this.enabled,
      initialized: this.initialized,
      nodeUrl: process.env.DKG_NODE_URL,
      blockchain: process.env.DKG_BLOCKCHAIN,
    };
  }

  /**
   * Check if service is ready
   */
  isReady(): boolean {
    return this.enabled && this.initialized;
  }

  /**
   * Get node information
   */
  async getNodeInfo(): Promise<any> {
    if (!this.initialized) {
      throw new Error('DKG service not initialized');
    }

    try {
      const info = await this.dkg.node.info();
      return info;
    } catch (error: any) {
      logger.error('Error getting node info:', error);
      throw new Error(`Failed to get node info: ${error.message}`);
    }
  }
}

// Export singleton instance
export const dkgService = new DKGService();
