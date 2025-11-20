/**
 * Graph Ingestion Service
 * Ingests social graph data from Guardian MCP into Neo4j
 * Prepares data for PageRank reputation calculation
 */

import { guardianMCPService, GuardianDataset } from './guardian-mcp.service';
import { graphDBService } from './graphdb.service';
import { web3Service } from './web3.service';
import { logger } from '../utils/logger';

export interface IngestionResult {
  nodesCreated: number;
  edgesCreated: number;
  addressesMapped: number;
  duration: number;
  errors: string[];
}

export class GraphIngestionService {
  /**
   * Ingest Guardian social graph data into Neo4j
   */
  async ingestGuardianData(options: {
    platforms?: string[];
    limit?: number;
    mapToAddresses?: boolean;
  } = {}): Promise<IngestionResult> {
    const startTime = Date.now();
    const errors: string[] = [];

    try {
      logger.info('🚀 Starting Guardian data ingestion...');

      // Step 1: Fetch data from Guardian MCP
      logger.info('Step 1: Fetching social graph from Guardian MCP...');
      const dataset = await guardianMCPService.fetchSocialGraph(options);

      if (dataset.nodes.length === 0) {
        logger.warn('No nodes received from Guardian MCP');
        return {
          nodesCreated: 0,
          edgesCreated: 0,
          addressesMapped: 0,
          duration: Date.now() - startTime,
          errors: ['No data received from Guardian MCP'],
        };
      }

      // Step 2: Map social accounts to Ethereum addresses (if requested)
      let addressMapping: Map<string, string> = new Map();

      if (options.mapToAddresses) {
        logger.info('Step 2: Mapping social accounts to Ethereum addresses...');
        addressMapping = await this.mapAccountsToAddresses(dataset);
        logger.info(`Mapped ${addressMapping.size} accounts to addresses`);
      }

      // Step 3: Get staking data for mapped addresses
      logger.info('Step 3: Fetching staking data for addresses...');
      const stakingData = await this.fetchStakingData(addressMapping);

      // Step 4: Create nodes in Neo4j
      logger.info('Step 4: Creating nodes in Neo4j...');
      const nodesCreated = await this.createNodes(dataset, addressMapping, stakingData);

      // Step 5: Create relationships in Neo4j
      logger.info('Step 5: Creating relationships in Neo4j...');
      const edgesCreated = await this.createRelationships(dataset);

      // Step 6: Create indices for performance
      logger.info('Step 6: Creating indices...');
      await this.createIndices();

      const duration = Date.now() - startTime;

      logger.info(
        `✅ Ingestion complete: ${nodesCreated} nodes, ${edgesCreated} edges in ${duration}ms`
      );

      return {
        nodesCreated,
        edgesCreated,
        addressesMapped: addressMapping.size,
        duration,
        errors,
      };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      logger.error('Error during graph ingestion:', errorMessage);

      // Make sure we only push simple strings to errors array
      if (!errors.includes(errorMessage)) {
        errors.push(errorMessage);
      }

      return {
        nodesCreated: 0,
        edgesCreated: 0,
        addressesMapped: 0,
        duration: Date.now() - startTime,
        errors,
      };
    }
  }

  /**
   * Map social accounts to Ethereum addresses
   */
  private async mapAccountsToAddresses(dataset: GuardianDataset): Promise<Map<string, string>> {
    const mapping = new Map<string, string>();

    // Process in batches to avoid overwhelming the MCP service
    const batchSize = 100;
    const nodes = dataset.nodes;

    for (let i = 0; i < nodes.length; i += batchSize) {
      const batch = nodes.slice(i, i + batchSize);

      const promises = batch.map(async node => {
        try {
          const address = await guardianMCPService.mapSocialToAddress(node.id, node.platform);
          if (address) {
            mapping.set(node.id, address);
          }
        } catch (error) {
          logger.warn(`Failed to map ${node.id}: ${error}`);
        }
      });

      await Promise.all(promises);
    }

    return mapping;
  }

