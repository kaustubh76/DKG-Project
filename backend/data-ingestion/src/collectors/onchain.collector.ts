import { ethers } from 'ethers';
import { logger } from '../utils/logger';

export interface OnChainUser {
  address: string;
  transactionCount: number;
  uniqueInteractions: string[];
  totalValueTransferred: string;
  contractInteractions: number;
  firstTransactionDate: Date;
  nftCount: number;
  tokenBalances: Map<string, string>;
}

export interface OnChainGraph {
  user: OnChainUser;
  interactions: Map<string, InteractionData>;
  contractsUsed: string[];
  nftsOwned: NFTData[];
}

export interface InteractionData {
  address: string;
  transactionCount: number;
  totalValue: string;
  firstInteraction: Date;
  lastInteraction: Date;
  weight: number;
}

export interface NFTData {
  contractAddress: string;
  tokenId: string;
  name?: string;
}

export class OnChainCollector {
  private provider: ethers.JsonRpcProvider;
  private readonly MAX_BLOCKS_TO_SCAN = 10000;

  constructor(rpcUrl: string) {
    this.provider = new ethers.JsonRpcProvider(rpcUrl);
  }

  /**
   * Collect on-chain graph data for an address
   */
  async collectAddressGraph(address: string): Promise<OnChainGraph> {
    try {
      logger.info(`Starting on-chain data collection for ${address}`);

      // Validate address
      if (!ethers.isAddress(address)) {
        throw new Error(`Invalid Ethereum address: ${address}`);
      }

      // Get transaction count
      const transactionCount = await this.provider.getTransactionCount(address);
      logger.info(`Address ${address} has ${transactionCount} transactions`);

      // Get recent transaction history
      const latestBlock = await this.provider.getBlockNumber();
      const fromBlock = Math.max(0, latestBlock - this.MAX_BLOCKS_TO_SCAN);

      const interactions = await this.analyzeTransactionHistory(
        address,
        fromBlock,
        latestBlock
      );

      // Get unique interactions
      const uniqueInteractions = Array.from(interactions.keys());

      // Calculate total value transferred
      const totalValue = this.calculateTotalValue(interactions);

      // Count contract interactions
      const contractInteractions = await this.countContractInteractions(interactions);

      // Get first transaction date (approximate)
      const firstTxDate = await this.getFirstTransactionDate(address, interactions);

      // Get NFT holdings (using simple approach)
      const nfts = await this.getNFTHoldings(address);

      // Get major token balances
      const tokenBalances = await this.getTokenBalances(address);

      // Build user profile
      const user: OnChainUser = {
        address,
        transactionCount,
        uniqueInteractions,
        totalValueTransferred: totalValue,
        contractInteractions,
        firstTransactionDate: firstTxDate,
        nftCount: nfts.length,
        tokenBalances,
      };

      // Extract contracts used
      const contractsUsed: string[] = [];
      for (const [addr, data] of interactions) {
        if (await this.isContract(addr)) {
          contractsUsed.push(addr);
        }
      }

      return {
        user,
        interactions,
        contractsUsed,
        nftsOwned: nfts,
      };
    } catch (error) {
      logger.error(`Error collecting on-chain data for ${address}:`, error);
      throw error;
    }
  }

  /**
   * Analyze transaction history to build interaction graph
   */
  private async analyzeTransactionHistory(
    address: string,
    fromBlock: number,
    toBlock: number
  ): Promise<Map<string, InteractionData>> {
    const interactions = new Map<string, InteractionData>();

    try {
      // Note: In production, use an indexer like The Graph or Etherscan API
      // This is a simplified version for demonstration

      logger.info(`Scanning blocks ${fromBlock} to ${toBlock} for ${address}`);

      // Get sent transactions (limited scan for demo)
      const sentFilter = {
        fromBlock,
        toBlock,
        address: null,
        topics: null,
      };

      // In production, you would use:
      // - Etherscan API for transaction history
      // - The Graph for indexed data
      // - Alchemy/Infura enhanced APIs

      // For now, we'll simulate with a smaller approach
      // Get recent blocks and scan for transactions
      const recentBlocks = Math.min(100, toBlock - fromBlock);

      for (let i = 0; i < recentBlocks; i++) {
        const blockNumber = toBlock - i;
        try {
          const block = await this.provider.getBlock(blockNumber, true);

          if (block && block.transactions) {
            for (const txHash of block.transactions) {
              if (typeof txHash === 'string') {
                const tx = await this.provider.getTransaction(txHash);

                if (tx && (tx.from.toLowerCase() === address.toLowerCase() ||
                          (tx.to && tx.to.toLowerCase() === address.toLowerCase()))) {

                  const counterparty = tx.from.toLowerCase() === address.toLowerCase()
                    ? tx.to
                    : tx.from;

                  if (counterparty) {
                    this.updateInteraction(
                      interactions,
                      counterparty,
                      tx.value.toString(),
                      block.timestamp
                    );
                  }
                }
              }
            }
          }

          // Rate limiting
          if (i % 10 === 0) {
            await this.sleep(100);
          }
        } catch (error) {
          logger.debug(`Error processing block ${blockNumber}`);
          continue;
        }
      }

      return interactions;
    } catch (error) {
      logger.error('Error analyzing transaction history:', error);
      return interactions;
    }
  }

