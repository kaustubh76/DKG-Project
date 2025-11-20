# DKG Reputation System - Frontend

A modern React + TypeScript frontend for the DKG Reputation & Security System.

## Features

- **Dashboard** - Real-time system metrics and activity monitoring
- **Reputation** - Check scores, view history, and explore leaderboards
- **Sybil Detection** - AI-powered analysis to detect suspicious accounts
- **Slashing & Governance** - Vote on proposals and track governance activity
- **x402 Payment** - Blockchain-verified micropayments for premium resources
- **ZK Proofs** - Generate zero-knowledge proofs for privacy-preserving verification
- **Staking** - Stake TRAC tokens to earn rewards and governance rights
- **Web3 Integration** - Connect MetaMask wallet for blockchain interactions
- **Real-time Updates** - WebSocket integration for live event streaming

## Tech Stack

- **Framework:** React 18 + TypeScript
- **Build Tool:** Vite
- **Styling:** Tailwind CSS
- **Routing:** React Router v6
- **State Management:** Zustand
- **Data Fetching:** React Query + Axios
- **Web3:** ethers.js v6
- **Charts:** Recharts
- **Icons:** Lucide React
- **Real-time:** Socket.IO Client

## Prerequisites

- Node.js 18+ and npm
- MetaMask or compatible Web3 wallet
- Running backend API (see [backend/api/README.md](../backend/api/README.md))

## Installation

```bash
# Navigate to frontend directory
cd frontend

# Install dependencies
npm install
```

## Configuration

The frontend is configured to connect to:
- **Backend API:** http://localhost:3000
- **WebSocket:** ws://localhost:3000
- **Frontend Dev Server:** http://localhost:3001

To change these settings, edit:
- `vite.config.ts` for proxy configuration
- `src/services/api.ts` for API base URL
- `src/hooks/useWebSocket.ts` for WebSocket URL

## Running the App

### Development Mode

```bash
npm run dev
```

The app will be available at http://localhost:3001

### Build for Production

```bash
npm run build
```

Built files will be in the `dist/` directory.

### Preview Production Build

```bash
npm run preview
```

## Project Structure

```
frontend/
├── src/
│   ├── components/       # Reusable UI components
│   │   ├── ui/          # Base UI components (Button, Card, etc.)
│   │   └── Layout.tsx   # Main layout with header and sidebar
│   ├── pages/           # Page components
│   │   ├── Dashboard.tsx
│   │   ├── Reputation.tsx
│   │   ├── SybilDetection.tsx
│   │   ├── Slashing.tsx
│   │   ├── Payment.tsx
│   │   ├── ZKProofs.tsx
│   │   └── Staking.tsx
│   ├── services/        # API service layer
│   │   └── api.ts
│   ├── hooks/           # Custom React hooks
│   │   ├── useWallet.ts
│   │   └── useWebSocket.ts
│   ├── utils/           # Utility functions
│   │   └── cn.ts
│   ├── styles/          # Global styles
│   │   └── globals.css
│   ├── App.tsx          # Main app component
│   └── main.tsx         # Entry point
├── public/              # Static assets
├── index.html           # HTML template
├── package.json         # Dependencies
├── tsconfig.json        # TypeScript config
├── tailwind.config.js   # Tailwind config
└── vite.config.ts       # Vite config
```

## Usage Guide

### 1. Connect Wallet

Click "Connect Wallet" in the header to connect your MetaMask wallet. This enables:
- Viewing your reputation score
- Staking/unstaking tokens
- Voting on governance proposals
- Generating ZK proofs
- Making payments

### 2. Dashboard

The dashboard shows:
- System health status
- WebSocket connection status
- Total staked tokens
- Active users count
- Governance proposals
- Recent activity feed
- Reputation trends chart
- Staking activity chart

### 3. Reputation

Check reputation scores:
1. Enter a wallet address
2. Click "Search"
3. View overall score, rank, and activity
4. See score breakdown (radar chart)
5. View historical score trends
6. Explore top reputation holders

### 4. Sybil Detection