  /**
   * Fetch staking data for addresses
   */
  private async fetchStakingData(
    addressMapping: Map<string, string>
  ): Promise<Map<string, { trac: bigint; neuro: bigint; total: bigint }>> {
    const stakingData = new Map();

    if (addressMapping.size === 0) {
      return stakingData;
    }

    const addresses = Array.from(addressMapping.values());
    const batchSize = 50;

    for (let i = 0; i < addresses.length; i += batchSize) {
      const batch = addresses.slice(i, i + batchSize);

      const promises = batch.map(async address => {
        try {
          const stakeInfo = await web3Service.getUserStake(address);
          const totalStaked = await web3Service.getTotalStaked(address);

          stakingData.set(address, {
            trac: stakeInfo.tracAmount,
            neuro: stakeInfo.neuroAmount,
            total: totalStaked,
          });
        } catch (error) {
          logger.warn(`Failed to get stake for ${address}: ${error}`);
        }
      });

      await Promise.all(promises);
    }

    return stakingData;
  }

  /**
   * Create nodes in Neo4j
   */
  private async createNodes(
    dataset: GuardianDataset,
    addressMapping: Map<string, string>,
    stakingData: Map<string, { trac: bigint; neuro: bigint; total: bigint }>
  ): Promise<number> {
    let created = 0;

    // Use batch processing for better performance
    const batchSize = 500;
    const nodes = dataset.nodes;

    for (let i = 0; i < nodes.length; i += batchSize) {
      const batch = nodes.slice(i, i + batchSize);

      const cypherQuery = `
        UNWIND $nodes AS node
        MERGE (u:User {id: node.id})
        SET u.platform = node.platform,
            u.username = node.username,
            u.follower_count = node.followerCount,
            u.following_count = node.followingCount,
            u.content_count = node.contentCount,
            u.account_age = node.accountAge,
            u.verified = node.verified,
            u.eth_address = node.ethAddress,
            u.staked_trac = node.stakedTrac,
            u.staked_neuro = node.stakedNeuro,
            u.total_staked = node.totalStaked,
            u.metadata = node.metadata,
            u.lastUpdated = datetime()
        RETURN count(u) as count
      `;

      const nodeData = batch.map(node => {
        const ethAddress = addressMapping.get(node.id) || null;
        const stake = ethAddress ? stakingData.get(ethAddress) : null;

        return {
          id: node.id,
          platform: node.platform,
          username: node.username,
          followerCount: node.followerCount,
          followingCount: node.followingCount,
          contentCount: node.contentCount,
          accountAge: node.accountAge,
          verified: node.verificationStatus,
          ethAddress,
          stakedTrac: stake ? Number(stake.trac) / 1e18 : 0,
          stakedNeuro: stake ? Number(stake.neuro) / 1e18 : 0,
          totalStaked: stake ? Number(stake.total) / 1e18 : 0,
          metadata: JSON.stringify(node.metadata),
        };
      });

      try {
        const result = await graphDBService.runQuery(cypherQuery, { nodes: nodeData });
        const count = result[0]?.count || batch.length;
        created += count;
      } catch (error) {
        logger.error(`Error creating nodes batch ${i}-${i + batchSize}:`, error);
      }
    }

    return created;
  }

  /**
   * Create relationships in Neo4j
   */
  private async createRelationships(dataset: GuardianDataset): Promise<number> {
    let created = 0;

    const batchSize = 1000;
    const edges = dataset.edges;

    for (let i = 0; i < edges.length; i += batchSize) {
      const batch = edges.slice(i, i + batchSize);

      const cypherQuery = `
        UNWIND $edges AS edge
        MATCH (source:User {id: edge.source})
        MATCH (target:User {id: edge.target})
        MERGE (source)-[r:${this.getRelationshipType('INTERACTS_WITH')}]->(target)
        SET r.type = edge.type,
            r.weight = edge.weight,
            r.timestamp = edge.timestamp,
            r.platform = edge.platform
        RETURN count(r) as count
      `;

      const edgeData = batch.map(edge => ({
        source: edge.source,
        target: edge.target,
        type: edge.type,
        weight: edge.weight,
        timestamp: edge.timestamp,
        platform: edge.platform,
      }));

      try {
        const result = await graphDBService.runQuery(cypherQuery, { edges: edgeData });
        const count = result[0]?.count || batch.length;
        created += count;
      } catch (error) {
        logger.error(`Error creating edges batch ${i}-${i + batchSize}:`, error);
      }
    }

    return created;
  }

