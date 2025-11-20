/**
 * PageRank Service
 * Interfaces with Python reputation engine for graph-based reputation scoring
 */

import { PythonShell } from 'python-shell';
import path from 'path';
import { logger } from '../utils/logger';
import { DKGService } from './dkg.service';

const dkgService = new DKGService();

export interface PageRankResult {
  address: string;
  pagerankScore: number; // 0-1000
  rank: number;
  percentile: number;
  socialProfiles?: Array<{ platform: string; id: string; username: string }>;
}

export class PageRankService {
  private pythonPath: string;
  private scriptPath: string;

  constructor() {
    // Path to Python reputation engine
    this.pythonPath = process.env.PYTHON_PATH || 'python3';
    this.scriptPath = path.join(__dirname, '../../../reputation-engine/src');

    logger.info(`PageRank service initialized: ${this.scriptPath}`);
  }

  /**
   * Calculate PageRank scores for all users in the graph
   */
  async calculateAllScores(): Promise<Map<string, PageRankResult>> {
    try {
      logger.info('🔄 Running PageRank calculation via Python engine...');

      const options = {
        mode: 'json' as const,
        pythonPath: this.pythonPath,
        pythonOptions: ['-u'], // Unbuffered output
        scriptPath: this.scriptPath,
        args: ['calculate-pagerank'],
      };

      const results = await PythonShell.run('run_pagerank.py', options);

      const scoresMap = new Map<string, PageRankResult>();

      if (results && results.length > 0) {
        const data = results[0] as any;
        logger.info(`Received ${Object.keys(data.scores || {}).length} PageRank scores`);

        // Convert Python results to PageRankResult format
        for (const [address, score] of Object.entries(data.scores || {})) {
          scoresMap.set(address, {
            address,
            pagerankScore: score as number,
            rank: 0, // Will be calculated after sorting
            percentile: 0,
          });
        }

        // Calculate ranks and percentiles
        const sortedEntries = Array.from(scoresMap.entries()).sort(
          (a, b) => b[1].pagerankScore - a[1].pagerankScore
        );

        sortedEntries.forEach(([address, result], index) => {
          result.rank = index + 1;
          result.percentile = ((sortedEntries.length - index) / sortedEntries.length) * 100;
        });
      }

      logger.info(`✅ PageRank calculation complete: ${scoresMap.size} scores`);

      return scoresMap;
    } catch (error) {
      logger.error('Error calculating PageRank:', error);
      // Return empty map on error
      return new Map();
    }
  }

  /**
   * Get PageRank score for a specific address
   */
  async getScore(address: string): Promise<PageRankResult | null> {
    try {
      const allScores = await this.calculateAllScores();
      return allScores.get(address.toLowerCase()) || null;
    } catch (error) {
      logger.error(`Error getting PageRank score for ${address}:`, error);
      return null;
    }
  }

  /**
   * Calculate comprehensive reputation including PageRank + Staking
   * This integrates with the existing reputation system
   */
  async calculateComprehensiveReputation(address: string): Promise<{
    address: string;
    pagerankScore: number;
    baseScore: number; // From on-chain data
    stakingBoost: number;
    finalScore: number;
    sybilProbability: number;
    breakdown: {
      pagerank: number;
      onchain: number;
      social: number;
      staking: number;
    };
  }> {
    try {
      // Get PageRank score
      const pagerankResult = await this.getScore(address);
      const pagerankScore = pagerankResult?.pagerankScore || 0;

      // Get Sybil score
      const sybilScore = await this.getSybilProbability(address);

      // Calculate breakdown (simplified for now)
      const onchainScore = Math.min(400, pagerankScore * 0.4);
      const socialScore = Math.min(400, pagerankScore * 0.4);
      const stakingBoost = Math.min(200, pagerankScore * 0.2);

      const baseScore = onchainScore + socialScore;
      const finalScore = Math.min(1000, baseScore + stakingBoost);

      return {
        address,
        pagerankScore,
        baseScore,
        stakingBoost,
        finalScore,
        sybilProbability: sybilScore,
        breakdown: {
          pagerank: pagerankScore,
          onchain: onchainScore,
          social: socialScore,
          staking: stakingBoost,
        },
      };
    } catch (error) {
      logger.error(`Error calculating comprehensive reputation for ${address}:`, error);
      throw error;
    }
  }

  /**
   * Get Sybil probability for an address
   */
  async getSybilProbability(address: string): Promise<number> {
    try {
      const options = {
        mode: 'json' as const,
        pythonPath: this.pythonPath,
        pythonOptions: ['-u'],
        scriptPath: this.scriptPath,
        args: ['sybil-check', address],
      };

      const results = await PythonShell.run('run_sybil_detection.py', options);

      if (results && results.length > 0) {
        const data = results[0] as any;
        return data.sybilProbability || 0;
      }

      return 0;
    } catch (error) {
      logger.warn(`Could not get Sybil score for ${address}:`, error);
      return 0;
    }
  }

  /**
   * Get top N users by PageRank
   */
  async getTopUsers(limit: number = 100): Promise<PageRankResult[]> {
    try {
      const allScores = await this.calculateAllScores();

      const sorted = Array.from(allScores.values())
        .sort((a, b) => b.pagerankScore - a.pagerankScore)
        .slice(0, limit);

      return sorted;
    } catch (error) {
      logger.error('Error getting top users:', error);
      return [];
    }
  }

  /**
   * Store PageRank results to DKG as Knowledge Assets
   */
  async storeResultsToDKG(
    scores: Map<string, PageRankResult>
  ): Promise<{ stored: number; uals: string[] }> {
    const uals: string[] = [];
    let stored = 0;

    try {
      // Store top 100 scores to reduce DKG storage costs
      const topScores = Array.from(scores.values())
        .sort((a, b) => b.pagerankScore - a.pagerankScore)
        .slice(0, 100);

      for (const result of topScores) {
        try {
          const ual = await dkgService.createReputationAsset({
            address: result.address,
            baseScore: result.pagerankScore,
            pagerankScore: result.pagerankScore,
            stakingTier: 'Unknown', // Would be fetched from staking service
            effectiveScore: result.pagerankScore,
            sybilProbability: 0,
            socialProfiles: result.socialProfiles || [],
            breakdown: {
              pagerank: result.pagerankScore,
              rank: result.rank,
              percentile: result.percentile,
            },
          });

          uals.push(ual);
          stored++;
        } catch (error) {
          logger.warn(`Failed to store ${result.address} to DKG:`, error);
        }
      }

      logger.info(`✅ Stored ${stored} reputation scores to DKG`);

      return { stored, uals };
    } catch (error) {
      logger.error('Error storing results to DKG:', error);
      return { stored, uals };
    }
  }

  /**
   * Health check for Python reputation engine
   */
  async healthCheck(): Promise<{ healthy: boolean; version?: string; error?: string }> {
    try {
      const options = {
        mode: 'json' as const,
        pythonPath: this.pythonPath,
        pythonOptions: ['-u'],
        scriptPath: this.scriptPath,
        args: ['health'],
      };

      const results = await PythonShell.run('health_check.py', options);

      if (results && results.length > 0) {
        const data = results[0] as any;
        return {
          healthy: true,
          version: data.version || 'unknown',
        };
      }

      return { healthy: false, error: 'No response from Python engine' };
    } catch (error) {
      return {
        healthy: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }
}

// Export singleton instance
export const pagerankService = new PageRankService();