Analyze accounts for suspicious activity:
1. Enter a wallet address
2. Click "Analyze"
3. View risk score (0-100)
4. See risk factor distribution
5. Review detected patterns
6. Check detailed analysis

Features:
- AI-powered 7-factor risk analysis
- Transaction pattern detection
- Account age verification
- Activity clustering
- High-risk account alerts

### 5. Slashing & Governance

Participate in governance:
- View all slashing proposals
- See voting results (for/against)
- Vote on active proposals
- Execute passed proposals
- Track slashing history

### 6. x402 Payment

Purchase premium resources:
1. Browse available resources
2. Click "Purchase Access"
3. Receive HTTP 402 challenge
4. Complete on-chain payment
5. Access premium content

Resource types:
- Detailed reputation data
- Historical analytics
- Advanced API access
- Priority support
- Custom reports

### 7. ZK Proofs

Generate privacy-preserving proofs:

**Threshold Proof:**
- Prove score > X without revealing exact score
- Use for minimum requirements

**Range Proof:**
- Prove score is within range without exact value
- Use for eligibility checks

**Tier Proof:**
- Prove membership in tier without score
- Use for access control

**Stake Proof:**
- Prove minimum stake without exact amount
- Use for governance participation

### 8. Staking

Stake TRAC tokens:

**Benefits:**
- Earn reputation boosts
- Governance voting rights
- Staking rewards (APY)
- Premium feature access

**Actions:**
1. Enter amount to stake
2. Click "Stake TRAC"
3. Confirm wallet transaction
4. View staking position
5. Unstake with 7-day cooldown

## API Integration

The frontend communicates with the backend via:

### REST API
All API calls go through `src/services/api.ts`:
- Reputation API
- Sybil Detection API
- Slashing API
- Payment (x402) API
- ZK Proof API
- Staking API
- Events API
- Health API

### WebSocket
Real-time events via `src/hooks/useWebSocket.ts`:
- `event` - Generic events
- `reputation:update` - Reputation changes
- `slashing:proposal` - New proposals
- `staking:change` - Staking updates

## Wallet Integration

The app uses ethers.js v6 for Web3 interactions:

```typescript
// Connect wallet
const { connectWallet } = useWallet()
await connectWallet()

// Get address and provider
const { address, provider } = useWallet()
```

Supports:
- MetaMask
- WalletConnect
- Coinbase Wallet
- Any injected provider

## Styling

The app uses Tailwind CSS with a custom theme:

- **Color Palette:** Blue/Purple gradient primary
- **Components:** shadcn/ui inspired design system
- **Dark Mode:** Built-in support (toggle in header)
- **Responsive:** Mobile-first design
- **Animations:** Smooth transitions and loading states

## Development Tips

### Hot Module Replacement (HMR)
Vite provides instant HMR. Changes to components will reflect immediately.

### Type Safety
TypeScript is configured strictly. All components are fully typed.

### API Mocking
For development without backend:
```typescript
// In src/services/api.ts, return mock data
export const reputationApi = {
  getScore: async () => ({ data: mockScoreData })
}
```

### Debug Mode
Open browser console to see:
- API requests/responses
- WebSocket events
- State updates

## Building for Production

```bash
# Build
npm run build

# Preview
npm run preview

# Deploy
# Upload dist/ folder to your hosting provider
```

## Environment Variables

Create `.env` file (optional):
```env
VITE_API_URL=http://localhost:3000
VITE_WS_URL=http://localhost:3000
```

## Troubleshooting

### Cannot connect to backend
- Ensure backend is running on port 3000
- Check CORS settings in backend
- Verify API URL in `src/services/api.ts`

### Wallet connection fails
- Ensure MetaMask is installed
- Check network (use Sepolia testnet)
- Refresh page and try again

### WebSocket not connecting
- Check backend WebSocket server is running
- Verify URL in `src/hooks/useWebSocket.ts`
- Check browser console for errors

### Charts not rendering
- Ensure recharts is installed
- Check data format matches chart expectations
- Look for console errors

## Contributing

1. Create feature branch
2. Make changes
3. Test thoroughly
4. Submit pull request

## License

Part of the DKG Reputation System project.
