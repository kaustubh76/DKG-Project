import { Router } from 'express';
import mcpController from '../controllers/mcp-integration.controller';

const router = Router();

/**
 * MCP Integration Routes
 *
 * These routes integrate the custom Reputation Intelligence MCP Agent plugin
 * with the backend API, enabling AI-powered features like sybil detection,
 * reputation scoring, ZK proofs, and governance recommendations.
 */

// Health check
router.get('/health', (req, res) => mcpController.health(req, res));

// Sybil detection
router.post('/detect-sybil', (req, res) => mcpController.detectSybil(req, res));

// Reputation scoring
router.post('/calculate-reputation', (req, res) => mcpController.calculateReputation(req, res));

// ZK proof generation
router.post('/generate-zk-proof', (req, res) => mcpController.generateZKProof(req, res));

// Governance recommendations
router.post('/governance-recommendation', (req, res) => mcpController.getGovernanceRecommendation(req, res));

// Network graph analysis
router.post('/analyze-network-graph', (req, res) => mcpController.analyzeNetworkGraph(req, res));

// Reputation claim verification
router.post('/verify-reputation-claim', (req, res) => mcpController.verifyReputationClaim(req, res));

export default router;
