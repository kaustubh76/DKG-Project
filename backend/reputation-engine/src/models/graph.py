"""
Graph Database Model

Handles Neo4j connections and graph data loading.
"""

import networkx as nx
from neo4j import GraphDatabase as Neo4jDriver
import logging

logger = logging.getLogger(__name__)


class GraphDatabase:
    """Neo4j graph database interface"""

    def __init__(self, uri: str, user: str, password: str):
        self.driver = Neo4jDriver.driver(uri, auth=(user, password))
        logger.info(f"Connected to Neo4j at {uri}")

    def close(self):
        """Close the database connection"""
        self.driver.close()
        logger.info("Neo4j connection closed")

    def load_graph(self) -> nx.DiGraph:
        """Load the social graph from Neo4j"""
        graph = nx.DiGraph()

        with self.driver.session() as session:
            # Load nodes
            node_query = """
            MATCH (u:User)
            RETURN u.id AS id, u.account_age AS account_age,
                   u.follower_count AS follower_count,
                   u.transaction_count AS transaction_count
            """
            nodes = session.run(node_query)

            for record in nodes:
                graph.add_node(
                    record['id'],
                    account_age=record.get('account_age', 0),
                    follower_count=record.get('follower_count', 0),
                    tx_count=record.get('transaction_count', 0)
                )

            # Load edges
            edge_query = """
            MATCH (u1:User)-[r]->(u2:User)
            RETURN u1.id AS source, u2.id AS target,
                   type(r) AS type, r.weight AS weight,
                   r.timestamp AS timestamp
            """
            edges = session.run(edge_query)

            for record in edges:
                graph.add_edge(
                    record['source'],
                    record['target'],
                    type=record['type'],
                    weight=record.get('weight', 1.0),
                    timestamp=record.get('timestamp')
                )

        return graph

    def get_staking_data(self) -> dict:
        """Get staking data for all users"""
        staking_data = {}

        with self.driver.session() as session:
            query = """
            MATCH (u:User)
            RETURN u.id AS id, u.staked_trac AS trac, u.staked_neuro AS neuro
            """
            result = session.run(query)

            for record in result:
                user_id = record['id']
                trac = record.get('trac', 0) or 0
                neuro = record.get('neuro', 0) or 0
                staking_data[user_id] = {
                    'trac': float(trac),
                    'neuro': float(neuro),
                    'total': float(trac) + float(neuro)
                }

        return staking_data

    def save_reputation_scores(self, scores: dict, sybil_scores: dict):
        """Save reputation and Sybil scores to Neo4j"""
        with self.driver.session() as session:
            for user_id, score in scores.items():
                sybil_prob = sybil_scores.get(user_id, 0.0)

                query = """
                MATCH (u:User {id: $user_id})
                SET u.reputationScore = $score,
                    u.sybilProbability = $sybil_prob,
                    u.lastUpdated = datetime()
                """

                session.run(query, user_id=user_id, score=score, sybil_prob=sybil_prob)

        logger.info(f"Saved {len(scores)} reputation scores to database")
