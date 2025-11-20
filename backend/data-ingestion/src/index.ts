import dotenv from 'dotenv';
import cron from 'node-cron';
import { logger } from './utils/logger';
import { TwitterCollector } from './collectors/twitter.collector';
import { GitHubCollector } from './collectors/github.collector';
import { OnChainCollector } from './collectors/onchain.collector';
import { GraphProcessor } from './processors/graph.processor';

// Load environment variables
dotenv.config();

class DataIngestionService {
  private twitterCollector: TwitterCollector;
  private githubCollector: GitHubCollector;
  private onChainCollector: OnChainCollector;
  private graphProcessor: GraphProcessor;

  constructor() {
    // Initialize collectors
    this.twitterCollector = new TwitterCollector(
      process.env.TWITTER_BEARER_TOKEN || ''
    );

    this.githubCollector = new GitHubCollector(
      process.env.GITHUB_TOKEN || ''
    );

    this.onChainCollector = new OnChainCollector(
      process.env.ETHEREUM_RPC_URL || 'https://eth-mainnet.g.alchemy.com/v2/your_key'
    );

    // Initialize graph processor
    this.graphProcessor = new GraphProcessor(
      process.env.NEO4J_URL || 'bolt://localhost:7687',
      process.env.NEO4J_USER || 'neo4j',
      process.env.NEO4J_PASSWORD || 'password'
    );

    logger.info('Data Ingestion Service initialized');
  }

  /**
   * Collect data for a single user across all platforms
   */
  async collectUserData(identifiers: {
    did: string;
    twitter?: string;
    github?: string;
    ethereum?: string;
  }): Promise<void> {
    try {
      logger.info(`Collecting data for DID: ${identifiers.did}`);

      let twitterGraph, githubGraph, onChainGraph;

      // Collect Twitter data
      if (identifiers.twitter) {
        try {
          twitterGraph = await this.twitterCollector.collectUserGraph(identifiers.twitter);
          logger.info(`✓ Twitter data collected for @${identifiers.twitter}`);
        } catch (error) {
          logger.error(`Failed to collect Twitter data: ${error}`);
        }
      }

      // Collect GitHub data
      if (identifiers.github) {
        try {
          githubGraph = await this.githubCollector.collectUserGraph(identifiers.github);
          logger.info(`✓ GitHub data collected for ${identifiers.github}`);
        } catch (error) {
          logger.error(`Failed to collect GitHub data: ${error}`);
        }
      }

      // Collect on-chain data
      if (identifiers.ethereum) {
        try {
          onChainGraph = await this.onChainCollector.collectAddressGraph(identifiers.ethereum);
          logger.info(`✓ On-chain data collected for ${identifiers.ethereum}`);
        } catch (error) {
          logger.error(`Failed to collect on-chain data: ${error}`);
        }
      }

      // Process and store in Neo4j
      await this.graphProcessor.createCompositeProfile(
        identifiers.did,
        twitterGraph,
        githubGraph,
        onChainGraph
      );

      logger.info(`✅ Successfully processed all data for ${identifiers.did}`);
    } catch (error) {
      logger.error(`Error collecting user data:`, error);
      throw error;
    }
  }

  /**
   * Batch collect data for multiple users
   */
  async batchCollect(users: Array<{
    did: string;
    twitter?: string;
    github?: string;
    ethereum?: string;
  }>): Promise<void> {
    logger.info(`Starting batch collection for ${users.length} users`);

    for (const user of users) {
      try {
        await this.collectUserData(user);

        // Rate limiting between users
        await this.sleep(5000); // 5 second delay
      } catch (error) {
        logger.error(`Failed to collect data for ${user.did}:`, error);
        continue;
      }
    }

    logger.info('Batch collection completed');
  }

  /**
   * Get graph statistics
   */
  async getStats(): Promise<void> {
    const stats = await this.graphProcessor.getGraphStats();
    logger.info('Graph Statistics:', stats);
  }

  /**
   * Sleep helper
   */
  private sleep(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  /**
   * Shutdown gracefully
   */
  async shutdown(): Promise<void> {
    logger.info('Shutting down Data Ingestion Service...');
    await this.graphProcessor.close();
    logger.info('Service shutdown complete');
  }
}

// Main execution
async function main() {
  const service = new DataIngestionService();

  // Example: Collect data for test users
  const testUsers = [
    {
      did: 'did:example:alice',
      twitter: 'vitalikbuterin', // Example
      github: 'vbuterin',
      ethereum: '0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045', // vitalik.eth
    },
    // Add more test users as needed
  ];

  try {
    // Run initial collection
    logger.info('🚀 Starting Data Ingestion Service...');

    // Collect sample data
    if (process.env.RUN_SAMPLE === 'true') {
      await service.collectUserData(testUsers[0]);
      await service.getStats();
    }

    // Set up scheduled collection (runs every 6 hours)
    cron.schedule('0 */6 * * *', async () => {
      logger.info('📊 Running scheduled data collection...');
      try {
        await service.batchCollect(testUsers);
        await service.getStats();
      } catch (error) {
        logger.error('Scheduled collection failed:', error);
      }
    });

    logger.info('✅ Data Ingestion Service is running');
    logger.info('📅 Scheduled collections: Every 6 hours');

    // Keep the service running
    process.on('SIGINT', async () => {
      await service.shutdown();
      process.exit(0);
    });

    process.on('SIGTERM', async () => {
      await service.shutdown();
      process.exit(0);
    });

  } catch (error) {
    logger.error('Fatal error in main:', error);
    await service.shutdown();
    process.exit(1);
  }
}

// Run if this is the main module
if (require.main === module) {
  main();
}

export default DataIngestionService;
