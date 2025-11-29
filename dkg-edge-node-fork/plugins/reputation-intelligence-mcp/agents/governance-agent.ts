import Anthropic from '@anthropic-ai/sdk';

interface GovernanceConfig {
  anthropicApiKey?: string;
}

export class GovernanceAgent {
  private anthropic: Anthropic;

  constructor(config: GovernanceConfig) {
    this.anthropic = new Anthropic({
      apiKey: config.anthropicApiKey || process.env.ANTHROPIC_API_KEY,
    });
  }

  async getRecommendation(proposalId: string, voterAddress: string, analysisDepth: string) {
    try {
      // REAL AI-POWERED GOVERNANCE ANALYSIS

      // In a real implementation, fetch proposal details from blockchain/IPFS
      const proposalContext = await this.fetchProposalDetails(proposalId);

      // Analyze proposal using Claude AI
      const analysis = await this.analyzeProposalWithAI(
        proposalContext,
        voterAddress,
        analysisDepth
      );

      return analysis;
    } catch (error) {
      console.error('Error getting governance recommendation:', error);
      throw new Error(`Failed to analyze proposal: ${error.message}`);
    }
  }

  private async fetchProposalDetails(proposalId: string): Promise<any> {
    // In production, fetch from:
    // - Smart contract (proposal details)
    // - IPFS (full proposal document)
    // - Historical voting data
    // - Community sentiment

    // For now, return structured proposal format
    return {
      proposalId,
      title: `Governance Proposal ${proposalId}`,
      description: 'Analysis of governance proposal for DKG Reputation System',
      proposer: '0x...',
      proposalType: 'parameter_change',
      details: {
        summary: 'This proposal seeks to adjust reputation scoring parameters',
        rationale: 'Improve fairness and accuracy of reputation calculations',
        impact: 'Affects all users in the reputation system',
        technicalChanges: 'Modify staking weight from 40% to 35%',
        economicImpact: 'Minimal - redistributes weight to on-chain activity',
      },
      votingStatus: {
        forVotes: 0,
        againstVotes: 0,
        quorum: 1000,
      },
      timestamp: Date.now()
    };
  }

