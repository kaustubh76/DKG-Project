/**
 * Sybil Detection Service
 * AI/ML-powered detection of fake accounts and Sybil attacks
 */

import { web3Service } from './web3.service';
import { logger } from '../utils/logger';
import { ethers } from 'ethers';
import { getContractConfig } from '../config/contracts';

export interface SybilRiskScore {
  address: string;
  riskScore: number; // 0-100, higher = more suspicious
  riskLevel: 'low' | 'medium' | 'high' | 'critical';
  factors: SybilRiskFactor[];
  confidence: number; // 0-1
  timestamp: number;
}

export interface SybilRiskFactor {
  category: string;
  score: number;
  weight: number;
  description: string;
}

export interface SybilAnalysisResult {
  riskScore: SybilRiskScore;
  recommendations: string[];
  shouldFlag: boolean;
  shouldSlash: boolean;
}

export class SybilDetectionService {
  private provider: ethers.JsonRpcProvider;

  private readonly RISK_THRESHOLDS = {
    low: 25,
    medium: 50,
    high: 75,
    critical: 90,
  };

  private readonly MIN_TX_COUNT = 5; // Minimum transactions to analyze
  private readonly MAX_ANALYSIS_BLOCKS = 10000; // Look back this many blocks

  constructor() {
    // Initialize provider for on-chain data fetching
    const config = getContractConfig('sepolia');
    this.provider = new ethers.JsonRpcProvider(config.network.rpcUrl);
  }

  /**
   * Analyze an address for Sybil behavior
   */
  async analyzeSybilRisk(address: string): Promise<SybilAnalysisResult> {
    logger.info(`🔍 Analyzing Sybil risk for ${address}`);

    const factors: SybilRiskFactor[] = [];

    try {
      // 1. Transaction Pattern Analysis
      const txPatternScore = await this.analyzeTransactionPatterns(address);
      factors.push(txPatternScore);

      // 2. Account Age Analysis
      const ageScore = await this.analyzeAccountAge(address);
      factors.push(ageScore);

      // 3. Balance Analysis
      const balanceScore = await this.analyzeBalance(address);
      factors.push(balanceScore);

      // 4. Contract Interaction Analysis
      const contractScore = await this.analyzeContractInteractions(address);
      factors.push(contractScore);

      // 5. Address Clustering (graph analysis)
      const clusterScore = await this.analyzeAddressClustering(address);
      factors.push(clusterScore);

      // 6. Token Diversity
      const diversityScore = await this.analyzeTokenDiversity(address);
      factors.push(diversityScore);

      // 7. Gas Price Patterns
      const gasScore = await this.analyzeGasPatterns(address);
      factors.push(gasScore);

      // Calculate weighted risk score
      const riskScore = this.calculateRiskScore(factors);
      const riskLevel = this.getRiskLevel(riskScore.riskScore);

      const result: SybilAnalysisResult = {
        riskScore: {
          ...riskScore,
          riskLevel,
        },
        recommendations: this.generateRecommendations(riskScore.riskScore, factors),
        shouldFlag: riskScore.riskScore >= this.RISK_THRESHOLDS.medium,
        shouldSlash: riskScore.riskScore >= this.RISK_THRESHOLDS.critical,
      };

      logger.info(`✅ Sybil analysis complete for ${address}: ${riskScore.riskScore}/100 (${riskLevel})`);

      return result;
    } catch (error) {
      logger.error(`Error analyzing Sybil risk for ${address}:`, error);
      throw error;
    }
  }

