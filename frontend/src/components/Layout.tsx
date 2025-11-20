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
} from 'lucide-react'
import { cn } from '@/utils/cn'
import { Button } from './ui/Button'
import { useWallet } from '@/hooks/useWallet'

interface LayoutProps {
  children: ReactNode
}

const navigation = [
  { name: 'Dashboard', href: '/', icon: LayoutDashboard },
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
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50/20 to-purple-50/20">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-lg border-b border-gray-200/50 sticky top-0 z-50 shadow-sm">
        <div className="px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3 group">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center shadow-lg transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3">
                <Shield className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                  DKG Reputation System
                </h1>
                <p className="text-xs text-gray-500">
                  Advanced Security & Governance
                </p>
              </div>
            </div>

            <div className="flex items-center space-x-4">
              {address ? (
                <div className="flex items-center space-x-2">
                  <div className="px-3 py-2 bg-gradient-to-br from-green-50 to-emerald-50 border border-green-200 rounded-lg flex items-center space-x-2 shadow-sm">
                    <Wallet className="w-4 h-4 text-green-600" />
                    <span className="text-sm font-medium text-green-900">
                      {address.slice(0, 6)}...{address.slice(-4)}
                    </span>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={disconnectWallet}
                    className="hover:bg-red-50 hover:text-red-600 hover:border-red-300 transition-all duration-300"
                  >
                    Disconnect
                  </Button>
                </div>
              ) : (
                <Button
                  onClick={connectWallet}
                  disabled={isConnecting}
                  className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300"
                >
                  {isConnecting ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent mr-2"></div>
                      Connecting...
                    </>
                  ) : (
                    <>
                      <Wallet className="w-4 h-4 mr-2" />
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
        <aside className="w-64 bg-white/80 backdrop-blur-sm border-r border-gray-200/50 min-h-[calc(100vh-73px)] sticky top-[73px] shadow-sm">
          <nav className="p-4 space-y-1">
            {navigation.map((item, index) => {
              const isActive = location.pathname === item.href
              const Icon = item.icon
              return (
                <Link
                  key={item.name}
                  to={item.href}
                  className={cn(
                    'group flex items-center space-x-3 px-4 py-3 rounded-lg text-sm font-medium transition-all duration-300 relative overflow-hidden',
                    isActive
                      ? 'bg-gradient-to-r from-blue-500 to-purple-600 text-white shadow-md'
                      : 'text-gray-700 hover:bg-gradient-to-r hover:from-blue-50 hover:to-purple-50 hover:text-gray-900'
                  )}
                  style={{ animationDelay: `${index * 50}ms` }}
                >
                  {isActive && (
                    <div className="absolute inset-0 bg-gradient-to-r from-blue-400/20 to-purple-400/20 animate-pulse"></div>
                  )}
                  <div className={cn(
                    'relative p-1.5 rounded-md transition-all duration-300',
                    isActive
                      ? 'bg-white/20'
                      : 'bg-gray-100 group-hover:bg-gradient-to-br group-hover:from-blue-100 group-hover:to-purple-100'
                  )}>
                    <Icon className={cn(
                      'w-5 h-5 transition-transform duration-300 group-hover:scale-110',
                      isActive ? 'text-white' : 'text-gray-600 group-hover:text-blue-600'
                    )} />
                  </div>
                  <span className="relative">{item.name}</span>
                  {isActive && (
                    <div className="absolute right-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-white rounded-l-full"></div>
                  )}
                </Link>
              )
            })}
          </nav>

          {/* Sidebar Footer */}
          <div className="p-4 mt-8 border-t border-gray-200/50">
            <div className="bg-gradient-to-br from-blue-50 to-purple-50 rounded-lg p-4 border border-blue-100">
              <p className="text-xs font-semibold text-gray-700 mb-1">💡 Tip</p>
              <p className="text-xs text-gray-600">
                Connect your wallet to access all features and track your reputation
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
