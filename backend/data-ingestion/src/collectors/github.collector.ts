import { Octokit } from '@octokit/rest';
import { logger } from '../utils/logger';

export interface GitHubUser {
  username: string;
  name: string;
  followers: number;
  following: number;
  publicRepos: number;
  createdAt: Date;
}

export interface GitHubGraph {
  user: GitHubUser;
  followers: string[];
  following: string[];
  collaborators: string[];
  stargazers: string[];
  contributions: {
    totalCommits: number;
    totalPRs: number;
    totalIssues: number;
    totalReviews: number;
  };
  topRepositories: Repository[];
  interactionWeights: Map<string, number>;
}

export interface Repository {
  name: string;
  stars: number;
  forks: number;
  contributors: number;
  language: string;
  createdAt: Date;
}

export class GitHubCollector {
  private octokit: Octokit;

  constructor(token: string) {
    this.octokit = new Octokit({ auth: token });
  }

  /**
   * Collect comprehensive GitHub graph data for a user
   */
  async collectUserGraph(username: string): Promise<GitHubGraph> {
    try {
      logger.info(`Starting GitHub data collection for ${username}`);

      // Get user information
      const user = await this.getUserInfo(username);

      // Get social connections
      const followers = await this.getFollowers(username, 500);
      const following = await this.getFollowing(username, 500);
      logger.info(`Collected ${followers.length} followers and ${following.length} following for ${username}`);

      // Get repositories and analyze
      const repositories = await this.getRepositories(username);
      const topRepositories = repositories
        .sort((a, b) => b.stars - a.stars)
        .slice(0, 10);

      // Get collaborators from repositories
      const collaborators = await this.getCollaborators(username, repositories.slice(0, 10));
      logger.info(`Found ${collaborators.size} collaborators for ${username}`);

      // Get stargazers (people who starred user's repos)
      const stargazers = await this.getStargazers(username, topRepositories.slice(0, 5));

      // Get contribution statistics
      const contributions = await this.getContributions(username);

      // Calculate interaction weights
      const interactionWeights = this.calculateInteractionWeights(
        followers,
        following,
        Array.from(collaborators),
        stargazers
      );

      return {
        user,
        followers,
        following,
        collaborators: Array.from(collaborators),
        stargazers,
        contributions,
        topRepositories,
        interactionWeights,
      };
    } catch (error) {
      logger.error(`Error collecting GitHub data for ${username}:`, error);
      throw error;
    }
  }

  /**
   * Get user information
   */
  private async getUserInfo(username: string): Promise<GitHubUser> {
    const { data } = await this.octokit.users.getByUsername({ username });

    return {
      username: data.login,
      name: data.name || data.login,
      followers: data.followers,
      following: data.following,
      publicRepos: data.public_repos,
      createdAt: new Date(data.created_at),
    };
  }

  /**
   * Get followers
   */
  private async getFollowers(username: string, maxResults: number = 500): Promise<string[]> {
    const followers: string[] = [];

    try {
      const iterator = this.octokit.paginate.iterator(
        this.octokit.users.listFollowersForUser,
        {
          username,
          per_page: 100,
        }
      );

      for await (const { data } of iterator) {
        followers.push(...data.map((user) => user.login));
        if (followers.length >= maxResults) break;
      }

      return followers.slice(0, maxResults);
    } catch (error) {
      logger.error(`Error fetching followers for ${username}:`, error);
      return [];
    }
  }

  /**
   * Get following
   */
  private async getFollowing(username: string, maxResults: number = 500): Promise<string[]> {
    const following: string[] = [];

    try {
      const iterator = this.octokit.paginate.iterator(
        this.octokit.users.listFollowingForUser,
        {
          username,
          per_page: 100,
        }
      );

      for await (const { data } of iterator) {
        following.push(...data.map((user) => user.login));
        if (following.length >= maxResults) break;
      }

      return following.slice(0, maxResults);
    } catch (error) {
      logger.error(`Error fetching following for ${username}:`, error);
      return [];
    }
  }

  /**
   * Get user repositories
   */
  private async getRepositories(username: string): Promise<Repository[]> {
    const repositories: Repository[] = [];

    try {
      const { data } = await this.octokit.repos.listForUser({
        username,
        sort: 'updated',
        per_page: 100,
      });

      for (const repo of data) {
        repositories.push({
          name: repo.name,
          stars: repo.stargazers_count || 0,
          forks: repo.forks_count || 0,
          contributors: 0, // Will be populated separately if needed
          language: repo.language || 'Unknown',
          createdAt: new Date(repo.created_at),
        });
      }

      return repositories;
    } catch (error) {
      logger.error(`Error fetching repositories for ${username}:`, error);
      return [];
    }
  }

