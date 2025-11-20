/**
 * Slashing Service
 * Automated slashing mechanism integrated with Sybil detection
 */

import { ethers } from 'ethers';
import { web3Service } from './web3.service';
import { sybilDetectionService } from './sybil-detection.service';
import { websocketService } from './websocket.service';
import { logger } from '../utils/logger';

export interface SlashProposal {
  id: string;
  targetAddress: string;
  proposer: string;
  reason: string;
  riskScore: number;
  amount: string; // Amount to slash in wei
  votesFor: number;
  votesAgainst: number;
  status: 'pending' | 'approved' | 'rejected' | 'executed' | 'cancelled';
  createdAt: number;
  executedAt?: number;
  votingDeadline: number;
  evidence: SlashEvidence;
}

export interface SlashEvidence {
  sybilAnalysis?: any;
  transactionProof?: string[];
  reporterComments?: string[];
  onChainData?: any;
}

export interface Vote {
  proposalId: string;
  voter: string;
  vote: 'for' | 'against';
  weight: number; // Based on voter's stake
  timestamp: number;
}

export interface SlashConfig {
  minRiskScoreForProposal: number;
  votingPeriod: number; // in seconds
  quorumPercentage: number;
  minStakeToPropose: string;
  minStakeToVote: string;
  slashPercentage: number; // percentage of stake to slash
}

export class SlashingService {
  private proposals: Map<string, SlashProposal> = new Map();
  private votes: Map<string, Vote[]> = new Map();
  private slashHistory: Map<string, SlashProposal[]> = new Map();

  private config: SlashConfig = {
    minRiskScoreForProposal: 75, // High risk threshold
    votingPeriod: 7 * 24 * 60 * 60, // 7 days
    quorumPercentage: 51, // 51% of total staked tokens
    minStakeToPropose: ethers.parseEther('100000').toString(), // 100k TRAC
    minStakeToVote: ethers.parseEther('10000').toString(), // 10k TRAC
    slashPercentage: 50, // Slash 50% of stake
  };

  /**
   * Automatically propose slash for high-risk accounts
   */
  async autoProposeSybilSlash(address: string): Promise<SlashProposal | null> {
    logger.info(`🤖 Auto-analyzing ${address} for potential slash...`);

    try {
      // Run Sybil analysis
      const analysis = await sybilDetectionService.analyzeSybilRisk(address);

      // Check if risk score warrants auto-proposal
      if (analysis.riskScore.riskScore < this.config.minRiskScoreForProposal) {
        logger.info(`✅ Risk score ${analysis.riskScore.riskScore} below threshold (${this.config.minRiskScoreForProposal})`);
        return null;
      }

      // Get stake amount
      const stakingData = await web3Service.getStakingData(address);

      if (stakingData.stakedAmount === '0') {
        logger.info(`⚠️  Address ${address} has no stake to slash`);
        return null;
      }

      // Calculate slash amount
      const stakeAmount = BigInt(stakingData.stakedAmount);
      const slashAmount = (stakeAmount * BigInt(this.config.slashPercentage)) / 100n;

      // Create auto-proposal
      const proposal = await this.createProposal({
        targetAddress: address,
        proposer: 'SYSTEM_AUTO', // System-generated proposal
        reason: `Automated Sybil detection: Risk score ${analysis.riskScore.riskScore}/100 (${analysis.riskScore.riskLevel})`,
        riskScore: analysis.riskScore.riskScore,
        amount: slashAmount.toString(),
        evidence: {
          sybilAnalysis: analysis,
          reporterComments: analysis.recommendations,
        },
      });

      logger.info(`🚨 Auto-created slash proposal ${proposal.id} for ${address}`);

      // Broadcast via WebSocket
      if (websocketService.isInitialized()) {
        websocketService.broadcastSystemNotification({
          type: 'slash_proposed',
          message: `New slash proposal created for high-risk account ${address}`,
          data: proposal,
        });
      }

      return proposal;
    } catch (error) {
      logger.error(`Error in autoProposeSybilSlash for ${address}:`, error);
      throw error;
    }
  }