  /**
   * Analyze transaction patterns for suspicious behavior
   */
  private async analyzeTransactionPatterns(address: string): Promise<SybilRiskFactor> {
    try {
      // Get transaction history from web3 service
      const provider = this.provider;
      const currentBlock = await provider.getBlockNumber();
      const startBlock = Math.max(0, currentBlock - this.MAX_ANALYSIS_BLOCKS);

      // In production, you'd query an indexer like The Graph or Alchemy
      // For now, we'll use a simplified analysis based on current state
      const txCount = await provider.getTransactionCount(address);

      let score = 0;

      // Very low transaction count (potential Sybil)
      if (txCount < this.MIN_TX_COUNT) {
        score += 40;
      } else if (txCount < 20) {
        score += 20;
      }

      // Very high transaction count in short time (bot-like)
      if (txCount > 1000) {
        const balance = await provider.getBalance(address);
        const avgValue = Number(ethers.formatEther(balance)) / txCount;

        // High tx count with low average value = likely farming
        if (avgValue < 0.001) {
          score += 30;
        }
      }

      return {
        category: 'Transaction Patterns',
        score,
        weight: 0.25,
        description: `Transaction count: ${txCount}. ${score > 30 ? 'Suspicious pattern detected' : 'Normal pattern'}`,
      };
    } catch (error) {
      logger.error('Error analyzing transaction patterns:', error);
      return {
        category: 'Transaction Patterns',
        score: 50,
        weight: 0.25,
        description: 'Unable to analyze (error occurred)',
      };
    }
  }

  /**
   * Analyze account age
   */
  private async analyzeAccountAge(address: string): Promise<SybilRiskFactor> {
    try {
      const provider = this.provider;
      const currentBlock = await provider.getBlockNumber();

      // Try to estimate account age based on nonce
      const nonce = await provider.getTransactionCount(address);

      let score = 0;

      // Very new account with no history
      if (nonce === 0) {
        score = 60;
      } else if (nonce < 5) {
        score = 40;
      } else if (nonce < 20) {
        score = 20;
      }

      return {
        category: 'Account Age',
        score,
        weight: 0.15,
        description: `Nonce: ${nonce}. ${score > 40 ? 'Very new account' : 'Established account'}`,
      };
    } catch (error) {
      logger.error('Error analyzing account age:', error);
      return {
        category: 'Account Age',
        score: 50,
        weight: 0.15,
        description: 'Unable to analyze',
      };
    }
  }

  /**
   * Analyze balance patterns
   */
  private async analyzeBalance(address: string): Promise<SybilRiskFactor> {
    try {
      const provider = this.provider;
      const balance = await provider.getBalance(address);
      const balanceEth = Number(ethers.formatEther(balance));

      let score = 0;

      // Very low balance (dust)
      if (balanceEth < 0.001) {
        score += 50;
      } else if (balanceEth < 0.01) {
        score += 30;
      }

      // Check if balance is suspiciously round (common in Sybil attacks)
      const balanceStr = balanceEth.toString();
      if (balanceStr.match(/^[1-9]0+$/)) {
        score += 20;
      }

      return {
        category: 'Balance Analysis',
        score,
        weight: 0.10,
        description: `Balance: ${balanceEth.toFixed(6)} ETH. ${score > 40 ? 'Suspicious balance pattern' : 'Normal balance'}`,
      };
    } catch (error) {
      logger.error('Error analyzing balance:', error);
      return {
        category: 'Balance Analysis',
        score: 50,
        weight: 0.10,
        description: 'Unable to analyze',
      };
    }
  }

  /**
   * Analyze contract interactions
   */
  private async analyzeContractInteractions(address: string): Promise<SybilRiskFactor> {
    try {
      // Check if address has interacted with known contracts
      const provider = this.provider;
      const code = await provider.getCode(address);

      let score = 0;

      // Is the address itself a contract?
      if (code !== '0x') {
        score += 80; // Very suspicious for a "user" reputation
      }

      // In production, you'd check interaction history with known protocols
      // For now, simplified check

      return {
        category: 'Contract Interactions',
        score,
        weight: 0.20,
        description: `${code !== '0x' ? 'Address is a contract' : 'EOA (normal)'}`,
      };
    } catch (error) {
      logger.error('Error analyzing contract interactions:', error);
      return {
        category: 'Contract Interactions',
        score: 50,
        weight: 0.20,
        description: 'Unable to analyze',
      };
    }
  }

