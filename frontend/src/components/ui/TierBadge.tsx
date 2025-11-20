import { cn } from '@/utils/cn'
import { Award, Crown, Star, Gem } from 'lucide-react'

type Tier = 'Bronze' | 'Silver' | 'Gold' | 'Platinum' | 'None'

interface TierBadgeProps {
  tier: Tier
  size?: 'sm' | 'md' | 'lg'
  showIcon?: boolean
  showMultiplier?: boolean
  multiplier?: number
  className?: string
}

const tierConfig = {
  Bronze: {
    gradient: 'from-orange-700 via-orange-500 to-orange-300',
    icon: Award,
    color: 'text-orange-700',
    bgColor: 'bg-orange-50',
    borderColor: 'border-orange-300',
    multiplier: 1.1,
  },
  Silver: {
    gradient: 'from-gray-600 via-gray-400 to-gray-200',
    icon: Star,
    color: 'text-gray-700',
    bgColor: 'bg-gray-50',
    borderColor: 'border-gray-300',
    multiplier: 1.25,
  },
  Gold: {
    gradient: 'from-yellow-600 via-yellow-400 to-yellow-200',
    icon: Crown,
    color: 'text-yellow-700',
    bgColor: 'bg-yellow-50',
    borderColor: 'border-yellow-300',
    multiplier: 1.5,
  },
  Platinum: {
    gradient: 'from-cyan-600 via-blue-400 to-purple-300',
    icon: Gem,
    color: 'text-purple-700',
    bgColor: 'bg-purple-50',
    borderColor: 'border-purple-300',
    multiplier: 2.0,
  },
  None: {
    gradient: 'from-gray-400 to-gray-300',
    icon: Award,
    color: 'text-gray-500',
    bgColor: 'bg-gray-50',
    borderColor: 'border-gray-200',
    multiplier: 1.0,
  },
}

export function TierBadge({
  tier,
  size = 'md',
  showIcon = true,
  showMultiplier = false,
  multiplier,
  className,
}: TierBadgeProps) {
  const config = tierConfig[tier] || tierConfig.None
  const Icon = config.icon
  const actualMultiplier = multiplier || config.multiplier

  const sizeClasses = {
    sm: {
      container: 'px-2 py-1 text-xs',
      icon: 'w-3 h-3',
      badge: 'w-16',
    },
    md: {
      container: 'px-3 py-1.5 text-sm',
      icon: 'w-4 h-4',
      badge: 'w-20',
    },
    lg: {
      container: 'px-4 py-2 text-base',
      icon: 'w-5 h-5',
      badge: 'w-24',
    },
  }

  const classes = sizeClasses[size]

  return (
    <div
      className={cn(
        'inline-flex items-center space-x-2 rounded-full font-semibold shadow-md border-2 transition-all duration-300 hover:scale-105 hover:shadow-lg',
        config.bgColor,
        config.borderColor,
        classes.container,
        className
      )}
    >
      {showIcon && (
        <div className={cn('p-1 rounded-full bg-gradient-to-br', config.gradient)}>
          <Icon className={cn(classes.icon, 'text-white')} />
        </div>
      )}
      <span className={config.color}>{tier}</span>
      {showMultiplier && (
        <span className={cn('text-xs font-bold', config.color)}>
          {actualMultiplier}x
        </span>
      )}
    </div>
  )
}

interface TierCardProps {
  tier: Tier
  stakeAmount: string
  requirements: string
  benefits: string[]
  isActive?: boolean
  className?: string
}

export function TierCard({
  tier,
  stakeAmount,
  requirements,
  benefits,
  isActive = false,
  className,
}: TierCardProps) {
  const config = tierConfig[tier] || tierConfig.None
  const Icon = config.icon

  return (
    <div
      className={cn(
        'relative p-6 rounded-2xl border-2 transition-all duration-300 hover:scale-105 hover:shadow-2xl',
        isActive
          ? `${config.borderColor} ${config.bgColor} shadow-xl`
          : 'border-gray-200 bg-white hover:border-gray-300',
        className
      )}
    >
      {isActive && (
        <div className="absolute -top-3 -right-3 bg-green-500 text-white text-xs font-bold px-3 py-1 rounded-full shadow-lg animate-pulse-glow">
          Active
        </div>
      )}

      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-3">
          <div className={cn('p-3 rounded-xl bg-gradient-to-br shadow-md', config.gradient)}>
            <Icon className="w-6 h-6 text-white" />
          </div>
          <div>
            <h3 className={cn('text-xl font-bold', config.color)}>{tier} Tier</h3>
            <p className="text-sm text-gray-500">{stakeAmount} TRAC</p>
          </div>
        </div>
        <TierBadge tier={tier} showIcon={false} showMultiplier={true} />
      </div>

      <div className="space-y-3">
        <div>
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">
            Requirements
          </p>
          <p className="text-sm text-gray-700">{requirements}</p>
        </div>

        <div>
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">
            Benefits
          </p>
          <ul className="space-y-1">
            {benefits.map((benefit, index) => (
              <li key={index} className="flex items-start space-x-2 text-sm text-gray-700">
                <span className={cn('mt-0.5', config.color)}>•</span>
                <span>{benefit}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  )
}