  /**
   * Get collaborators from top repositories
   */
  private async getCollaborators(
    username: string,
    repositories: Repository[]
  ): Promise<Set<string>> {
    const collaborators = new Set<string>();

    for (const repo of repositories) {
      try {
        // Get contributors
        const { data: contributors } = await this.octokit.repos.listContributors({
          owner: username,
          repo: repo.name,
          per_page: 50,
        });

        for (const contributor of contributors) {
          if (contributor.login !== username) {
            collaborators.add(contributor.login);
          }
        }

        // Rate limiting
        await this.sleep(500);
      } catch (error) {
        // Repository might be empty or private
        logger.debug(`Could not fetch contributors for ${repo.name}`);
        continue;
      }
    }

    return collaborators;
  }

  /**
   * Get stargazers (users who starred repositories)
   */
  private async getStargazers(
    username: string,
    repositories: Repository[]
  ): Promise<string[]> {
    const stargazers = new Set<string>();

    for (const repo of repositories) {
      try {
        const { data } = await this.octokit.activity.listStargazersForRepo({
          owner: username,
          repo: repo.name,
          per_page: 50,
        });

        for (const stargazer of data) {
          if (typeof stargazer !== 'string' && 'login' in stargazer) {
            stargazers.add(stargazer.login);
          }
        }

        await this.sleep(500);
      } catch (error) {
        logger.debug(`Could not fetch stargazers for ${repo.name}`);
        continue;
      }
    }

    return Array.from(stargazers);
  }

  /**
   * Get contribution statistics
   */
  private async getContributions(username: string): Promise<{
    totalCommits: number;
    totalPRs: number;
    totalIssues: number;
    totalReviews: number;
  }> {
    try {
      // Get contributions from GraphQL API
      const query = `
        query {
          user(login: "${username}") {
            contributionsCollection {
              totalCommitContributions
              totalPullRequestContributions
              totalIssueContributions
              totalPullRequestReviewContributions
            }
          }
        }
      `;

      const result: any = await this.octokit.graphql(query);

      return {
        totalCommits: result.user.contributionsCollection.totalCommitContributions,
        totalPRs: result.user.contributionsCollection.totalPullRequestContributions,
        totalIssues: result.user.contributionsCollection.totalIssueContributions,
        totalReviews: result.user.contributionsCollection.totalPullRequestReviewContributions,
      };
    } catch (error) {
      logger.error(`Error fetching contributions for ${username}:`, error);
      return {
        totalCommits: 0,
        totalPRs: 0,
        totalIssues: 0,
        totalReviews: 0,
      };
    }
  }

  /**
   * Calculate interaction weights based on various signals
   */
  private calculateInteractionWeights(
    followers: string[],
    following: string[],
    collaborators: string[],
    stargazers: string[]
  ): Map<string, number> {
    const weights = new Map<string, number>();

    // Followers: weight 1.0
    for (const follower of followers) {
      weights.set(follower, (weights.get(follower) || 0) + 1.0);
    }

    // Following: weight 1.0 (mutual follows get 2.0 total)
    for (const followed of following) {
      weights.set(followed, (weights.get(followed) || 0) + 1.0);
    }

    // Collaborators: weight 3.0 (strong signal)
    for (const collaborator of collaborators) {
      weights.set(collaborator, (weights.get(collaborator) || 0) + 3.0);
    }

    // Stargazers: weight 0.5 (weak signal)
    for (const stargazer of stargazers) {
      weights.set(stargazer, (weights.get(stargazer) || 0) + 0.5);
    }

    return weights;
  }

  /**
   * Get account age in days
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
  async batchCollect(usernames: string[]): Promise<Map<string, GitHubGraph>> {
    const results = new Map<string, GitHubGraph>();

    for (const username of usernames) {
      try {
        const graph = await this.collectUserGraph(username);
        results.set(username, graph);

        // Rate limiting
        await this.sleep(1000);
      } catch (error) {
        logger.error(`Failed to collect data for ${username}:`, error);
        continue;
      }
    }

    return results;
  }
}
