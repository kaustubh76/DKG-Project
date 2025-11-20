import neo4j, { Driver, Session } from 'neo4j-driver';
import { logger } from '../utils/logger';

export class GraphDBService {
  private driver: Driver;

  constructor() {
    this.initializeDriver();
  }

  private initializeDriver() {
    try {
      const uri = process.env.NEO4J_URL || 'bolt://localhost:7687';
      const user = process.env.NEO4J_USER || 'neo4j';
      const password = process.env.NEO4J_PASSWORD || 'password';

      this.driver = neo4j.driver(uri, neo4j.auth.basic(user, password));

      logger.info('Neo4j driver initialized successfully');
    } catch (error) {
      logger.error('Failed to initialize Neo4j driver:', error);
      throw error;
    }
  }

  async executeQuery(query: string, params: any = {}): Promise<any[]> {
    const session: Session = this.driver.session();

    try {
      const result = await session.run(query, params);
      return result.records.map(record => record.toObject());
    } catch (error) {
      logger.error('Error executing Neo4j query:', error);
      throw error;
    } finally {
      await session.close();
    }
  }

  // Alias for executeQuery to match ingestion service expectations
  async runQuery(query: string, params: any = {}): Promise<any[]> {
    return this.executeQuery(query, params);
  }

  async getUserGraph(did: string): Promise<any> {
    const query = `
      MATCH (u:User {id: $did})
      OPTIONAL MATCH (u)-[r:FOLLOWS]->(other:User)
      RETURN u, collect({node: other, relationship: r}) as connections
    `;

    const result = await this.executeQuery(query, { did });
    return result[0] || null;
  }

  async addUser(did: string, attributes: any): Promise<void> {
    const query = `
      MERGE (u:User {id: $did})
      SET u += $attributes
      RETURN u
    `;

    await this.executeQuery(query, { did, attributes });
    logger.info(`Added/updated user: ${did}`);
  }

  async addRelationship(
    fromDid: string,
    toDid: string,
    type: string,
    properties: any = {}
  ): Promise<void> {
    const query = `
      MATCH (from:User {id: $fromDid})
      MATCH (to:User {id: $toDid})
      MERGE (from)-[r:${type}]->(to)
      SET r += $properties
      RETURN r
    `;

    await this.executeQuery(query, { fromDid, toDid, properties });
    logger.info(`Added relationship: ${fromDid} -[${type}]-> ${toDid}`);
  }

  async close(): Promise<void> {
    await this.driver.close();
    logger.info('Neo4j driver closed');
  }
}

// Export singleton instance
export const graphDBService = new GraphDBService();
