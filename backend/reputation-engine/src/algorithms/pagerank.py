"""
Token-Weighted PageRank Algorithm

Implements PageRank with token staking weights to compute reputation scores.
Uses logarithmic scaling to prevent whale dominance.
"""

import networkx as nx
import numpy as np
from typing import Dict, Optional
import logging

logger = logging.getLogger(__name__)


class TokenWeightedPageRank:
    """
    Implements token-weighted PageRank for reputation scoring
    """

    def __init__(
        self,
        graph: nx.DiGraph,
        staking_data: Dict[str, Dict[str, float]],
        damping: float = 0.85,
        max_iter: int = 100,
        tol: float = 1e-6
    ):
        """
        Initialize TokenWeightedPageRank

        Args:
            graph: Directed graph of social connections
            staking_data: Dict mapping node_id -> {'trac': amount, 'neuro': amount, 'total': amount}
            damping: Damping factor (default 0.85)
            max_iter: Maximum iterations for convergence
            tol: Convergence tolerance
        """
        self.graph = graph
        self.staking_data = staking_data
        self.damping = damping
        self.max_iter = max_iter
        self.tol = tol

    def calculate_edge_weight(self, source: str, target: str) -> float:
        """
        Calculate edge weight based on interaction frequency and stake

        Weight Formula:
        weight = base_weight * (1 + log(stake/1000) * 0.3)

        Args:
            source: Source node ID
            target: Target node ID

        Returns:
            Weighted edge value
        """
        # Get base weight from edge attributes
        edge_data = self.graph[source][target]
        base_weight = edge_data.get('weight', 1.0)

        # Get stake amount for source node
        source_stake = self.staking_data.get(source, {}).get('total', 0)

        # Logarithmic scaling to prevent whale dominance
        # log1p(x) = log(1 + x), handles zero gracefully
        stake_multiplier = np.log1p(source_stake / 1000.0)

        # Combine base weight with stake multiplier
        # Weight contribution from stake is capped at 30%
        return base_weight * (1.0 + stake_multiplier * 0.3)

    def calculate_node_weight(self, node: str) -> float:
        """
        Calculate node importance based on stake and account age

        Weight Formula:
        weight = stake_score * 0.7 + age_score * 0.3
        where:
            stake_score = log(1 + stake/1000)
            age_score = log(1 + age_days/30)

        Args:
            node: Node ID

        Returns:
            Node weight
        """
        node_data = self.graph.nodes[node]

        # Stake component (logarithmic scaling)
        stake = self.staking_data.get(node, {}).get('total', 0)
        stake_score = np.log1p(stake / 1000.0)

        # Age component (logarithmic scaling in months)
        account_age = node_data.get('account_age', 0)
        age_score = np.log1p(account_age / 30.0)  # Convert days to months

        # Combine with weights (stake is more important than age)
        return stake_score * 0.7 + age_score * 0.3

    def compute_pagerank(self) -> Dict[str, float]:
        """
        Compute token-weighted PageRank scores

        Uses power iteration method with:
        - Token-weighted edges
        - Account age and stake weighting
        - Damping factor for random jumps

        Returns:
            Dict mapping node_id -> PageRank score (normalized)
        """
        nodes = list(self.graph.nodes())
        n = len(nodes)

        if n == 0:
            logger.warning("Empty graph, returning empty scores")
            return {}

        node_index = {node: i for i, node in enumerate(nodes)}

        # Initialize scores uniformly
        scores = np.ones(n) / n

        # Build weighted adjacency matrix
        adj_matrix = np.zeros((n, n))

        for source, target in self.graph.edges():
            i, j = node_index[source], node_index[target]
            adj_matrix[i][j] = self.calculate_edge_weight(source, target)

        # Normalize by out-degree to make stochastic
        out_degrees = adj_matrix.sum(axis=1)
        # Avoid division by zero for nodes with no outgoing edges
        out_degrees[out_degrees == 0] = 1
        adj_matrix = adj_matrix / out_degrees[:, np.newaxis]

        # Calculate node weights
        node_weights = np.array([self.calculate_node_weight(node) for node in nodes])
        # Normalize node weights
        node_weights_sum = node_weights.sum()
        if node_weights_sum > 0:
            node_weights = node_weights / node_weights_sum
        else:
            node_weights = np.ones(n) / n

        # Power iteration for PageRank
        logger.info(f"Starting PageRank computation for {n} nodes...")

        for iteration in range(self.max_iter):
            prev_scores = scores.copy()

            # PageRank update formula:
            # PR(node) = (1-d)/n + d * sum(PR(predecessor)/outdegree(predecessor))
            # Modified with node weights:
            # PR(node) = (1-d) * node_weight + d * transition_probability
            scores = (1 - self.damping) * node_weights + \
                     self.damping * adj_matrix.T.dot(prev_scores)

            # Check convergence
            diff = np.abs(scores - prev_scores).sum()
            if diff < self.tol:
                logger.info(f"PageRank converged in {iteration + 1} iterations (diff: {diff:.2e})")
                break
        else:
            logger.warning(f"PageRank did not converge in {self.max_iter} iterations")

        # Normalize scores to sum to 1
        scores = scores / scores.sum()

        # Convert to dict
        return {node: float(score) for node, score in zip(nodes, scores)}

    def normalize_scores(
        self,
        scores: Dict[str, float],
        scale: int = 1000
    ) -> Dict[str, int]:
        """
        Normalize scores to 0-scale range

        Args:
            scores: Raw PageRank scores
            scale: Maximum score value (default 1000)

        Returns:
            Dict mapping node_id -> normalized score (0-scale)
        """
        if not scores:
            return {}

        values = list(scores.values())
        min_val, max_val = min(values), max(values)
        range_val = max_val - min_val

        # Handle edge case where all scores are equal
        if range_val == 0:
            return {node: scale // 2 for node in scores}

        # Linear normalization to [0, scale]
        normalized = {
            node: int((score - min_val) / range_val * scale)
            for node, score in scores.items()
        }

        return normalized

    def compute_reputation_scores(self) -> Dict[str, int]:
        """
        Compute final reputation scores (0-1000 scale)

        Main entry point for reputation calculation.

        Returns:
            Dict mapping node_id -> reputation score (0-1000)
        """
        logger.info("Computing reputation scores...")

        # Step 1: Compute PageRank
        pagerank_scores = self.compute_pagerank()
        logger.info(f"Computed PageRank for {len(pagerank_scores)} nodes")

        # Step 2: Normalize to 0-1000 scale
        normalized_scores = self.normalize_scores(pagerank_scores, scale=1000)
        logger.info(f"Normalized scores to 0-1000 range")

        # Log statistics
        if normalized_scores:
            scores_array = np.array(list(normalized_scores.values()))
            logger.info(f"Score statistics:")
            logger.info(f"  Mean: {scores_array.mean():.2f}")
            logger.info(f"  Median: {np.median(scores_array):.2f}")
            logger.info(f"  Std: {scores_array.std():.2f}")
            logger.info(f"  Min: {scores_array.min()}")
            logger.info(f"  Max: {scores_array.max()}")

        return normalized_scores

    def get_top_nodes(
        self,
        scores: Dict[str, int],
        n: int = 10
    ) -> list:
        """
        Get top N nodes by reputation score

        Args:
            scores: Reputation scores
            n: Number of top nodes to return

        Returns:
            List of (node_id, score) tuples, sorted by score descending
        """
        sorted_nodes = sorted(
            scores.items(),
            key=lambda x: x[1],
            reverse=True
        )
        return sorted_nodes[:n]


# Example usage and testing
if __name__ == "__main__":
    import logging
    logging.basicConfig(level=logging.INFO)

    # Create sample graph
    G = nx.DiGraph()

    # Add nodes with attributes
    G.add_node('alice', account_age=365)
    G.add_node('bob', account_age=180)
    G.add_node('charlie', account_age=90)
    G.add_node('dave', account_age=30)
    G.add_node('eve', account_age=200)

    # Add edges with weights (interaction frequency)
    G.add_edge('alice', 'bob', weight=5.0)
    G.add_edge('alice', 'charlie', weight=3.0)
    G.add_edge('bob', 'charlie', weight=4.0)
    G.add_edge('charlie', 'dave', weight=2.0)
    G.add_edge('dave', 'alice', weight=1.0)
    G.add_edge('eve', 'alice', weight=2.0)
    G.add_edge('eve', 'bob', weight=3.0)

    # Staking data (TRAC amounts)
    staking_data = {
        'alice': {'trac': 10000, 'neuro': 0, 'total': 10000},
        'bob': {'trac': 5000, 'neuro': 2000, 'total': 7000},
        'charlie': {'trac': 1000, 'neuro': 500, 'total': 1500},
        'dave': {'trac': 500, 'neuro': 0, 'total': 500},
        'eve': {'trac': 8000, 'neuro': 1000, 'total': 9000},
    }

    # Compute reputation
    pr = TokenWeightedPageRank(G, staking_data)
    scores = pr.compute_reputation_scores()

    print("\n📊 Reputation Scores:")
    print("=" * 50)
    for node, score in sorted(scores.items(), key=lambda x: x[1], reverse=True):
        stake = staking_data[node]['total']
        age = G.nodes[node]['account_age']
        print(f"{node:10s}: {score:4d}/1000  (stake: {stake:6.0f}, age: {age:3d} days)")

    print("\n🏆 Top 3 Users:")
    for i, (node, score) in enumerate(pr.get_top_nodes(scores, n=3), 1):
        print(f"{i}. {node}: {score}/1000")