  /**
   * Update interaction data
   */
  private updateInteraction(
    interactions: Map<string, InteractionData>,
    address: string,
    value: string,
    timestamp: number
  ): void {
    const existing = interactions.get(address);
    const date = new Date(timestamp * 1000);

    if (existing) {
      existing.transactionCount++;
      existing.totalValue = (
        BigInt(existing.totalValue) + BigInt(value)
      ).toString();
      existing.lastInteraction = date;
      existing.weight = this.calculateInteractionWeight(existing);
    } else {
      interactions.set(address, {
        address,
        transactionCount: 1,
        totalValue: value,
        firstInteraction: date,
        lastInteraction: date,
        weight: 1.0,
      });
    }
  }

  /**
   * Calculate interaction weight based on frequency and value
   */
  private calculateInteractionWeight(data: InteractionData): number {
    // Weight formula: log(txCount) + log(value in ETH)
    const txWeight = Math.log1p(data.transactionCount);
    const valueInEth = Number(ethers.formatEther(data.totalValue));
    const valueWeight = Math.log1p(valueInEth);

    return txWeight + valueWeight;
  }

  /**
   * Calculate total value transferred
   */
  private calculateTotalValue(interactions: Map<string, InteractionData>): string {
    let total = BigInt(0);

    for (const data of interactions.values()) {
      total += BigInt(data.totalValue);
    }

    return ethers.formatEther(total);
  }

  /**
   * Count interactions with contracts
   */
  private async countContractInteractions(
    interactions: Map<string, InteractionData>
  ): Promise<number> {
    let count = 0;

    for (const address of interactions.keys()) {
      if (await this.isContract(address)) {
        count++;
      }
    }

    return count;
  }

  /**
   * Check if address is a contract
   */
  private async isContract(address: string): Promise<boolean> {
    try {
      const code = await this.provider.getCode(address);
      return code !== '0x';
    } catch (error) {
      return false;
    }
  }

  /**
   * Get approximate first transaction date
   */
  private async getFirstTransactionDate(
    address: string,
    interactions: Map<string, InteractionData>
  ): Promise<Date> {
    // Find earliest interaction date
    let earliest = new Date();

    for (const data of interactions.values()) {
      if (data.firstInteraction < earliest) {
        earliest = data.firstInteraction;
      }
    }

    // If no interactions found, return current date
    if (earliest.getTime() === new Date().getTime()) {
      return new Date();
    }

    return earliest;
  }

  /**
   * Get NFT holdings (simplified - checks common NFT contracts)
   */
  private async getNFTHoldings(address: string): Promise<NFTData[]> {
    const nfts: NFTData[] = [];

    // In production, use:
    // - Alchemy NFT API
    // - Moralis NFT API
    // - OpenSea API
    // - The Graph subgraphs

    // For now, return empty array
    // This would be implemented with proper NFT indexing
    return nfts;
  }

  /**
   * Get token balances for major tokens
   */
  private async getTokenBalances(address: string): Promise<Map<string, string>> {
    const balances = new Map<string, string>();

    // Get ETH balance
    const ethBalance = await this.provider.getBalance(address);
    balances.set('ETH', ethers.formatEther(ethBalance));

    // In production, check major ERC20 tokens:
    // - Use Alchemy Token API
    // - Use multicall to batch token balance checks
    // - Common tokens: USDC, USDT, DAI, WETH, etc.

    return balances;
  }

  /**
   * Get account age in days
   */
  getAccountAge(firstTransactionDate: Date): number {
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - firstTransactionDate.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  }

  /**
   * Sleep helper
   */
  private sleep(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  /**
   * Batch collect data for multiple addresses
   */
  async batchCollect(addresses: string[]): Promise<Map<string, OnChainGraph>> {
    const results = new Map<string, OnChainGraph>();

    for (const address of addresses) {
      try {
        const graph = await this.collectAddressGraph(address);
        results.set(address, graph);

        await this.sleep(500);
      } catch (error) {
        logger.error(`Failed to collect data for ${address}:`, error);
        continue;
      }
    }

    return results;
  }
}