  /**
   * Create a new slash proposal
   */
  async createProposal(params: {
    targetAddress: string;
    proposer: string;
    reason: string;
    riskScore: number;
    amount: string;
    evidence: SlashEvidence;
  }): Promise<SlashProposal> {
    const proposalId = this.generateProposalId();

    // Verify proposer has minimum stake (if not system)
    if (params.proposer !== 'SYSTEM_AUTO') {
      const proposerStake = await web3Service.getStakingData(params.proposer);
      if (BigInt(proposerStake.stakedAmount) < BigInt(this.config.minStakeToPropose)) {
        throw new Error('Proposer does not have minimum stake required');
      }
    }

    const proposal: SlashProposal = {
      id: proposalId,
      targetAddress: params.targetAddress,
      proposer: params.proposer,
      reason: params.reason,
      riskScore: params.riskScore,
      amount: params.amount,
      votesFor: 0,
      votesAgainst: 0,
      status: 'pending',
      createdAt: Date.now(),
      votingDeadline: Date.now() + this.config.votingPeriod * 1000,
      evidence: params.evidence,
    };

    this.proposals.set(proposalId, proposal);
    this.votes.set(proposalId, []);

    logger.info(`📋 Created slash proposal ${proposalId} for ${params.targetAddress}`);

    return proposal;
  }

  /**
   * Vote on a slash proposal
   */
  async vote(proposalId: string, voter: string, voteChoice: 'for' | 'against'): Promise<void> {
    const proposal = this.proposals.get(proposalId);

    if (!proposal) {
      throw new Error('Proposal not found');
    }

    if (proposal.status !== 'pending') {
      throw new Error('Proposal is not open for voting');
    }

    if (Date.now() > proposal.votingDeadline) {
      throw new Error('Voting period has ended');
    }

    // Check if voter already voted
    const existingVotes = this.votes.get(proposalId) || [];
    if (existingVotes.some(v => v.voter === voter)) {
      throw new Error('Already voted on this proposal');
    }

    // Verify voter has minimum stake
    const voterStake = await web3Service.getStakingData(voter);
    if (BigInt(voterStake.stakedAmount) < BigInt(this.config.minStakeToVote)) {
      throw new Error('Voter does not have minimum stake required');
    }

    // Calculate vote weight based on stake
    const weight = Number(ethers.formatEther(voterStake.stakedAmount));

    const vote: Vote = {
      proposalId,
      voter,
      vote: voteChoice,
      weight,
      timestamp: Date.now(),
    };

    existingVotes.push(vote);
    this.votes.set(proposalId, existingVotes);

    // Update vote counts
    if (voteChoice === 'for') {
      proposal.votesFor += weight;
    } else {
      proposal.votesAgainst += weight;
    }

    logger.info(`🗳️  Vote recorded: ${voter} voted ${voteChoice} on proposal ${proposalId} (weight: ${weight})`);

    // Check if proposal can be executed
    await this.checkAndExecuteProposal(proposalId);
  }

  /**
   * Check if proposal meets execution criteria and execute if ready
   */
  async checkAndExecuteProposal(proposalId: string): Promise<void> {
    const proposal = this.proposals.get(proposalId);

    if (!proposal || proposal.status !== 'pending') {
      return;
    }

    // Check if voting period ended
    if (Date.now() < proposal.votingDeadline) {
      // Still in voting period, check for early execution (overwhelming majority)
      const totalVotes = proposal.votesFor + proposal.votesAgainst;
      const approvalRate = (proposal.votesFor / totalVotes) * 100;

      if (approvalRate >= 80 && totalVotes >= 100000) {
        // 80%+ approval with significant participation
        await this.executeProposal(proposalId);
      }
      return;
    }

    // Voting period ended, finalize
    await this.finalizeProposal(proposalId);
  }

  /**
   * Finalize proposal after voting period
   */
  async finalizeProposal(proposalId: string): Promise<void> {
    const proposal = this.proposals.get(proposalId);

    if (!proposal || proposal.status !== 'pending') {
      return;
    }

    const totalVotes = proposal.votesFor + proposal.votesAgainst;
    const approvalRate = totalVotes > 0 ? (proposal.votesFor / totalVotes) * 100 : 0;

    // Check quorum
    if (approvalRate >= this.config.quorumPercentage) {
      proposal.status = 'approved';
      await this.executeProposal(proposalId);
    } else {
      proposal.status = 'rejected';
      logger.info(`❌ Proposal ${proposalId} rejected: ${approvalRate.toFixed(2)}% approval`);
    }
  }

