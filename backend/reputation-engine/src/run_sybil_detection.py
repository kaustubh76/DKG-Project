#!/usr/bin/env python3
"""
Wrapper script to run Sybil detection and return results as JSON
Called by Node.js API
"""

import json
import sys
import os

# Add src to path
sys.path.insert(0, os.path.dirname(__file__))

from algorithms.sybil_detection import SybilDetector
from models.graph import GraphDatabase


def check_sybil(address=None):
    """Run Sybil detection and return probability"""
    try:
        # Connect to Neo4j
        graph_db = GraphDatabase(
            uri=os.getenv('NEO4J_URL', 'bolt://localhost:7687'),
            user=os.getenv('NEO4J_USER', 'neo4j'),
            password=os.getenv('NEO4J_PASSWORD', 'password')
        )

        # Load graph
        graph = graph_db.load_graph()

        if graph.number_of_nodes() == 0:
            return {"success": False, "error": "No nodes in graph"}

        # Run Sybil detection
        detector = SybilDetector(graph)
        sybil_scores = detector.detect_clusters()

        graph_db.close()

        if address:
            # Return score for specific address
            return {
                "success": True,
                "address": address,
                "sybilProbability": sybil_scores.get(address, 0.0)
            }
        else:
            # Return all scores
            return {
                "success": True,
                "scores": sybil_scores,
                "highRiskCount": sum(1 for s in sybil_scores.values() if s > 0.7)
            }

    except Exception as e:
        return {"success": False, "error": str(e)}


if __name__ == "__main__":
    if len(sys.argv) > 2 and sys.argv[1] == "sybil-check":
        address = sys.argv[2]
        result = check_sybil(address)
    elif len(sys.argv) > 1 and sys.argv[1] == "sybil-all":
        result = check_sybil()
    else:
        result = {"error": "Invalid command. Use: sybil-check <address> or sybil-all"}

    print(json.dumps(result))
