import React, { useState, useEffect } from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Label } from '../components/ui/Label';
import { Alert, AlertDescription } from '../components/ui/Alert';
import { Badge } from '../components/ui/Badge';
import { Loader2, Shield, Users, Award, AlertTriangle, CheckCircle, XCircle } from 'lucide-react';
import { apiService } from '../services/api';

interface Vouch {
  voucher: string;
  vouchee: string;
  stakeAmount: string;
  timestamp: number;
  isActive: boolean;
  slashed: boolean;
}

interface VouchingStats {
  totalVouches: number;
  activeVouches: number;
  slashedVouches: number;
  vouchingPower: number;
  voucherTrustScore: number;
}

export function CommunityVouching() {
  const [activeTab, setActiveTab] = useState<'create' | 'view' | 'history'>('create');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Create vouch state
  const [voucherAddress, setVoucherAddress] = useState('');
  const [voucheeAddress, setVoucheeAddress] = useState('');
  const [stakeAmount, setStakeAmount] = useState('100');

  // View vouches state
  const [viewAddress, setViewAddress] = useState('');
  const [vouches, setVouches] = useState<Vouch[]>([]);
  const [stats, setStats] = useState<VouchingStats | null>(null);

  // History state
  const [historyAddress, setHistoryAddress] = useState('');
  const [history, setHistory] = useState<Vouch[]>([]);

  const handleCreateVouch = async () => {
    if (!voucherAddress || !voucheeAddress || !stakeAmount) {
      setError('Please fill in all fields');
      return;
    }

    setLoading(true);
    setError(null);
    setSuccess(null);

    try {
      const response = await fetch(`${apiService.baseURL}/api/v1/vouching/create`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          voucherAddress,
          voucheeAddress,
          stakeAmount,
        }),
      });

      const data = await response.json();

      if (data.success) {
        setSuccess(`Successfully vouched for ${voucheeAddress} with ${stakeAmount} TRAC!`);
        setVoucheeAddress('');
        setStakeAmount('100');
      } else {
        setError(data.error || 'Failed to create vouch');
      }
    } catch (err) {
      setError('Failed to connect to API');
    } finally {
      setLoading(false);
    }
  };

  const handleViewVouches = async () => {
    if (!viewAddress) {
      setError('Please enter an address');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const [vouchesRes, statsRes] = await Promise.all([
        fetch(`${apiService.baseURL}/api/v1/vouching/${viewAddress}`),
        fetch(`${apiService.baseURL}/api/v1/vouching/${viewAddress}/stats`),
      ]);

      const vouchesData = await vouchesRes.json();
      const statsData = await statsRes.json();

      if (vouchesData.success) {
        setVouches(vouchesData.data.vouches);
        setStats(statsData.data);
      } else {
        setError('Failed to load vouches');
      }
    } catch (err) {
      setError('Failed to connect to API');
    } finally {
      setLoading(false);
    }
  };

  const handleViewHistory = async () => {
    if (!historyAddress) {
      setError('Please enter an address');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`${apiService.baseURL}/api/v1/vouching/${historyAddress}/history`);
      const data = await response.json();

      if (data.success) {
        setHistory(data.data.history);
      } else {
        setError('Failed to load history');
      }
    } catch (err) {
      setError('Failed to connect to API');
    } finally {
      setLoading(false);
    }
  };

  const handleRevokeVouch = async (voucheeAddr: string) => {
    setLoading(true);
    setError(null);
    setSuccess(null);

    try {
      const response = await fetch(`${apiService.baseURL}/api/v1/vouching/revoke`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          voucherAddress: historyAddress,
          voucheeAddress: voucheeAddr,
        }),
      });

      const data = await response.json();

      if (data.success) {
        setSuccess('Vouch revoked successfully!');
        handleViewHistory(); // Refresh history
      } else {
        setError(data.error || 'Failed to revoke vouch');
      }
    } catch (err) {
      setError('Failed to connect to API');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Page Header */}
      <div className="flex flex-col space-y-3">
        <h1 className="text-4xl font-bold bg-gradient-to-r from-green-400 via-blue-500 to-purple-500 bg-clip-text text-transparent">
          Community Vouching
        </h1>
        <p className="text-gray-400">
          Stake tokens to vouch for new accounts - lose your stake if they're fraudulent
        </p>
      </div>

      {/* Tab Navigation */}
      <div className="flex space-x-2 glass-card p-2 rounded-xl border-2 border-green-500/20">
        <Button
          variant={activeTab === 'create' ? 'default' : 'ghost'}
          className={activeTab === 'create' ? 'bg-gradient-to-r from-green-500 to-blue-500 text-white' : 'text-gray-400'}
          onClick={() => setActiveTab('create')}
        >
          <Shield className="w-4 h-4 mr-2" />
          Create Vouch
        </Button>
        <Button
          variant={activeTab === 'view' ? 'default' : 'ghost'}
          className={activeTab === 'view' ? 'bg-gradient-to-r from-blue-500 to-purple-500 text-white' : 'text-gray-400'}
          onClick={() => setActiveTab('view')}
        >
          <Users className="w-4 h-4 mr-2" />
          View Vouches
        </Button>
        <Button
          variant={activeTab === 'history' ? 'default' : 'ghost'}
          className={activeTab === 'history' ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white' : 'text-gray-400'}
          onClick={() => setActiveTab('history')}
        >
          <Award className="w-4 h-4 mr-2" />
          My History
        </Button>
      </div>

      {/* Error/Success Messages */}
      {error && (
        <Alert className="glass-card border-red-500/30 bg-red-500/10">
          <AlertTriangle className="w-4 h-4 text-red-400" />
          <AlertDescription className="text-red-300">{error}</AlertDescription>
        </Alert>
      )}

      {success && (
        <Alert className="glass-card border-green-500/30 bg-green-500/10">
          <CheckCircle className="w-4 h-4 text-green-400" />
          <AlertDescription className="text-green-300">{success}</AlertDescription>
        </Alert>
      )}

      {/* Create Vouch Tab */}
      {activeTab === 'create' && (
        <Card className="glass-card border-2 border-green-500/20 hover-lift">
          <CardHeader>
            <CardTitle className="flex items-center text-2xl">
              <Shield className="w-6 h-6 mr-3 text-green-400" />
              <span className="bg-gradient-to-r from-green-400 to-blue-500 bg-clip-text text-transparent">
                Create Vouch
              </span>
            </CardTitle>
            <CardDescription className="text-gray-400">
              Stake TRAC tokens to vouch for a new account. You'll lose your stake if they're flagged as a Sybil.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="voucher" className="text-gray-300">Your Address (Voucher)</Label>
              <Input
                id="voucher"
                placeholder="0x..."
                value={voucherAddress}
                onChange={(e) => setVoucherAddress(e.target.value)}
                className="glass-input"
              />
              <p className="text-xs text-gray-500">Must have at least Bronze tier (1,000 TRAC staked)</p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="vouchee" className="text-gray-300">Account to Vouch For (Vouchee)</Label>
              <Input
                id="vouchee"
                placeholder="0x..."
                value={voucheeAddress}
                onChange={(e) => setVoucheeAddress(e.target.value)}
                className="glass-input"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="stake" className="text-gray-300">Stake Amount (TRAC)</Label>
              <Input
                id="stake"
                type="number"
                placeholder="100"
                value={stakeAmount}
                onChange={(e) => setStakeAmount(e.target.value)}
                className="glass-input"
              />
              <p className="text-xs text-gray-500">Minimum: 100 TRAC</p>
            </div>

            <Button
              onClick={handleCreateVouch}
              disabled={loading}
              className="w-full bg-gradient-to-r from-green-500 to-blue-500 hover:from-green-600 hover:to-blue-600"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Creating Vouch...
                </>
              ) : (
                <>
                  <Shield className="w-4 h-4 mr-2" />
                  Create Vouch
                </>
              )}
            </Button>

            <Alert className="glass-card border-yellow-500/30 bg-yellow-500/10">
              <AlertTriangle className="w-4 h-4 text-yellow-400" />
              <AlertDescription className="text-yellow-300 text-sm">
                <strong>Warning:</strong> If the vouchee is later flagged as a Sybil (score {'>'} 70), your staked TRAC will be slashed!
              </AlertDescription>
            </Alert>
          </CardContent>
        </Card>
      )}

      {/* View Vouches Tab */}
      {activeTab === 'view' && (
        <div className="space-y-6">
          <Card className="glass-card border-2 border-blue-500/20">
            <CardHeader>
              <CardTitle className="flex items-center text-2xl">
                <Users className="w-6 h-6 mr-3 text-blue-400" />
                View Vouches
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex gap-3">
                <Input
                  placeholder="Enter address to view vouches..."
                  value={viewAddress}
                  onChange={(e) => setViewAddress(e.target.value)}
                  className="glass-input flex-1"
                />
                <Button
                  onClick={handleViewVouches}
                  disabled={loading}
                  className="bg-gradient-to-r from-blue-500 to-purple-500"
                >
                  {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'View'}
                </Button>
              </div>
            </CardContent>
          </Card>

          {stats && (
            <Card className="glass-card border-2 border-purple-500/20">
              <CardHeader>
                <CardTitle>Vouching Statistics</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="glass-card p-4 rounded-lg border border-green-500/20">
                    <p className="text-sm text-gray-400">Total Vouches</p>
                    <p className="text-2xl font-bold text-green-400">{stats.totalVouches}</p>
                  </div>
                  <div className="glass-card p-4 rounded-lg border border-blue-500/20">
                    <p className="text-sm text-gray-400">Active Vouches</p>
                    <p className="text-2xl font-bold text-blue-400">{stats.activeVouches}</p>
                  </div>
                  <div className="glass-card p-4 rounded-lg border border-red-500/20">
                    <p className="text-sm text-gray-400">Slashed</p>
                    <p className="text-2xl font-bold text-red-400">{stats.slashedVouches}</p>
                  </div>
                  <div className="glass-card p-4 rounded-lg border border-purple-500/20">
                    <p className="text-sm text-gray-400">Vouching Power</p>
                    <p className="text-2xl font-bold text-purple-400">{stats.vouchingPower}</p>
                  </div>
                </div>
                <div className="mt-4 glass-card p-4 rounded-lg border border-yellow-500/20">
                  <p className="text-sm text-gray-400">Voucher Trust Score</p>
                  <p className="text-3xl font-bold text-yellow-400">{stats.voucherTrustScore}/100</p>
                </div>
              </CardContent>
            </Card>
          )}

          {vouches.length > 0 && (
            <Card className="glass-card border-2 border-green-500/20">
              <CardHeader>
                <CardTitle>Vouches for {viewAddress.slice(0, 6)}...{viewAddress.slice(-4)}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {vouches.map((vouch, idx) => (
                    <div key={idx} className="glass-card p-4 rounded-lg border border-gray-700">
                      <div className="flex items-center justify-between">
                        <div className="space-y-1">
                          <p className="text-sm text-gray-400">Voucher</p>
                          <p className="font-mono text-sm">{vouch.voucher}</p>
                          <p className="text-xs text-gray-500">
                            {new Date(vouch.timestamp).toLocaleString()}
                          </p>
                        </div>
                        <div className="text-right space-y-2">
                          <Badge className={vouch.isActive ? 'bg-green-500/20 text-green-400' : 'bg-gray-500/20 text-gray-400'}>
                            {vouch.isActive ? 'Active' : 'Inactive'}
                          </Badge>
                          {vouch.slashed && (
                            <Badge className="bg-red-500/20 text-red-400">
                              <XCircle className="w-3 h-3 mr-1" />
                              Slashed
                            </Badge>
                          )}
                          <p className="text-lg font-bold text-purple-400">{vouch.stakeAmount} TRAC</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      )}

      {/* History Tab */}
      {activeTab === 'history' && (
        <div className="space-y-6">
          <Card className="glass-card border-2 border-purple-500/20">
            <CardHeader>
              <CardTitle className="flex items-center text-2xl">
                <Award className="w-6 h-6 mr-3 text-purple-400" />
                My Vouching History
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex gap-3">
                <Input
                  placeholder="Enter your address..."
                  value={historyAddress}
                  onChange={(e) => setHistoryAddress(e.target.value)}
                  className="glass-input flex-1"
                />
                <Button
                  onClick={handleViewHistory}
                  disabled={loading}
                  className="bg-gradient-to-r from-purple-500 to-pink-500"
                >
                  {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'View History'}
                </Button>
              </div>
            </CardContent>
          </Card>

          {history.length > 0 && (
            <Card className="glass-card border-2 border-pink-500/20">
              <CardHeader>
                <CardTitle>Vouches You've Made</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {history.map((vouch, idx) => (
                    <div key={idx} className="glass-card p-4 rounded-lg border border-gray-700">
                      <div className="flex items-center justify-between">
                        <div className="space-y-1">
                          <p className="text-sm text-gray-400">Vouchee</p>
                          <p className="font-mono text-sm">{vouch.vouchee}</p>
                          <p className="text-xs text-gray-500">
                            {new Date(vouch.timestamp).toLocaleString()}
                          </p>
                        </div>
                        <div className="text-right space-y-2">
                          <div className="flex gap-2">
                            {vouch.isActive && !vouch.slashed && (
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleRevokeVouch(vouch.vouchee)}
                                className="border-red-500/30 text-red-400 hover:bg-red-500/20"
                              >
                                Revoke
                              </Button>
                            )}
                            <Badge className={vouch.isActive ? 'bg-green-500/20 text-green-400' : 'bg-gray-500/20 text-gray-400'}>
                              {vouch.isActive ? 'Active' : 'Inactive'}
                            </Badge>
                          </div>
                          {vouch.slashed && (
                            <Badge className="bg-red-500/20 text-red-400">
                              <XCircle className="w-3 h-3 mr-1" />
                              Slashed
                            </Badge>
                          )}
                          <p className="text-lg font-bold text-purple-400">{vouch.stakeAmount} TRAC</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      )}
    </div>
  );
}

export default CommunityVouching;