  /**
   * Execute approved slash on-chain
   */
  async executeProposal(proposalId: string): Promise<void> {
    const proposal = this.proposals.get(proposalId);

    if (!proposal) {
      throw new Error('Proposal not found');
    }

    if (proposal.status === 'executed') {
      throw new Error('Proposal already executed');
    }

    try {
      logger.info(`⚡ Executing slash proposal ${proposalId}...`);

      // Call smart contract slash function
      const contract = web3Service.getStakingContract();
      const signer = web3Service.getSigner();

      if (!signer) {
        throw new Error('No signer available for execution');
      }

      const contractWithSigner = contract.connect(signer);

      // Execute slash on-chain
      const tx = await contractWithSigner.slashUser(
        proposal.targetAddress,
        proposal.amount,
        proposal.reason
      );

      logger.info(`📝 Slash transaction sent: ${tx.hash}`);

      // Wait for confirmation
      const receipt = await tx.wait();

      proposal.status = 'executed';
      proposal.executedAt = Date.now();

      logger.info(`✅ Slash executed successfully in block ${receipt?.blockNumber}`);

      // Store in history
      const history = this.slashHistory.get(proposal.targetAddress) || [];
      history.push(proposal);
      this.slashHistory.set(proposal.targetAddress, history);

      // Broadcast execution
      if (websocketService.isInitialized()) {
        websocketService.broadcastSlashExecution({
          proposalId: proposal.id,
          targetAddress: proposal.targetAddress,
          amount: proposal.amount,
          txHash: tx.hash,
          blockNumber: receipt?.blockNumber,
        });
      }
    } catch (error) {
      logger.error(`Error executing slash proposal ${proposalId}:`, error);
      throw error;
    }
  }

  /**
   * Cancel a proposal (admin only)
   */
  async cancelProposal(proposalId: string, reason: string): Promise<void> {
    const proposal = this.proposals.get(proposalId);

    if (!proposal) {
      throw new Error('Proposal not found');
    }

    if (proposal.status !== 'pending') {
      throw new Error('Can only cancel pending proposals');
    }

    proposal.status = 'cancelled';
    logger.info(`🚫 Proposal ${proposalId} cancelled: ${reason}`);
  }

  /**
   * Get proposal by ID
   */
  getProposal(proposalId: string): SlashProposal | undefined {
    return this.proposals.get(proposalId);
  }

  /**
   * Get all proposals
   */
  getAllProposals(): SlashProposal[] {
    return Array.from(this.proposals.values());
  }

  /**
   * Get proposals by status
   */
  getProposalsByStatus(status: SlashProposal['status']): SlashProposal[] {
    return Array.from(this.proposals.values()).filter(p => p.status === status);
  }

  /**
   * Get votes for a proposal
   */
  getVotes(proposalId: string): Vote[] {
    return this.votes.get(proposalId) || [];
  }

  /**
   * Get slash history for an address
   */
  getSlashHistory(address: string): SlashProposal[] {
    return this.slashHistory.get(address) || [];
  }

  /**
   * Get slashing statistics
   */
  getStats() {
    const proposals = Array.from(this.proposals.values());

    return {
      total: proposals.length,
      pending: proposals.filter(p => p.status === 'pending').length,
      approved: proposals.filter(p => p.status === 'approved').length,
      rejected: proposals.filter(p => p.status === 'rejected').length,
      executed: proposals.filter(p => p.status === 'executed').length,
      cancelled: proposals.filter(p => p.status === 'cancelled').length,
      totalSlashed: proposals
        .filter(p => p.status === 'executed')
        .reduce((sum, p) => sum + BigInt(p.amount), 0n)
        .toString(),
    };
  }

  /**
   * Update configuration
   */
  updateConfig(newConfig: Partial<SlashConfig>): void {
    this.config = { ...this.config, ...newConfig };
    logger.info('⚙️  Slashing configuration updated');
  }

  /**
   * Get current configuration
   */
  getConfig(): SlashConfig {
    return { ...this.config };
  }

  /**
   * Generate unique proposal ID
   */
  private generateProposalId(): string {
    return `slash-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }
}

// Export singleton instance
export const slashingService = new SlashingService();