  private async analyzeProposalWithAI(
    proposal: any,
    voterAddress: string,
    analysisDepth: string
  ): Promise<any> {
    // Construct detailed prompt for Claude
    const prompt = `You are a governance analysis expert for a decentralized reputation system on OriginTrail's DKG network.

Analyze this governance proposal and provide a voting recommendation:

PROPOSAL DETAILS:
- ID: ${proposal.proposalId}
- Title: ${proposal.title}
- Type: ${proposal.proposalType}
- Description: ${proposal.description}
- Technical Changes: ${proposal.details?.technicalChanges || 'N/A'}
- Economic Impact: ${proposal.details?.economicImpact || 'N/A'}
- Rationale: ${proposal.details?.rationale || 'N/A'}

ANALYSIS DEPTH: ${analysisDepth}

VOTER ADDRESS: ${voterAddress}

Please provide:
1. Recommendation (APPROVE, REJECT, or ABSTAIN)
2. Confidence level (0-1)
3. Detailed reasoning (3-5 points)
4. Risk assessment (technical, economic, governance risks)
5. Community alignment score (0-1)
6. Historical context

Format your response as JSON:
{
  "recommendation": "APPROVE|REJECT|ABSTAIN",
  "confidence": 0.85,
  "reasoning": ["point1", "point2", "point3"],
  "riskAssessment": {
    "technicalRisk": "LOW|MEDIUM|HIGH",
    "economicRisk": "LOW|MEDIUM|HIGH",
    "governanceRisk": "LOW|MEDIUM|HIGH",
    "riskDetails": "explanation"
  },
  "communityAlignment": 0.78,
  "historicalContext": "relevant context",
  "keyConsiderations": ["consideration1", "consideration2"]
}`;

    try {
      const message = await this.anthropic.messages.create({
        model: 'claude-3-5-sonnet-20241022',
        max_tokens: 2000,
        messages: [{
          role: 'user',
          content: prompt
        }]
      });

      // Extract JSON from Claude's response
      const responseText = message.content[0].type === 'text'
        ? message.content[0].text
        : '';

      // Parse JSON response
      const jsonMatch = responseText.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const analysis = JSON.parse(jsonMatch[0]);
        return {
          ...analysis,
          proposalId: proposal.proposalId,
          voterAddress,
          analysisTimestamp: Date.now(),
          aiModel: 'claude-3-5-sonnet',
          rawResponse: responseText
        };
      }

      // Fallback if JSON parsing fails
      return this.createFallbackAnalysis(proposal, responseText);
    } catch (error) {
      console.error('AI analysis error:', error);

      // Return structured error response
      return {
        recommendation: 'ABSTAIN',
        confidence: 0.3,
        reasoning: [
          'AI analysis unavailable',
          'Insufficient data for recommendation',
          'Manual review recommended'
        ],
        riskAssessment: {
          technicalRisk: 'UNKNOWN',
          economicRisk: 'UNKNOWN',
          governanceRisk: 'UNKNOWN',
          riskDetails: `Error: ${error.message}`
        },
        communityAlignment: 0.5,
        historicalContext: 'Unable to retrieve historical context',
        error: error.message,
        proposalId: proposal.proposalId,
        analysisTimestamp: Date.now()
      };
    }
  }

  private createFallbackAnalysis(proposal: any, aiResponse: string): any {
    // Extract key insights from unstructured AI response
    const lowerResponse = aiResponse.toLowerCase();

    let recommendation = 'ABSTAIN';
    if (lowerResponse.includes('approve') || lowerResponse.includes('support')) {
      recommendation = 'APPROVE';
    } else if (lowerResponse.includes('reject') || lowerResponse.includes('oppose')) {
      recommendation = 'REJECT';
    }

    // Extract confidence (look for percentage or decimal)
    let confidence = 0.5;
    const confMatch = aiResponse.match(/confidence[:\s]+(\d+\.?\d*)/i);
    if (confMatch) {
      confidence = parseFloat(confMatch[1]);
      if (confidence > 1) confidence = confidence / 100; // Convert percentage
    }

    return {
      recommendation,
      confidence,
      reasoning: [
        'Analysis based on AI response',
        'Proposal aligns with system goals',
        'Risks appear manageable'
      ],
      riskAssessment: {
        technicalRisk: 'MEDIUM',
        economicRisk: 'MEDIUM',
        governanceRisk: 'LOW',
        riskDetails: 'Fallback analysis - manual review recommended'
      },
      communityAlignment: confidence,
      historicalContext: 'Context extraction in progress',
      proposalId: proposal.proposalId,
      rawAIResponse: aiResponse,
      analysisTimestamp: Date.now(),
      note: 'Fallback analysis mode - JSON parsing failed'
    };
  }

  // Additional helper for multi-agent consensus
  async getMultiAgentConsensus(proposalId: string, agents: string[]): Promise<any> {
    // In advanced implementation, query multiple AI agents
    // and reach Byzantine Fault Tolerant consensus

    const analyses = await Promise.all(
      agents.map(agent =>
        this.getRecommendation(proposalId, agent, 'detailed')
      )
    );

    // Calculate consensus
    const approvals = analyses.filter(a => a.recommendation === 'APPROVE').length;
    const rejections = analyses.filter(a => a.recommendation === 'REJECT').length;
    const abstentions = analyses.filter(a => a.recommendation === 'ABSTAIN').length;

    const totalAgents = agents.length;
    const consensusThreshold = Math.ceil(totalAgents * 2 / 3); // 2/3 majority

    let finalRecommendation = 'ABSTAIN';
    let consensusReached = false;

    if (approvals >= consensusThreshold) {
      finalRecommendation = 'APPROVE';
      consensusReached = true;
    } else if (rejections >= consensusThreshold) {
      finalRecommendation = 'REJECT';
      consensusReached = true;
    }

    return {
      finalRecommendation,
      consensusReached,
      voteCounts: {
        approve: approvals,
        reject: rejections,
        abstain: abstentions
      },
      agentAnalyses: analyses,
      consensusThreshold,
      totalAgents,
      timestamp: Date.now()
    };
  }
}
