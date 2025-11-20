import neo4j, { Driver, Session } from 'neo4j-driver';
import { logger } from '../utils/logger';
import { TwitterGraph } from '../collectors/twitter.collector';
import { GitHubGraph } from '../collectors/github.collector';
import { OnChainGraph } from '../collectors/onchain.collector';

export class GraphProcessor {
  private driver: Driver;

  constructor(uri: string, user: string, password: string) {
    this.driver = neo4j.driver(uri, neo4j.auth.basic(user, password));
    logger.info('GraphProcessor initialized');
  }

  /**
   * Process and store Twitter graph data
   */
  async processTwitterGraph(did: string, graph: TwitterGraph): Promise<void> {
    const session: Session = this.driver.session();

    try {
      logger.info(`Processing Twitter graph for ${did}`);

      // Create user node
      await session.run(
        `
        MERGE (u:User {id: $did})
        SET u.twitter_username = $username,
            u.twitter_name = $name,
            u.twitter_followers = $followers,
            u.twitter_following = $following,
            u.twitter_tweets = $tweets,
            u.twitter_verified = $verified,
            u.twitter_created_at = datetime($createdAt),
            u.account_age = $accountAge,
            u.lastUpdated = datetime()
        `,
        {
          did,
          username: graph.user.username,
          name: graph.user.name,
          followers: graph.user.followersCount,
          following: graph.user.followingCount,
          tweets: graph.user.tweetCount,
          verified: graph.user.verified,
          createdAt: graph.user.createdAt.toISOString(),
          accountAge: this.calculateAccountAge(graph.user.createdAt),
        }
      );

      // Create follower relationships
      for (const follower of graph.followers) {
        const weight = graph.interactions.get(follower) || 1.0;

        await session.run(
          `
          MERGE (follower:User {id: $followerId})
          ON CREATE SET follower.twitter_username = $followerUsername
          MERGE (follower)-[r:FOLLOWS]->(u:User {id: $did})
          SET r.weight = $weight,
              r.source = 'twitter',
              r.timestamp = datetime()
          `,
          {
            did,
            followerId: `twitter:${follower}`,
            followerUsername: follower,
            weight,
          }
        );
      }

      // Create following relationships
      for (const followed of graph.following) {
        const weight = graph.interactions.get(followed) || 1.0;

        await session.run(
          `
          MERGE (u:User {id: $did})
          MERGE (followed:User {id: $followedId})
          ON CREATE SET followed.twitter_username = $followedUsername
          MERGE (u)-[r:FOLLOWS]->(followed)
          SET r.weight = $weight,
              r.source = 'twitter',
              r.timestamp = datetime()
          `,
          {
            did,
            followedId: `twitter:${followed}`,
            followedUsername: followed,
            weight,
          }
        );
      }

      logger.info(`Successfully processed Twitter graph for ${did}`);
    } catch (error) {
      logger.error(`Error processing Twitter graph for ${did}:`, error);
      throw error;
    } finally {
      await session.close();
    }
  }

  /**
   * Process and store GitHub graph data
   */
  async processGitHubGraph(did: string, graph: GitHubGraph): Promise<void> {
    const session: Session = this.driver.session();

    try {
      logger.info(`Processing GitHub graph for ${did}`);

      // Create/update user node
      await session.run(
        `
        MERGE (u:User {id: $did})
        SET u.github_username = $username,
            u.github_name = $name,
            u.github_followers = $followers,
            u.github_following = $following,
            u.github_repos = $repos,
            u.github_created_at = datetime($createdAt),
            u.github_commits = $commits,
            u.github_prs = $prs,
            u.github_issues = $issues,
            u.github_reviews = $reviews,
            u.lastUpdated = datetime()
        `,
        {
          did,
          username: graph.user.username,
          name: graph.user.name,
          followers: graph.user.followers,
          following: graph.user.following,
          repos: graph.user.publicRepos,
          createdAt: graph.user.createdAt.toISOString(),
          commits: graph.contributions.totalCommits,
          prs: graph.contributions.totalPRs,
          issues: graph.contributions.totalIssues,
          reviews: graph.contributions.totalReviews,
        }
      );

      // Create follower relationships
      for (const follower of graph.followers) {
        const weight = graph.interactionWeights.get(follower) || 1.0;

        await session.run(
          `
          MERGE (follower:User {id: $followerId})
          ON CREATE SET follower.github_username = $followerUsername
          MERGE (follower)-[r:FOLLOWS]->(u:User {id: $did})
          SET r.weight = $weight,
              r.source = 'github',
              r.timestamp = datetime()
          `,
          {
            did,
            followerId: `github:${follower}`,
            followerUsername: follower,
            weight,
          }
        );
      }

      // Create collaboration relationships (stronger signal)
      for (const collaborator of graph.collaborators) {
        const weight = graph.interactionWeights.get(collaborator) || 3.0;

        await session.run(
          `
          MERGE (u:User {id: $did})
          MERGE (collab:User {id: $collabId})
          ON CREATE SET collab.github_username = $collabUsername
          MERGE (u)-[r:COLLABORATED_WITH]->(collab)
          SET r.weight = $weight,
              r.source = 'github',
              r.timestamp = datetime()
          `,
          {
            did,
            collabId: `github:${collaborator}`,
            collabUsername: collaborator,
            weight,
          }
        );
      }

      logger.info(`Successfully processed GitHub graph for ${did}`);
    } catch (error) {
      logger.error(`Error processing GitHub graph for ${did}:`, error);
      throw error;
    } finally {
      await session.close();
    }
  }

