"""
Sybil Detection using DBSCAN Clustering

Detects Sybil attacks by identifying suspicious clusters of accounts
based on behavioral patterns and network topology.
"""

import networkx as nx
import numpy as np
import pandas as pd
from sklearn.cluster import DBSCAN
from sklearn.preprocessing import StandardScaler
from typing import Dict, List, Tuple
import logging

logger = logging.getLogger(__name__)


class SybilDetector:
    """
    Detect Sybil attacks using clustering and behavioral analysis
    """

    def __init__(self, graph: nx.Graph):
        """
        Initialize Sybil Detector

        Args:
            graph: Social graph (undirected for clustering)
        """
        self.graph = graph.to_undirected() if graph.is_directed() else graph

    def extract_features(self, node: str) -> Dict[str, float]:
        """
        Extract features for Sybil detection

        Features:
        - degree_centrality: Connection density
        - clustering_coefficient: How connected neighbors are
        - betweenness_centrality: Bridge position in network
        - account_age: Age in days
        - transaction_count: Total transactions
        - unique_interactions: Number of unique connections
        - avg_interaction_value: Average transaction value
        - temporal_regularity: How regular the activity pattern is

        Args:
            node: Node ID

        Returns:
            Dict of feature values
        """
        node_data = self.graph.nodes.get(node, {})

        # Network topology features
        degree_centrality = nx.degree_centrality(self.graph).get(node, 0)
        clustering_coef = nx.clustering(self.graph, node)

        # Betweenness is expensive, so we approximate
        # For large graphs, use sampled betweenness
        try:
            betweenness = nx.betweenness_centrality(
                self.graph,
                k=min(100, len(self.graph))  # Sample for efficiency
            ).get(node, 0)
        except:
            betweenness = 0

        # Account attributes
        account_age = node_data.get('account_age', 0)
        tx_count = node_data.get('transaction_count', 0)

        # Interaction patterns
        unique_interactions = len(list(self.graph.neighbors(node)))
        avg_interaction_value = self._calculate_avg_interaction_value(node)
        temporal_regularity = self._calculate_temporal_regularity(node)

        # Additional features
        follower_count = node_data.get('twitter_followers', 0) + \
                        node_data.get('github_followers', 0)

        # Calculate ratio metrics
        if follower_count > 0:
            interaction_to_follower_ratio = unique_interactions / follower_count
        else:
            interaction_to_follower_ratio = 0

        return {
            'degree_centrality': degree_centrality,
            'clustering_coefficient': clustering_coef,
            'betweenness_centrality': betweenness,
            'account_age': account_age,
            'transaction_count': tx_count,
            'unique_interactions': unique_interactions,
            'avg_interaction_value': avg_interaction_value,
            'temporal_regularity': temporal_regularity,
            'follower_count': follower_count,
            'interaction_to_follower_ratio': interaction_to_follower_ratio,
        }

    def detect_clusters(
        self,
        eps: float = 0.3,
        min_samples: int = 5
    ) -> Dict[str, float]:
        """
        Use DBSCAN to find suspicious clusters

        Args:
            eps: Maximum distance between samples (DBSCAN parameter)
            min_samples: Minimum samples in a cluster (DBSCAN parameter)

        Returns:
            Dict mapping node_id -> sybil_probability (0-1)
        """
        nodes = list(self.graph.nodes())
        if len(nodes) == 0:
            logger.warning("Empty graph, returning empty sybil scores")
            return {}

        logger.info(f"Extracting features for {len(nodes)} nodes...")

        # Extract features for all nodes
        features_list = []
        valid_nodes = []

        for node in nodes:
            try:
                features = self.extract_features(node)
                features_list.append(features)
                valid_nodes.append(node)
            except Exception as e:
                logger.warning(f"Failed to extract features for {node}: {e}")
                continue

        if len(features_list) == 0:
            logger.warning("No valid features extracted")
            return {}

        # Create feature matrix
        df = pd.DataFrame(features_list, index=valid_nodes)

        logger.info(f"Feature matrix shape: {df.shape}")
        logger.info(f"Features: {list(df.columns)}")

        # Handle missing values
        df = df.fillna(0)

        # Normalize features
        scaler = StandardScaler()
        features_normalized = scaler.fit_transform(df)

        # Apply DBSCAN
        logger.info(f"Running DBSCAN (eps={eps}, min_samples={min_samples})...")
        clustering = DBSCAN(eps=eps, min_samples=min_samples)
        labels = clustering.fit_predict(features_normalized)

        # Analyze clusters and assign Sybil probabilities
        logger.info(f"Found {len(set(labels))} clusters (including noise)")

        sybil_scores = {}
        cluster_stats = self._analyze_clusters(valid_nodes, labels, df)

        for node, label in zip(valid_nodes, labels):
            if label == -1:  # Outlier/noise
                # Outliers are less suspicious in this context
                sybil_scores[node] = 0.1
            else:
                # Calculate suspiciousness of the cluster
                sybil_scores[node] = self._calculate_cluster_suspiciousness(
                    label,
                    cluster_stats[label],
                    df.loc[node]
                )

        # Log summary statistics
        scores_array = np.array(list(sybil_scores.values()))
        logger.info(f"Sybil score statistics:")
        logger.info(f"  Mean: {scores_array.mean():.3f}")
        logger.info(f"  Median: {np.median(scores_array):.3f}")
        logger.info(f"  Max: {scores_array.max():.3f}")
        logger.info(f"  High risk (>0.7): {(scores_array > 0.7).sum()} nodes")

        return sybil_scores

    def _analyze_clusters(
        self,
        nodes: List[str],
        labels: np.ndarray,
        features_df: pd.DataFrame
    ) -> Dict[int, Dict]:
        """
        Analyze clusters to compute statistics

        Args:
            nodes: List of node IDs
            labels: Cluster labels from DBSCAN
            features_df: DataFrame of features

        Returns:
            Dict mapping cluster_label -> cluster statistics
        """
        cluster_stats = {}

        unique_labels = set(labels)
        for label in unique_labels:
            if label == -1:  # Skip noise
                continue

            # Get nodes in this cluster
            cluster_mask = labels == label
            cluster_nodes = [node for node, mask in zip(nodes, cluster_mask) if mask]
            cluster_features = features_df.loc[cluster_nodes]

            # Calculate cluster statistics
            stats = {
                'size': len(cluster_nodes),
                'avg_age': cluster_features['account_age'].mean(),
                'avg_tx_count': cluster_features['transaction_count'].mean(),
                'avg_clustering_coef': cluster_features['clustering_coefficient'].mean(),
                'internal_edges': self._count_internal_edges(cluster_nodes),
                'external_edges': self._count_external_edges(cluster_nodes),
            }

            # Calculate internal/external edge ratio
            total_edges = stats['internal_edges'] + stats['external_edges']
            if total_edges > 0:
                stats['edge_ratio'] = stats['internal_edges'] / total_edges
            else:
                stats['edge_ratio'] = 0

            cluster_stats[label] = stats

        return cluster_stats

    def _calculate_cluster_suspiciousness(
        self,
        label: int,
        cluster_stats: Dict,
        node_features: pd.Series
    ) -> float:
        """
        Calculate how suspicious a cluster is

        Sybil indicators:
        - Low account age
        - High internal/external edge ratio
        - Similar behavioral patterns
        - Low clustering coefficient (isolated group)

        Args:
            label: Cluster label
            cluster_stats: Statistics for the cluster
            node_features: Features of the specific node

        Returns:
            Sybil probability (0-1)
        """
        suspicion_score = 0.0

        # Factor 1: Account age (newer = more suspicious)
        avg_age = cluster_stats['avg_age']
        if avg_age < 30:
            suspicion_score += 0.3
        elif avg_age < 90:
            suspicion_score += 0.2
        elif avg_age < 180:
            suspicion_score += 0.1

        # Factor 2: Internal/external edge ratio
        edge_ratio = cluster_stats['edge_ratio']
        if edge_ratio > 0.7:  # Very insular
            suspicion_score += 0.3
        elif edge_ratio > 0.5:
            suspicion_score += 0.2

        # Factor 3: Cluster size (moderate size clusters are suspicious)
        cluster_size = cluster_stats['size']
        if 5 <= cluster_size <= 50:
            suspicion_score += 0.2

        # Factor 4: Low transaction count
        avg_tx = cluster_stats['avg_tx_count']
        if avg_tx < 10:
            suspicion_score += 0.2

        # Factor 5: Low clustering coefficient (not well integrated)
        avg_cluster_coef = cluster_stats['avg_clustering_coef']
        if avg_cluster_coef < 0.1:
            suspicion_score += 0.1

        # Cap at 1.0
        return min(1.0, suspicion_score)

    def _count_internal_edges(self, cluster_nodes: List[str]) -> int:
        """Count edges within the cluster"""
        count = 0
        cluster_set = set(cluster_nodes)

        for node in cluster_nodes:
            neighbors = set(self.graph.neighbors(node))
            count += len(neighbors & cluster_set)

        # Divide by 2 for undirected graph
        return count // 2

    def _count_external_edges(self, cluster_nodes: List[str]) -> int:
        """Count edges from cluster to outside"""
        count = 0
        cluster_set = set(cluster_nodes)

        for node in cluster_nodes:
            neighbors = set(self.graph.neighbors(node))
            count += len(neighbors - cluster_set)

        return count

    def _calculate_avg_interaction_value(self, node: str) -> float:
        """Calculate average interaction value"""
        neighbors = list(self.graph.neighbors(node))

        if not neighbors:
            return 0.0

        total_weight = 0.0
        count = 0

        for neighbor in neighbors:
            edge_data = self.graph[node][neighbor]
            weight = edge_data.get('weight', 1.0)
            total_weight += weight
            count += 1

        return total_weight / count if count > 0 else 0.0

    def _calculate_temporal_regularity(self, node: str) -> float:
        """
        Calculate temporal regularity of interactions

        Regular, bot-like patterns have high regularity.
        Organic human behavior has low regularity.

        Returns:
            Regularity score (0-1, higher = more regular = more suspicious)
        """
        # Placeholder implementation
        # In production, analyze timestamps of interactions
        # Calculate variance in time intervals
        # High variance = low regularity = less suspicious

        # For now, return a neutral value
        return 0.5

    def get_high_risk_nodes(
        self,
        sybil_scores: Dict[str, float],
        threshold: float = 0.7
    ) -> List[Tuple[str, float]]:
        """
        Get nodes with high Sybil probability

        Args:
            sybil_scores: Sybil probability scores
            threshold: Probability threshold for high risk

        Returns:
            List of (node_id, probability) for high-risk nodes
        """
        high_risk = [
            (node, score)
            for node, score in sybil_scores.items()
            if score >= threshold
        ]

        return sorted(high_risk, key=lambda x: x[1], reverse=True)


