#!/usr/bin/env python3
"""
Wrapper script to run PageRank calculation and return results as JSON
Called by Node.js API
"""

import json
import sys
import os

# Add src to path
sys.path.insert(0, os.path.dirname(__file__))

from algorithms.pagerank import TokenWeightedPageRank
from models.graph import GraphDatabase


def calculate_pagerank():
    """Run PageRank and return scores as JSON"""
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
            return {"success": False, "error": "No nodes in graph", "scores": {}}

        # Get staking data
        staking_data = graph_db.get_staking_data()

        # Calculate PageRank
        pr = TokenWeightedPageRank(graph, staking_data)
        scores = pr.compute_reputation_scores()

        graph_db.close()

        return {
            "success": True,
            "scores": scores,
            "nodeCount": len(scores),
            "stats": {
                "mean": sum(scores.values()) / len(scores) if scores else 0,
                "max": max(scores.values()) if scores else 0,
                "min": min(scores.values()) if scores else 0,
            }
        }

    except Exception as e:
        return {"success": False, "error": str(e), "scores": {}}


if __name__ == "__main__":
    if len(sys.argv) > 1 and sys.argv[1] == "calculate-pagerank":
        result = calculate_pagerank()
        print(json.dumps(result))
    else:
        print(json.dumps({"error": "Invalid command"}))
        sys.exit(1)
