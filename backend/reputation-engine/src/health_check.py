#!/usr/bin/env python3
"""
Health check script for Python reputation engine
"""

import json
import sys

def health_check():
    """Check if reputation engine is healthy"""
    try:
        import networkx as nx
        import pandas as pd
        import sklearn
        import neo4j

        return {
            "healthy": True,
            "version": "1.0.0",
            "dependencies": {
                "networkx": nx.__version__,
                "pandas": pd.__version__,
                "sklearn": sklearn.__version__,
            }
        }
    except Exception as e:
        return {
            "healthy": False,
            "error": str(e)
        }

if __name__ == "__main__":
    result = health_check()
    print(json.dumps(result))