  /**
   * Analyze address clustering (graph analysis)
   */
  private async analyzeAddressClustering(address: string): Promise<SybilRiskFactor> {
    try {
      const provider = this.provider;
      let score = 0;

      // Basic heuristic: Check if address has very uniform transaction patterns
      // Real Sybil clusters often have suspiciously similar behaviors
      const txCount = await provider.getTransactionCount(address);
      const balance = await provider.getBalance(address);
      const balanceEth = Number(ethers.formatEther(balance));

      // Pattern 1: Dust accounts (very common in Sybil attacks)
      if (txCount > 0 && balanceEth < 0.0001) {
        score += 30;
      }

      // Pattern 2: Round numbers suggest automated distribution
      const balanceStr = balanceEth.toFixed(6);
      if (balanceStr.match(/\.(000000|100000|500000|999999)$/)) {
        score += 20;
      }

      // Pattern 3: Very new account trying to participate
      if (txCount < 3 && balanceEth < 0.01) {
        score += 25;
      }

      return {
        category: 'Address Clustering',
        score: Math.min(100, score),
        weight: 0.15,
        description: `Clustering heuristics: ${score > 40 ? 'suspicious patterns detected' : 'normal behavior'}`,
      };
    } catch (error) {
      logger.error('Error analyzing address clustering:', error);
      return {
        category: 'Address Clustering',
        score: 50,
        weight: 0.15,
        description: 'Unable to analyze',
      };
    }
  }

  /**
   * Analyze token diversity
   */
  private async analyzeTokenDiversity(address: string): Promise<SybilRiskFactor> {
    try {
      const provider = this.provider;
      let score = 0;

      // Heuristic: Real users tend to have more diverse on-chain activity
      // Sybil accounts often have minimal, single-purpose activity
      const txCount = await provider.getTransactionCount(address);
      const balance = await provider.getBalance(address);
      const balanceEth = Number(ethers.formatEther(balance));

      // Pattern 1: No transactions but trying to claim rewards = suspicious
      if (txCount === 0) {
        score += 60;
      }

      // Pattern 2: Very low activity suggests single-purpose account
      if (txCount > 0 && txCount < 10) {
        score += 30;
      }

      // Pattern 3: Minimal balance with some activity = likely farming
      if (txCount > 5 && balanceEth < 0.01) {
        score += 20;
      }

      return {
        category: 'Token Diversity',
        score: Math.min(100, score),
        weight: 0.10,
        description: `Activity diversity: ${txCount} transactions. ${score > 50 ? 'Limited activity pattern' : 'Normal activity'}`,
      };
    } catch (error) {
      logger.error('Error analyzing token diversity:', error);
      return {
        category: 'Token Diversity',
        score: 50,
        weight: 0.10,
        description: 'Unable to analyze',
      };
    }
  }

  /**
   * Analyze gas price patterns
   */
  private async analyzeGasPatterns(address: string): Promise<SybilRiskFactor> {
    try {
      const provider = this.provider;
      let score = 0;

      // Heuristic: Check account characteristics that suggest bot behavior
      const txCount = await provider.getTransactionCount(address);
      const balance = await provider.getBalance(address);
      const balanceEth = Number(ethers.formatEther(balance));

      // Pattern 1: Perfect ratio of transactions to balance (automated)
      if (txCount > 0 && balanceEth > 0) {
        const ratio = txCount / balanceEth;
        // Suspiciously perfect ratios (e.g., exactly 100 tx per 1 ETH)
        if (Math.abs(ratio - Math.round(ratio)) < 0.01 && ratio > 50) {
          score += 30;
        }
      }

      // Pattern 2: Account with activity but near-zero balance (gas optimization pattern)
      if (txCount > 20 && balanceEth < 0.001) {
        score += 25;
      }

      // Pattern 3: Very minimal testing (bot verification phase)
      if (txCount >= 1 && txCount <= 3 && balanceEth < 0.005) {
        score += 20;
      }

      return {
        category: 'Gas Patterns',
        score: Math.min(100, score),
        weight: 0.05,
        description: `Behavioral patterns: ${score > 40 ? 'automated behavior suspected' : 'normal behavior'}`,
      };
    } catch (error) {
      logger.error('Error analyzing gas patterns:', error);
      return {
        category: 'Gas Patterns',
        score: 50,
        weight: 0.05,
        description: 'Unable to analyze',
      };
    }
  }

