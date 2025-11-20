import { TwitterApi } from 'twitter-api-v2';
import { logger } from '../utils/logger';

export interface TwitterUser {
  id: string;
  username: string;
  name: string;
  followersCount: number;
  followingCount: number;
  tweetCount: number;
  verified: boolean;
  createdAt: Date;
}

export interface TwitterGraph {
  user: TwitterUser;
  followers: string[];
  following: string[];
  interactions: Map<string, number>;
}

export class TwitterCollector {
  private client: TwitterApi;
  private rateLimitBuffer: number = 1000; // 1 second buffer

  constructor(bearerToken: string) {
    this.client = new TwitterApi(bearerToken);
  }

  /**
   * Collect comprehensive Twitter graph data for a user
   */
  async collectUserGraph(username: string): Promise<TwitterGraph> {
    try {
      logger.info(`Starting Twitter data collection for @${username}`);

      // Get user information
      const user = await this.getUserInfo(username);

      // Get followers (limited to 1000 for rate limit management)
      const followers = await this.getFollowers(user.id, 1000);
      logger.info(`Collected ${followers.length} followers for @${username}`);

      // Get following
      const following = await this.getFollowing(user.id, 1000);
      logger.info(`Collected ${following.length} following for @${username}`);

      // Calculate interaction weights based on mutual follows
      const interactions = this.calculateInteractionWeights(followers, following);

      return {
        user,
        followers,
        following,
        interactions,
      };
    } catch (error) {
      logger.error(`Error collecting Twitter data for @${username}:`, error);
      throw error;
    }
  }

  /**
   * Get user information
   */
  private async getUserInfo(username: string): Promise<TwitterUser> {
    try {
      const { data } = await this.client.v2.userByUsername(username, {
        'user.fields': [
          'created_at',
          'public_metrics',
          'verified',
          'description',
        ],
      });

      return {
        id: data.id,
        username: data.username,
        name: data.name,
        followersCount: data.public_metrics?.followers_count || 0,
        followingCount: data.public_metrics?.following_count || 0,
        tweetCount: data.public_metrics?.tweet_count || 0,
        verified: data.verified || false,
        createdAt: data.created_at ? new Date(data.created_at) : new Date(),
      };
    } catch (error) {
      logger.error(`Error fetching user info for @${username}:`, error);
      throw error;
    }
  }

  /**
   * Get followers for a user (with pagination)
   */
  private async getFollowers(userId: string, maxResults: number = 1000): Promise<string[]> {
    const followers: string[] = [];
    let paginationToken: string | undefined;

    try {
      while (followers.length < maxResults) {
        const response = await this.client.v2.followers(userId, {
          max_results: Math.min(100, maxResults - followers.length),
          pagination_token: paginationToken,
        });

        if (response.data) {
          followers.push(...response.data.map((user) => user.username));
        }

        // Check if there are more pages
        if (!response.meta?.next_token || followers.length >= maxResults) {
          break;
        }

        paginationToken = response.meta.next_token;

        // Rate limit protection
        await this.sleep(this.rateLimitBuffer);
      }

      return followers;
    } catch (error) {
      logger.error(`Error fetching followers for user ${userId}:`, error);
      return followers; // Return what we have so far
    }
  }

  /**
   * Get users that this user is following
   */
  private async getFollowing(userId: string, maxResults: number = 1000): Promise<string[]> {
    const following: string[] = [];
    let paginationToken: string | undefined;

    try {
      while (following.length < maxResults) {
        const response = await this.client.v2.following(userId, {
          max_results: Math.min(100, maxResults - following.length),
          pagination_token: paginationToken,
        });

        if (response.data) {
          following.push(...response.data.map((user) => user.username));
        }

        if (!response.meta?.next_token || following.length >= maxResults) {
          break;
        }

        paginationToken = response.meta.next_token;
        await this.sleep(this.rateLimitBuffer);
      }

      return following;
    } catch (error) {
      logger.error(`Error fetching following for user ${userId}:`, error);
      return following;
    }
  }

  /**
   * Calculate interaction weights (mutual follows get higher weight)
   */
  private calculateInteractionWeights(
    followers: string[],
    following: string[]
  ): Map<string, number> {
    const interactions = new Map<string, number>();
    const followingSet = new Set(following);

    // Mutual follows get weight of 2.0
    // One-way follows get weight of 1.0
    for (const follower of followers) {
      if (followingSet.has(follower)) {
        interactions.set(follower, 2.0); // Mutual
      } else {
        interactions.set(follower, 1.0); // One-way
      }
    }

    // Add remaining following (not in followers)
    for (const followed of following) {
      if (!interactions.has(followed)) {
        interactions.set(followed, 1.0);
      }
    }

    return interactions;
  }

  /**
   * Get recent tweet engagement for interaction analysis
   */
  async getRecentEngagement(userId: string, maxTweets: number = 100): Promise<Map<string, number>> {
    const engagement = new Map<string, number>();

    try {
      const tweets = await this.client.v2.userTimeline(userId, {
        max_results: Math.min(maxTweets, 100),
        'tweet.fields': ['public_metrics', 'referenced_tweets'],
      });

      for (const tweet of tweets.data.data || []) {
        // Analyze retweets and replies to identify interaction partners
        if (tweet.referenced_tweets) {
          for (const ref of tweet.referenced_tweets) {
            if (ref.type === 'retweeted' || ref.type === 'replied_to') {
              // Would need to fetch the original tweet to get user info
              // For now, we'll track that there was engagement
              engagement.set(ref.id, (engagement.get(ref.id) || 0) + 0.5);
            }
          }
        }
      }

      return engagement;
    } catch (error) {
      logger.error(`Error fetching engagement for user ${userId}:`, error);
      return engagement;
    }
  }

  /**
   * Calculate account age in days
   */
  getAccountAge(createdAt: Date): number {
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - createdAt.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  }

  /**
   * Sleep helper for rate limiting
   */
  private sleep(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  /**
   * Batch collect data for multiple users
   */
  async batchCollect(usernames: string[]): Promise<Map<string, TwitterGraph>> {
    const results = new Map<string, TwitterGraph>();

    for (const username of usernames) {
      try {
        const graph = await this.collectUserGraph(username);
        results.set(username, graph);

        // Rate limiting between batch requests
        await this.sleep(2000); // 2 second delay
      } catch (error) {
        logger.error(`Failed to collect data for @${username}:`, error);
        continue;
      }
    }

    return results;
  }
}