  /**
   * Create indices for better query performance
   */
  private async createIndices(): Promise<void> {
    const indices = [
      'CREATE INDEX user_id_index IF NOT EXISTS FOR (u:User) ON (u.id)',
      'CREATE INDEX user_address_index IF NOT EXISTS FOR (u:User) ON (u.eth_address)',
      'CREATE INDEX user_platform_index IF NOT EXISTS FOR (u:User) ON (u.platform)',
    ];

    for (const indexQuery of indices) {
      try {
        await graphDBService.runQuery(indexQuery, {});
      } catch (error) {
        logger.warn(`Index creation warning: ${error}`);
      }
    }
  }

  /**
   * Get relationship type (Neo4j requires specific format)
   */
  private getRelationshipType(defaultType: string): string {
    // Neo4j relationship types must be uppercase and use underscores
    return defaultType.toUpperCase().replace(/[^A-Z0-9_]/g, '_');
  }

  /**
   * Get ingestion statistics
   */
  async getIngestionStats(): Promise<{
    totalNodes: number;
    totalEdges: number;
    platforms: string[];
    nodesWithAddresses: number;
    nodesWithStake: number;
    lastIngestion?: string;
    neo4jAvailable: boolean;
  }> {
    try {
      const statsQuery = `
        MATCH (u:User)
        OPTIONAL MATCH (u)-[r]->()
        RETURN
          count(DISTINCT u) as totalNodes,
          count(DISTINCT r) as totalEdges,
          collect(DISTINCT u.platform) as platforms,
          sum(CASE WHEN u.eth_address IS NOT NULL THEN 1 ELSE 0 END) as nodesWithAddresses,
          sum(CASE WHEN u.total_staked > 0 THEN 1 ELSE 0 END) as nodesWithStake,
          max(u.lastUpdated) as lastIngestion
      `;

      const result = await graphDBService.runQuery(statsQuery, {});

      if (result.length > 0) {
        return {
          totalNodes: result[0].totalNodes || 0,
          totalEdges: result[0].totalEdges || 0,
          platforms: result[0].platforms || [],
          nodesWithAddresses: result[0].nodesWithAddresses || 0,
          nodesWithStake: result[0].nodesWithStake || 0,
          lastIngestion: result[0].lastIngestion?.toString(),
          neo4jAvailable: true,
        };
      }

      return {
        totalNodes: 0,
        totalEdges: 0,
        platforms: [],
        nodesWithAddresses: 0,
        nodesWithStake: 0,
        neo4jAvailable: true,
      };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      logger.warn('Neo4j not available, returning empty stats:', errorMessage);

      // Return empty stats instead of throwing when Neo4j is unavailable
      return {
        totalNodes: 0,
        totalEdges: 0,
        platforms: [],
        nodesWithAddresses: 0,
        nodesWithStake: 0,
        neo4jAvailable: false,
      };
    }
  }

  /**
   * Clear all graph data (use with caution!)
   */
  async clearGraph(): Promise<{ nodesDeleted: number; edgesDeleted: number }> {
    logger.warn('⚠️  Clearing all graph data...');

    try {
      // Delete all relationships first
      const deleteEdgesQuery = `
        MATCH ()-[r]->()
        DELETE r
        RETURN count(r) as deleted
      `;
      const edgeResult = await graphDBService.runQuery(deleteEdgesQuery, {});
      const edgesDeleted = edgeResult[0]?.deleted || 0;

      // Then delete all nodes
      const deleteNodesQuery = `
        MATCH (n:User)
        DELETE n
        RETURN count(n) as deleted
      `;
      const nodeResult = await graphDBService.runQuery(deleteNodesQuery, {});
      const nodesDeleted = nodeResult[0]?.deleted || 0;

      logger.info(`Deleted ${nodesDeleted} nodes and ${edgesDeleted} edges`);

      return { nodesDeleted, edgesDeleted };
    } catch (error) {
      logger.error('Error clearing graph:', error);
      throw error;
    }
  }
}

// Export singleton instance
export const graphIngestionService = new GraphIngestionService();
