import { ReactNode } from 'react'
import { Link, useLocation } from 'react-router-dom'
import {
  LayoutDashboard,
  Shield,
  AlertTriangle,
  Gavel,
  KeyRound,
  Coins,
  Wallet,
  Layers,
  Brain,
  Users,
} from 'lucide-react'
import { cn } from '@/utils/cn'
import { Button } from './ui/Button'
import { useWallet } from '@/hooks/useWallet'

interface LayoutProps {
  children: ReactNode
}

const navigation = [
  { name: 'Dashboard', href: '/', icon: LayoutDashboard },
  { name: 'AI Analysis', href: '/ai-analysis', icon: Brain },
  { name: 'Community Vouching', href: '/community-vouching', icon: Users },
  { name: 'Comprehensive Analysis', href: '/comprehensive', icon: Layers },
  { name: 'Basic Reputation', href: '/reputation', icon: Shield },
  { name: 'Sybil Detection', href: '/sybil-detection', icon: AlertTriangle },
  { name: 'Staking', href: '/staking', icon: Coins },
  { name: 'Slashing', href: '/slashing', icon: Gavel },
  { name: 'ZK Proofs', href: '/zk-proofs', icon: KeyRound },
]

export function Layout({ children }: LayoutProps) {
  const location = useLocation()
  const { address, connectWallet, disconnectWallet, isConnecting } = useWallet()

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="glass-card border-b-2 border-purple-500/20 sticky top-0 z-50 glow-effect">
        <div className="px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3 group">
              <div className="w-12 h-12 bg-gradient-to-br from-purple-500 via-pink-500 to-blue-500 rounded-xl flex items-center justify-center shadow-lg transition-transform duration-300 group-hover:scale-110 group-hover:rotate-6 glow-effect">
                <Shield className="w-7 h-7 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold bg-gradient-to-r from-purple-400 via-pink-400 to-blue-400 bg-clip-text text-transparent">
                  DKG Reputation System
                </h1>
                <p className="text-xs text-gray-400 font-medium">
                  Advanced Security & Governance Platform
                </p>
              </div>
            </div>

            <div className="flex items-center space-x-4">
              {address ? (
                <div className="flex items-center space-x-3">
                  <div className="px-4 py-2.5 glass border-2 border-green-500/30 rounded-xl flex items-center space-x-2 shadow-lg glow-effect-green">
                    <Wallet className="w-5 h-5 text-green-400" />
                    <span className="text-sm font-semibold text-gray-100">
                      {address.slice(0, 6)}...{address.slice(-4)}
                    </span>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={disconnectWallet}
                    className="glass border-2 border-red-500/30 hover:border-red-500/60 text-gray-200 hover:text-red-400 transition-all duration-300 hover:scale-105"
                  >
                    Disconnect
                  </Button>
                </div>
              ) : (
                <Button
                  onClick={connectWallet}
                  disabled={isConnecting}
                  className="bg-gradient-to-r from-purple-500 via-pink-500 to-blue-500 hover:from-purple-600 hover:via-pink-600 hover:to-blue-600 shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300 glow-effect px-6 py-2.5 text-white font-semibold"
                >
                  {isConnecting ? (
                    <>
                      <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent mr-2"></div>
                      Connecting...
                    </>
                  ) : (
                    <>
                      <Wallet className="w-5 h-5 mr-2" />
                      Connect Wallet
                    </>
                  )}
                </Button>
              )}
            </div>
          </div>
        </div>
      </header>

      <div className="flex">
        {/* Sidebar */}
        <aside className="w-72 glass-card border-r-2 border-purple-500/20 min-h-[calc(100vh-81px)] sticky top-[81px] shadow-xl">
          <nav className="p-4 space-y-2">
            {navigation.map((item, index) => {
              const isActive = location.pathname === item.href
              const Icon = item.icon
              return (
                <Link
                  key={item.name}
                  to={item.href}
                  className={cn(
                    'group flex items-center space-x-3 px-4 py-3.5 rounded-xl text-sm font-semibold transition-all duration-300 relative overflow-hidden',
                    isActive
                      ? 'bg-gradient-to-r from-purple-500 via-pink-500 to-blue-500 text-white shadow-lg glow-effect'
                      : 'text-gray-300 hover:bg-gradient-to-r hover:from-purple-500/20 hover:via-pink-500/20 hover:to-blue-500/20 hover:text-white'
                  )}
                  style={{ animationDelay: `${index * 50}ms` }}
                >
                  {isActive && (
                    <div className="absolute inset-0 bg-gradient-to-r from-purple-400/30 to-blue-400/30 animate-pulse-glow"></div>
                  )}
                  <div className={cn(
                    'relative p-2 rounded-lg transition-all duration-300',
                    isActive
                      ? 'bg-white/20 shadow-md'
                      : 'bg-gray-700/30 group-hover:bg-gradient-to-br group-hover:from-purple-500/30 group-hover:to-blue-500/30'
                  )}>
                    <Icon className={cn(
                      'w-5 h-5 transition-transform duration-300 group-hover:scale-110',
                      isActive ? 'text-white' : 'text-gray-400 group-hover:text-white'
                    )} />
                  </div>
                  <span className="relative">{item.name}</span>
                  {isActive && (
                    <div className="absolute right-0 top-1/2 -translate-y-1/2 w-1.5 h-10 bg-white rounded-l-full shadow-lg"></div>
                  )}
                </Link>
              )
            })}
          </nav>

          {/* Sidebar Footer */}
          <div className="p-4 mt-8 border-t-2 border-purple-500/20">
            <div className="glass border-2 border-purple-500/30 rounded-xl p-4 glow-effect">
              <p className="text-xs font-bold text-purple-300 mb-2 flex items-center">
                <span className="text-lg mr-1.5">💡</span> Pro Tip
              </p>
              <p className="text-xs text-gray-400 leading-relaxed">
                Connect your wallet to access all features and track your reputation on-chain
              </p>
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 p-8 animate-fadeIn">
          <div className="max-w-7xl mx-auto">{children}</div>
        </main>
      </div>
    </div>
  )
}
