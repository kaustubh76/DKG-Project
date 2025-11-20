import { useEffect, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Tooltip } from '@/components/ui/Tooltip'
import { slashingApi } from '@/services/api'
import { Gavel, ThumbsUp, ThumbsDown, CheckCircle, Clock, HelpCircle, AlertTriangle, Scale, Vote, TrendingUp } from 'lucide-react'

export function Slashing() {
  const [proposals, setProposals] = useState<any[]>([])
  const [stats, setStats] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      const [proposalsRes, statsRes] = await Promise.all([
        slashingApi.listProposals(),
        slashingApi.getStats(),
      ])

      // Handle backend response format
      if (proposalsRes.data.success && proposalsRes.data.data) {
        setProposals(proposalsRes.data.data.proposals || proposalsRes.data.data || [])
      } else {
        setProposals(proposalsRes.data.proposals || proposalsRes.data || [])
      }

      if (statsRes.data.success && statsRes.data.data) {
        setStats(statsRes.data.data)
      } else {
        setStats(statsRes.data)
      }
    } catch (error: any) {
      console.error('Error loading slashing data:', error)
      alert(`Failed to load slashing data: ${error.response?.data?.error || error.message}`)
    } finally {
      setLoading(false)
    }
  }

  const handleVote = async (proposalId: string, support: boolean) => {
    try {
      await slashingApi.vote(proposalId, support, `Vote: ${support ? 'For' : 'Against'}`)
      alert('Vote recorded successfully')
      loadData()
    } catch (error) {
      console.error('Error voting:', error)
      alert('Failed to record vote')
    }
  }

  const handleExecute = async (proposalId: string) => {
    try {
      await slashingApi.execute(proposalId)
      alert('Proposal executed successfully')
      loadData()
    } catch (error) {
      console.error('Error executing proposal:', error)
      alert('Failed to execute proposal')
    }
  }

  const getStatusBadge = (status: string) => {
    const badges: Record<string, any> = {
      active: <Badge className="bg-gradient-to-r from-blue-500 to-blue-600 shadow-sm">Active</Badge>,
      passed: <Badge variant="success" className="bg-gradient-to-r from-green-500 to-emerald-600 shadow-sm">Passed</Badge>,
      failed: <Badge variant="destructive" className="bg-gradient-to-r from-red-500 to-red-600 shadow-sm">Failed</Badge>,
      executed: <Badge className="bg-gradient-to-r from-purple-500 to-purple-600 shadow-sm">Executed</Badge>,
    }
    return badges[status] || <Badge>{status}</Badge>
  }

  const getVotePercentage = (votesFor: number, votesAgainst: number) => {
    const total = votesFor + votesAgainst
    if (total === 0) return { for: 0, against: 0 }
    return {
      for: Math.round((votesFor / total) * 100),
      against: Math.round((votesAgainst / total) * 100)
    }
  }

  if (loading) {
    return (
      <div className="space-y-6 animate-fadeIn">
        {/* Skeleton Header */}
        <div className="space-y-2">
          <div className="h-10 w-72 skeleton rounded"></div>
          <div className="h-5 w-96 skeleton rounded"></div>
        </div>

        {/* Skeleton Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <Card key={i} className="animate-scaleIn">
              <CardContent className="pt-6">
                <div className="space-y-3">
                  <div className="h-4 w-24 skeleton rounded"></div>
                  <div className="h-8 w-32 skeleton rounded"></div>
                  <div className="h-3 w-20 skeleton rounded"></div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Skeleton Proposals */}
        <Card className="animate-scaleIn">
          <CardContent className="pt-6">
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-64 skeleton rounded"></div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header */}
      <div className="animate-slideInLeft">
        <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
          Slashing & Governance
        </h1>
        <p className="text-gray-600 mt-1">
          Vote on slashing proposals and track governance activity
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="hover-lift animate-scaleIn transition-all duration-300 hover:shadow-xl">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <div className="flex items-center space-x-2">
              <CardTitle className="text-sm font-medium text-gray-500">
                Total Proposals
              </CardTitle>
              <Tooltip content="Total number of slashing proposals created in the system">
                <HelpCircle className="w-3.5 h-3.5 text-gray-400 hover:text-gray-600 cursor-help" />
              </Tooltip>
            </div>
            <div className="p-2 bg-gradient-to-br from-blue-400 to-blue-600 rounded-lg">
              <Gavel className="h-4 w-4 text-white" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-blue-800 bg-clip-text text-transparent">
              {stats?.totalProposals || 0}
            </div>
            <p className="text-xs text-muted-foreground mt-1">All time</p>
          </CardContent>
        </Card>

        <Card className="hover-lift animate-scaleIn transition-all duration-300 hover:shadow-xl" style={{ animationDelay: '0.1s' }}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <div className="flex items-center space-x-2">
              <CardTitle className="text-sm font-medium text-gray-500">
                Active Proposals
              </CardTitle>
              <Tooltip content="Proposals currently open for voting by the community">
                <HelpCircle className="w-3.5 h-3.5 text-gray-400 hover:text-gray-600 cursor-help" />
              </Tooltip>
            </div>
            <div className="p-2 bg-gradient-to-br from-green-400 to-emerald-600 rounded-lg">
              <Vote className="h-4 w-4 text-white" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent">
              {stats?.activeProposals || 0}
            </div>
            <p className="text-xs text-muted-foreground mt-1">Awaiting votes</p>
          </CardContent>
        </Card>

        <Card className="hover-lift animate-scaleIn transition-all duration-300 hover:shadow-xl" style={{ animationDelay: '0.2s' }}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <div className="flex items-center space-x-2">
              <CardTitle className="text-sm font-medium text-gray-500">
                Executed
              </CardTitle>
              <Tooltip content="Number of proposals that have been successfully executed">
                <HelpCircle className="w-3.5 h-3.5 text-gray-400 hover:text-gray-600 cursor-help" />
              </Tooltip>
            </div>
            <div className="p-2 bg-gradient-to-br from-purple-400 to-purple-600 rounded-lg">
              <CheckCircle className="h-4 w-4 text-white" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-purple-800 bg-clip-text text-transparent">
              {stats?.executedProposals || 0}
            </div>
            <p className="text-xs text-muted-foreground mt-1">Completed</p>
          </CardContent>
        </Card>

        <Card className="hover-lift animate-scaleIn transition-all duration-300 hover:shadow-xl" style={{ animationDelay: '0.3s' }}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <div className="flex items-center space-x-2">
              <CardTitle className="text-sm font-medium text-gray-500">
                Total Slashed
              </CardTitle>
              <Tooltip content="Total amount of TRAC tokens slashed through governance">
                <HelpCircle className="w-3.5 h-3.5 text-gray-400 hover:text-gray-600 cursor-help" />
              </Tooltip>
            </div>
            <div className="p-2 bg-gradient-to-br from-red-400 to-red-600 rounded-lg">
              <AlertTriangle className="h-4 w-4 text-white" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold bg-gradient-to-r from-red-600 to-red-800 bg-clip-text text-transparent">
              {(parseFloat(stats?.totalSlashed || '0') / 1e18).toFixed(2)} TRAC
            </div>
            <p className="text-xs text-muted-foreground mt-1">Penalties applied</p>
          </CardContent>
        </Card>
      </div>

      {/* Proposals List */}
      <Card className="hover-lift animate-scaleIn bg-gradient-to-br from-white via-blue-50/20 to-purple-50/20">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center space-x-2">
                <Scale className="w-5 h-5 text-blue-600" />
                <span>Slashing Proposals</span>
              </CardTitle>
              <CardDescription className="mt-1">
                Community-driven governance for reputation slashing
              </CardDescription>
            </div>
            <Tooltip content="Slashing proposals allow the community to vote on penalizing bad actors by reducing their staked tokens">
              <HelpCircle className="w-5 h-5 text-gray-400 hover:text-gray-600 cursor-help" />
            </Tooltip>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {proposals.length > 0 ? (
              proposals.map((proposal, index) => (
                <div
                  key={proposal.id}
                  className="bg-gradient-to-br from-white via-gray-50/50 to-blue-50/30 border border-gray-200 rounded-xl p-6 space-y-4 hover:shadow-xl transition-all duration-300 hover:scale-[1.02] cursor-pointer group animate-scaleIn"
                  style={{ animationDelay: `${index * 0.1}s` }}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3">
                        <div className="p-2 bg-gradient-to-br from-blue-400 to-purple-600 rounded-lg group-hover:scale-110 transition-transform duration-300">
                          <Gavel className="w-5 h-5 text-white" />
                        </div>
                        <h3 className="text-lg font-semibold text-gray-900 group-hover:text-blue-600 transition-colors">
                          Proposal #{proposal.id}
                        </h3>
                        {getStatusBadge(proposal.status)}
                      </div>
                      <div className="flex items-center space-x-2 mt-2">
                        <Tooltip content="Ethereum address of the account being proposed for slashing">
                          <div className="flex items-center space-x-1 cursor-help">
                            <p className="text-sm text-gray-500 font-mono">
                              Target: {proposal.targetAddress?.slice(0, 10)}...
                              {proposal.targetAddress?.slice(-8)}
                            </p>
                            <HelpCircle className="w-3 h-3 text-gray-400" />
                          </div>
                        </Tooltip>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="flex items-center space-x-1 text-sm text-gray-500">
                        <span>Slash Amount</span>
                        <Tooltip content="Amount of TRAC tokens to be slashed if proposal passes">
                          <HelpCircle className="w-3 h-3 text-gray-400 hover:text-gray-600 cursor-help" />
                        </Tooltip>
                      </div>
                      <div className="text-xl font-bold bg-gradient-to-r from-red-600 to-red-800 bg-clip-text text-transparent">
                        {(parseFloat(proposal.slashAmount || '0') / 1e18).toFixed(2)}{' '}
                        TRAC
                      </div>
                    </div>
                  </div>

                  <div className="bg-gradient-to-br from-gray-50 to-blue-50/50 rounded-lg p-4 border border-gray-100">
                    <div className="text-sm font-medium text-gray-700 mb-2 flex items-center space-x-1">
                      <span>Reason:</span>
                      <Tooltip content="Justification for why this slashing proposal was created">
                        <HelpCircle className="w-3 h-3 text-gray-400 hover:text-gray-600 cursor-help" />
                      </Tooltip>
                    </div>
                    <p className="text-sm text-gray-600">{proposal.reason}</p>
                  </div>

                  {/* Voting Progress Bar */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs text-gray-600">
                      <span className="font-medium">Voting Progress</span>
                      <Tooltip content="Visual representation of votes for and against this proposal">
                        <HelpCircle className="w-3 h-3 text-gray-400 hover:text-gray-600 cursor-help" />
                      </Tooltip>
                    </div>
                    <div className="w-full h-4 bg-gray-200 rounded-full overflow-hidden flex">
                      <div
                        className="bg-gradient-to-r from-green-500 to-emerald-600 transition-all duration-1000 flex items-center justify-center"
                        style={{ width: `${getVotePercentage(proposal.votesFor || 0, proposal.votesAgainst || 0).for}%` }}
                      >
                        {getVotePercentage(proposal.votesFor || 0, proposal.votesAgainst || 0).for > 15 && (
                          <span className="text-xs font-bold text-white">
                            {getVotePercentage(proposal.votesFor || 0, proposal.votesAgainst || 0).for}%
                          </span>
                        )}
                      </div>
                      <div
                        className="bg-gradient-to-r from-red-500 to-red-600 transition-all duration-1000 flex items-center justify-center"
                        style={{ width: `${getVotePercentage(proposal.votesFor || 0, proposal.votesAgainst || 0).against}%` }}
                      >
                        {getVotePercentage(proposal.votesFor || 0, proposal.votesAgainst || 0).against > 15 && (
                          <span className="text-xs font-bold text-white">
                            {getVotePercentage(proposal.votesFor || 0, proposal.votesAgainst || 0).against}%
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Voting Results */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl p-4 border border-green-100 hover:shadow-md transition-all duration-300">
                      <div className="flex items-center space-x-2">
                        <ThumbsUp className="w-4 h-4 text-green-600" />
                        <span className="text-sm font-medium text-green-900">
                          For
                        </span>
                        <Tooltip content="Number of votes in favor of this slashing proposal">
                          <HelpCircle className="w-3 h-3 text-green-400 hover:text-green-600 cursor-help" />
                        </Tooltip>
                      </div>
                      <div className="text-2xl font-bold bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent mt-2">
                        {proposal.votesFor || 0}
                      </div>
                      <div className="text-xs font-semibold text-green-600 mt-1">
                        {getVotePercentage(proposal.votesFor || 0, proposal.votesAgainst || 0).for}% of votes
                      </div>
                    </div>

                    <div className="bg-gradient-to-br from-red-50 to-rose-50 rounded-xl p-4 border border-red-100 hover:shadow-md transition-all duration-300">
                      <div className="flex items-center space-x-2">
                        <ThumbsDown className="w-4 h-4 text-red-600" />
                        <span className="text-sm font-medium text-red-900">
                          Against
                        </span>
                        <Tooltip content="Number of votes against this slashing proposal">
                          <HelpCircle className="w-3 h-3 text-red-400 hover:text-red-600 cursor-help" />
                        </Tooltip>
                      </div>
                      <div className="text-2xl font-bold bg-gradient-to-r from-red-600 to-rose-600 bg-clip-text text-transparent mt-2">
                        {proposal.votesAgainst || 0}
                      </div>
                      <div className="text-xs font-semibold text-red-600 mt-1">
                        {getVotePercentage(proposal.votesFor || 0, proposal.votesAgainst || 0).against}% of votes
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  {proposal.status === 'active' && (
                    <div className="flex space-x-3">
                      <Button
                        className="flex-1 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-105"
                        onClick={() => handleVote(proposal.id, true)}
                      >
                        <ThumbsUp className="w-4 h-4 mr-2" />
                        Vote For
                      </Button>
                      <Button
                        className="flex-1 bg-gradient-to-r from-red-500 to-rose-600 hover:from-red-600 hover:to-rose-700 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-105"
                        onClick={() => handleVote(proposal.id, false)}
                      >
                        <ThumbsDown className="w-4 h-4 mr-2" />
                        Vote Against
                      </Button>
                    </div>
                  )}

                  {proposal.status === 'passed' && (
                    <Button
                      className="w-full bg-gradient-to-r from-purple-500 to-purple-700 hover:from-purple-600 hover:to-purple-800 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-105"
                      onClick={() => handleExecute(proposal.id)}
                    >
                      <CheckCircle className="w-4 h-4 mr-2" />
                      Execute Proposal
                    </Button>
                  )}

                  <div className="flex items-center justify-between text-xs text-gray-500 pt-2 border-t border-gray-200">
                    <div className="flex items-center space-x-1">
                      <Clock className="w-3 h-3" />
                      <span>Created: {new Date(proposal.createdAt).toLocaleString()}</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <Tooltip content="Minimum percentage of votes required for the proposal to be valid">
                        <div className="flex items-center space-x-1 cursor-help">
                          <TrendingUp className="w-3 h-3" />
                          <span>Quorum: {proposal.quorum || 0}%</span>
                          <HelpCircle className="w-3 h-3 text-gray-400" />
                        </div>
                      </Tooltip>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-16 animate-fadeIn">
                <div className="w-20 h-20 bg-gradient-to-br from-blue-100 to-purple-100 rounded-full flex items-center justify-center mx-auto mb-6 animate-pulse">
                  <Gavel className="w-10 h-10 text-blue-500" />
                </div>
                <h3 className="text-xl font-semibold text-gray-700 mb-2">No slashing proposals yet</h3>
                <p className="text-gray-500 mb-6 max-w-md mx-auto">
                  The governance system is ready. Proposals will appear here when the community identifies malicious behavior.
                </p>
                <div className="flex items-center justify-center space-x-6 text-sm text-gray-400">
                  <div className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-blue-400 rounded-full"></div>
                    <span>Community Driven</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-purple-400 rounded-full"></div>
                    <span>Fair & Transparent</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                    <span>Decentralized</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
