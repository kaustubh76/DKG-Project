#!/usr/bin/env python3
"""
Reputation Engine - Main Entry Point

Runs periodic reputation score calculations using PageRank and Sybil detection.
"""

import os
import sys
import time
import logging
from dotenv import load_dotenv

# Add src to path
sys.path.insert(0, os.path.dirname(__file__))

from algorithms.pagerank import TokenWeightedPageRank
from algorithms.sybil_detection import SybilDetector
from models.graph import GraphDatabase

# Load environment variables
load_dotenv()

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s [%(levelname)s] %(message)s',
    handlers=[
        logging.StreamHandler(),
        logging.FileHandler('reputation_engine.log')
    ]
)

logger = logging.getLogger(__name__)


def main():
    """Main execution loop"""
    logger.info("Starting Reputation Engine...")

    # Initialize graph database connection
    graph_db = GraphDatabase(
        uri=os.getenv('NEO4J_URL', 'bolt://localhost:7687'),
        user=os.getenv('NEO4J_USER', 'neo4j'),
        password=os.getenv('NEO4J_PASSWORD', 'password')
    )

    try:
        # Main processing loop
        while True:
            logger.info("Starting reputation calculation cycle...")

            # Step 1: Load graph data
            logger.info("Loading graph data from Neo4j...")
            graph_data = graph_db.load_graph()

            if graph_data.number_of_nodes() == 0:
                logger.warning("No nodes found in graph. Waiting...")
                time.sleep(60)
                continue

            logger.info(f"Loaded graph with {graph_data.number_of_nodes()} nodes "
                       f"and {graph_data.number_of_edges()} edges")

            # Step 2: Get staking data
            staking_data = graph_db.get_staking_data()
            logger.info(f"Loaded staking data for {len(staking_data)} users")

            # Step 3: Calculate PageRank scores
            logger.info("Calculating PageRank scores...")
            pagerank = TokenWeightedPageRank(graph_data, staking_data)
            scores = pagerank.compute_reputation_scores()
            logger.info(f"Calculated scores for {len(scores)} nodes")

            # Step 4: Run Sybil detection
            logger.info("Running Sybil detection...")
            sybil_detector = SybilDetector(graph_data)
            sybil_scores = sybil_detector.detect_clusters()
            logger.info(f"Detected Sybil scores for {len(sybil_scores)} nodes")

            # Step 5: Save results
            logger.info("Saving results to database...")
            graph_db.save_reputation_scores(scores, sybil_scores)
            logger.info("Results saved successfully")

            # Wait before next cycle (e.g., 1 hour)
            sleep_duration = int(os.getenv('CALCULATION_INTERVAL', '3600'))
            logger.info(f"Sleeping for {sleep_duration} seconds...")
            time.sleep(sleep_duration)

    except KeyboardInterrupt:
        logger.info("Received interrupt signal. Shutting down...")
    except Exception as e:
        logger.error(f"Error in main loop: {e}", exc_info=True)
    finally:
        graph_db.close()
        logger.info("Reputation Engine stopped")


if __name__ == "__main__":
    main()