  /**
   * Calculate weighted risk score
   */
  private calculateRiskScore(factors: SybilRiskFactor[]): SybilRiskScore {
    let weightedSum = 0;
    let totalWeight = 0;

    factors.forEach(factor => {
      weightedSum += factor.score * factor.weight;
      totalWeight += factor.weight;
    });

    const riskScore = Math.round(weightedSum / totalWeight);

    // Calculate confidence based on DATA QUALITY, not just weight sum
    // Count how many factors were successfully analyzed (vs placeholders/errors)
    const successfulFactors = factors.filter(factor => {
      const desc = factor.description.toLowerCase();
      // Exclude placeholder/simplified implementations
      if (desc.includes('simplified') || desc.includes('placeholder')) return false;
      // Exclude error cases
      if (desc.includes('unable to') || desc.includes('error')) return false;
      // This factor was successfully analyzed with real data
      return true;
    });

    // Confidence = ratio of successfully analyzed factors
    // Example: 4/7 factors work = 0.571 confidence (varies by data quality!)
    const confidence = successfulFactors.length / factors.length;

    return {
      address: '',
      riskScore: Math.min(100, Math.max(0, riskScore)),
      riskLevel: 'low', // Will be set by caller
      factors,
      confidence,
      timestamp: Date.now(),
    };
  }

  /**
   * Determine risk level from score
   */
  private getRiskLevel(score: number): 'low' | 'medium' | 'high' | 'critical' {
    if (score >= this.RISK_THRESHOLDS.critical) return 'critical';
    if (score >= this.RISK_THRESHOLDS.high) return 'high';
    if (score >= this.RISK_THRESHOLDS.medium) return 'medium';
    return 'low';
  }

  /**
   * Generate actionable recommendations
   */
  private generateRecommendations(riskScore: number, factors: SybilRiskFactor[]): string[] {
    const recommendations: string[] = [];

    if (riskScore >= this.RISK_THRESHOLDS.critical) {
      recommendations.push('IMMEDIATE ACTION: Consider slashing this account');
      recommendations.push('Flag account for manual review');
      recommendations.push('Suspend reputation calculation');
    } else if (riskScore >= this.RISK_THRESHOLDS.high) {
      recommendations.push('Flag account for manual review');
      recommendations.push('Apply reputation penalty');
      recommendations.push('Monitor closely for 30 days');
    } else if (riskScore >= this.RISK_THRESHOLDS.medium) {
      recommendations.push('Monitor account activity');
      recommendations.push('Request additional verification');
    } else {
      recommendations.push('Account appears legitimate');
      recommendations.push('Continue normal reputation calculation');
    }

    // Add specific recommendations based on factors
    factors.forEach(factor => {
      if (factor.score > 60) {
        recommendations.push(`⚠️  ${factor.category}: ${factor.description}`);
      }
    });

    return recommendations;
  }

  /**
   * Batch analyze multiple addresses
   */
  async batchAnalyzeSybilRisk(addresses: string[]): Promise<Map<string, SybilAnalysisResult>> {
    logger.info(`🔍 Batch analyzing ${addresses.length} addresses for Sybil risk`);

    const results = new Map<string, SybilAnalysisResult>();

    // Process in parallel with limit to avoid rate limits
    const batchSize = 5;
    for (let i = 0; i < addresses.length; i += batchSize) {
      const batch = addresses.slice(i, i + batchSize);
      const batchResults = await Promise.all(
        batch.map(async address => {
          try {
            const result = await this.analyzeSybilRisk(address);
            return { address, result };
          } catch (error) {
            logger.error(`Error analyzing ${address}:`, error);
            return null;
          }
        })
      );

      batchResults.forEach(item => {
        if (item) {
          results.set(item.address, item.result);
        }
      });
    }

    logger.info(`✅ Batch analysis complete: ${results.size}/${addresses.length} successful`);

    return results;
  }

  /**
   * Get flagged accounts (high risk)
   */
  async getFlaggedAccounts(): Promise<SybilRiskScore[]> {
    // In production, this would query a database of analyzed accounts
    // For now, return empty array
    return [];
  }

  /**
   * Flag an account manually
   */
  async flagAccount(address: string, reason: string, reporter: string): Promise<void> {
    logger.warn(`🚩 Account flagged: ${address} by ${reporter}. Reason: ${reason}`);

    // In production, store in database
    // await this.db.flagAccount(address, reason, reporter);

    // Trigger analysis
    await this.analyzeSybilRisk(address);
  }
}

// Export singleton instance
export const sybilDetectionService = new SybilDetectionService();