  /**
   * Process and store on-chain graph data
   */
  async processOnChainGraph(did: string, graph: OnChainGraph): Promise<void> {
    const session: Session = this.driver.session();

    try {
      logger.info(`Processing on-chain graph for ${did}`);

      // Create/update user node
      await session.run(
        `
        MERGE (u:User {id: $did})
        SET u.eth_address = $address,
            u.transaction_count = $txCount,
            u.unique_interactions = $uniqueInteractions,
            u.total_value_transferred = $totalValue,
            u.contract_interactions = $contractInteractions,
            u.first_tx_date = datetime($firstTxDate),
            u.nft_count = $nftCount,
            u.lastUpdated = datetime()
        `,
        {
          did,
          address: graph.user.address,
          txCount: graph.user.transactionCount,
          uniqueInteractions: graph.user.uniqueInteractions.length,
          totalValue: graph.user.totalValueTransferred,
          contractInteractions: graph.user.contractInteractions,
          firstTxDate: graph.user.firstTransactionDate.toISOString(),
          nftCount: graph.user.nftCount,
        }
      );

      // Create transaction relationships
      for (const [address, data] of graph.interactions) {
        await session.run(
          `
          MERGE (u:User {id: $did})
          MERGE (other:User {id: $otherId})
          ON CREATE SET other.eth_address = $otherAddress
          MERGE (u)-[r:TRANSACTED]->(other)
          SET r.transaction_count = $txCount,
              r.total_value = $totalValue,
              r.weight = $weight,
              r.first_interaction = datetime($firstInteraction),
              r.last_interaction = datetime($lastInteraction),
              r.source = 'ethereum',
              r.timestamp = datetime()
          `,
          {
            did,
            otherId: `eth:${address}`,
            otherAddress: address,
            txCount: data.transactionCount,
            totalValue: data.totalValue,
            weight: data.weight,
            firstInteraction: data.firstInteraction.toISOString(),
            lastInteraction: data.lastInteraction.toISOString(),
          }
        );
      }

      logger.info(`Successfully processed on-chain graph for ${did}`);
    } catch (error) {
      logger.error(`Error processing on-chain graph for ${did}:`, error);
      throw error;
    } finally {
      await session.close();
    }
  }

  /**
   * Create composite user profile from multiple sources
   */
  async createCompositeProfile(
    did: string,
    twitter?: TwitterGraph,
    github?: GitHubGraph,
    onChain?: OnChainGraph
  ): Promise<void> {
    const session: Session = this.driver.session();

    try {
      logger.info(`Creating composite profile for ${did}`);

      // Process each data source
      if (twitter) {
        await this.processTwitterGraph(did, twitter);
      }

      if (github) {
        await this.processGitHubGraph(did, github);
      }

      if (onChain) {
        await this.processOnChainGraph(did, onChain);
      }

      // Calculate composite metrics
      await session.run(
        `
        MATCH (u:User {id: $did})
        SET u.data_sources = [
          CASE WHEN u.twitter_username IS NOT NULL THEN 'twitter' ELSE NULL END,
          CASE WHEN u.github_username IS NOT NULL THEN 'github' ELSE NULL END,
          CASE WHEN u.eth_address IS NOT NULL THEN 'ethereum' ELSE NULL END
        ],
        u.total_followers = coalesce(u.twitter_followers, 0) + coalesce(u.github_followers, 0),
        u.total_following = coalesce(u.twitter_following, 0) + coalesce(u.github_following, 0)
        `,
        { did }
      );

      logger.info(`Successfully created composite profile for ${did}`);
    } catch (error) {
      logger.error(`Error creating composite profile for ${did}:`, error);
      throw error;
    } finally {
      await session.close();
    }
  }

  /**
   * Get graph statistics
   */
  async getGraphStats(): Promise<{
    totalUsers: number;
    totalRelationships: number;
    averageDegree: number;
  }> {
    const session: Session = this.driver.session();

    try {
      const result = await session.run(`
        MATCH (u:User)
        OPTIONAL MATCH (u)-[r]-()
        RETURN count(DISTINCT u) as totalUsers,
               count(r) as totalRelationships,
               avg(size((u)-[]-()) ) as averageDegree
      `);

      const record = result.records[0];

      return {
        totalUsers: record.get('totalUsers').toNumber(),
        totalRelationships: record.get('totalRelationships').toNumber(),
        averageDegree: record.get('averageDegree') || 0,
      };
    } finally {
      await session.close();
    }
  }

  /**
   * Calculate account age in days
   */
  private calculateAccountAge(createdAt: Date): number {
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - createdAt.getTime());
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  }

  /**
   * Close database connection
   */
  async close(): Promise<void> {
    await this.driver.close();
    logger.info('GraphProcessor connection closed');
  }
}