# Example usage and testing
if __name__ == "__main__":
    import logging
    logging.basicConfig(level=logging.INFO)

    # Create sample graph with some Sybil accounts
    G = nx.Graph()

    # Normal users (well-connected, older accounts)
    normal_users = ['alice', 'bob', 'charlie', 'david', 'eve']
    for i, user in enumerate(normal_users):
        G.add_node(user, account_age=200 + i * 30, transaction_count=50 + i * 10)

    # Connect normal users (organic network)
    G.add_edge('alice', 'bob', weight=5.0)
    G.add_edge('alice', 'charlie', weight=3.0)
    G.add_edge('bob', 'charlie', weight=4.0)
    G.add_edge('charlie', 'david', weight=2.0)
    G.add_edge('david', 'eve', weight=3.0)
    G.add_edge('eve', 'alice', weight=2.0)

    # Sybil cluster (new accounts, highly interconnected)
    sybil_users = ['sybil1', 'sybil2', 'sybil3', 'sybil4', 'sybil5', 'sybil6']
    for i, user in enumerate(sybil_users):
        G.add_node(user, account_age=10 + i, transaction_count=3 + i)

    # Connect Sybil accounts to each other (tight cluster)
    for i in range(len(sybil_users)):
        for j in range(i + 1, len(sybil_users)):
            G.add_edge(sybil_users[i], sybil_users[j], weight=1.0)

    # Few connections to normal network
    G.add_edge('sybil1', 'alice', weight=1.0)
    G.add_edge('sybil2', 'bob', weight=1.0)

    print(f"\n📊 Graph Statistics:")
    print(f"Total nodes: {G.number_of_nodes()}")
    print(f"Total edges: {G.number_of_edges()}")
    print(f"Average clustering coefficient: {nx.average_clustering(G):.3f}")

    # Run Sybil detection
    detector = SybilDetector(G)
    sybil_scores = detector.detect_clusters(eps=0.4, min_samples=3)

    print("\n🚨 Sybil Detection Results:")
    print("=" * 60)

    # Sort by sybil probability
    sorted_scores = sorted(sybil_scores.items(), key=lambda x: x[1], reverse=True)

    for node, prob in sorted_scores:
        risk_level = "🔴 HIGH" if prob > 0.7 else "🟡 MEDIUM" if prob > 0.4 else "🟢 LOW"
        print(f"{node:10s}: {prob:.3f} {risk_level}")

    # Get high-risk nodes
    high_risk = detector.get_high_risk_nodes(sybil_scores, threshold=0.7)
    print(f"\n⚠️  High Risk Nodes (>{0.7}):")
    for node, prob in high_risk:
        print(f"  - {node}: {prob:.3f}")
