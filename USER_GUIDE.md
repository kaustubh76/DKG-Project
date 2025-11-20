# DKG Reputation System - User Guide

## Table of Contents
1. [Getting Started](#getting-started)
2. [Dashboard Overview](#dashboard-overview)
3. [Reputation System](#reputation-system)
4. [Staking](#staking)
5. [Sybil Detection](#sybil-detection)
6. [Governance & Slashing](#governance--slashing)
7. [Payment System](#payment-system)
8. [Zero-Knowledge Proofs](#zero-knowledge-proofs)
9. [Wallet Integration](#wallet-integration)
10. [Troubleshooting](#troubleshooting)

---

## Getting Started

### Prerequisites
- Web browser (Chrome, Firefox, Safari, or Edge)
- MetaMask or compatible Web3 wallet
- Test ETH or TRAC tokens (for testnet)

### First Time Setup

1. **Launch the Application**
   ```bash
   # From the project root directory
   ./start-all.sh
   ```
   The app will be available at `http://localhost:5173`

2. **Connect Your Wallet**
   - Click "Connect Wallet" button in the top-right corner
   - Select MetaMask (or your preferred wallet)
   - Approve the connection request
   - Your address will appear in the header

3. **Verify Connection**
   - Check that your wallet address is displayed
   - Ensure you're on the correct network
   - Dashboard should load with your stats

---

## Dashboard Overview

The Dashboard is your command center for monitoring all DKG activities.

### Key Metrics (Top Cards)

**Total Reputation Score**
- Your current reputation points in the network
- Hover over the info icon (ℹ️) to learn how it's calculated
- Score ranges from 0 to 1000+
- Higher scores unlock more privileges

**Active Stakes**
- Number of your active staking positions
- Includes all tiers (Bronze, Silver, Gold, Platinum)
- Click to navigate to Staking page

**Pending Slashing Proposals**
- Number of governance proposals you can vote on
- Proposals that affect network security
- Click to navigate to Governance page

**Total Payments**
- Your total revenue from DKG services
- Includes all payment types and resources
- Click to navigate to Payment page

### Reputation Trends Chart

- **Line Chart**: Shows your reputation score over the last 30 days
- **Gradient Fill**: Blue-to-purple gradient visualization
- **Hover**: See exact score for any date
- **Trend**: Identify if your reputation is growing or declining

### Activity Heatmap

- **7x24 Grid**: Shows activity patterns by day of week and hour
- **Color Intensity**: Darker = more activity
- **Hover**: See exact activity count for any time slot
- **Use Case**: Identify your peak activity times

### Recent Activities

- **Activity Feed**: Last 5 activities with timestamps
- **Activity Types**:
  - 🏆 Reputation updates
  - 💰 Stakes placed/withdrawn
  - ⚖️ Governance votes
  - 💳 Payments received
- **Real-time**: Updates automatically when new activities occur

---

## Reputation System

Build and manage your trust score in the DKG network.

### Understanding Your Score

**Overall Reputation Score (Center)**
- Displayed as circular progress indicator
- Color-coded by tier:
  - 🟢 Green (800+): Excellent
  - 🔵 Blue (600-799): Good
  - 🟡 Yellow (400-599): Average
  - 🔴 Red (<400): Needs Improvement

**Score Breakdown**

1. **Contribution Score** (0-300 points)
   - Data published to the network
   - Knowledge assets created
   - **How to Increase**: Publish more data, create valuable knowledge graphs

2. **Validation Score** (0-250 points)
   - Accuracy of your validations
   - Successful verifications performed
   - **How to Increase**: Participate in validation, maintain high accuracy

3. **Trust Score** (0-250 points)
   - Peer endorsements received
   - Network trustworthiness
   - **How to Increase**: Build relationships, receive endorsements

4. **Consistency Score** (0-200 points)
   - Regular participation over time
   - Uptime and availability
   - **How to Increase**: Maintain consistent activity, avoid long gaps

### Reputation Factors Radar Chart

- **6 Key Metrics**: Activity, Quality, Trustworthiness, Consistency, Contribution, Validation
- **Scale**: 0-100 for each metric
- **Visualization**: Larger area = better overall reputation
- **Use Case**: Identify which areas to improve

### Activity Timeline

- **Chronological List**: All reputation-affecting events
- **Event Types**:
  - Reputation gains (+points)
  - Reputation losses (-points)
  - Milestones achieved
- **Details**: Each event shows timestamp and impact

### Network Leaderboard

- **Top 10 Users**: Highest reputation scores in the network
- **Your Rank**: Your position highlighted in gold
- **Medals**: 🥇 Gold, 🥈 Silver, 🥉 Bronze for top 3
- **Competitive**: See how you compare to network leaders

---

## Staking

Stake TRAC tokens to earn rewards and increase your reputation.

### Understanding Staking Tiers

**Bronze Tier**
- **Minimum Stake**: 1,000 TRAC
- **APY**: 8%
- **Multiplier**: 1.0x reputation
- **Benefits**: Basic staking rewards
- **Best For**: Beginners, small holders

**Silver Tier**
- **Minimum Stake**: 10,000 TRAC
- **APY**: 12%
- **Multiplier**: 1.5x reputation
- **Benefits**: Higher rewards, moderate reputation boost
- **Best For**: Regular participants

**Gold Tier**
- **Minimum Stake**: 50,000 TRAC
- **APY**: 18%
- **Multiplier**: 2.0x reputation
- **Benefits**: Premium rewards, strong reputation boost
- **Best For**: Committed network participants

**Platinum Tier**
- **Minimum Stake**: 100,000 TRAC
- **APY**: 25%
- **Multiplier**: 3.0x reputation
- **Benefits**: Maximum rewards, elite status, governance weight
- **Best For**: Network validators, long-term investors

### Your Current Tier

- **Badge Display**: Shows your current tier with icon
- **Next Tier**: How much more to stake for next tier
- **Benefits**: Your current multiplier and APY
- **Progress Bar**: Visual indicator toward next tier

### Staking Stats

**Total Value Locked (TVL)**
- Total TRAC staked across entire network
- Indicator of network health
- Higher TVL = more secure network

**Your Total Staked**
- Your total TRAC across all stakes
- Updated in real-time
- Includes all active positions

**Your Rewards**
- Accumulated but unclaimed rewards
- Click "Claim Rewards" to collect
- Automatically calculated based on time staked

**Active Stakers**
- Number of addresses currently staking
- Shows network participation
- Your contribution percentage

### Top Stakers Leaderboard

- **Top 10 List**: Largest stakes in the network
- **Details**: Address, amount, tier, duration
- **Medals**: 🥇🥈🥉 for top 3 positions
- **Your Position**: Highlighted if you're in top 10

### How to Stake

1. **Choose Amount**: Decide how much TRAC to stake
2. **Select Tier**: Pick tier based on your amount
3. **Approve Transaction**: Approve TRAC spending in MetaMask
4. **Confirm Stake**: Confirm staking transaction
5. **Wait**: Transaction confirmation (15-30 seconds)
6. **Earn**: Start earning rewards immediately

### How to Unstake

1. **View Stakes**: See all your active stakes
2. **Select Position**: Choose stake to withdraw
3. **Check Lock**: Ensure lock period has passed
4. **Withdraw**: Click withdraw button
5. **Confirm**: Approve transaction in wallet
6. **Receive**: Tokens + rewards returned to wallet

---

## Sybil Detection

Advanced AI-powered detection of fake accounts and malicious actors.

### Risk Score Overview

**Your Risk Score (Center)**
- **0-20**: 🟢 Low Risk - Trusted account
- **21-50**: 🟡 Medium Risk - Monitor activity
- **51-80**: 🟠 High Risk - Review needed
- **81-100**: 🔴 Critical Risk - Likely sybil

**Score Calculation**
- Behavioral patterns analysis
- Network graph analysis
- Transaction patterns
- Account age and activity

### Detection Methods

**Network Graph Analysis**
- **What It Detects**: Clusters of connected fake accounts
- **How It Works**: Analyzes relationship patterns
- **Accuracy**: 85-90%
- **Use Case**: Detects bot networks

**Behavioral Patterns**
- **What It Detects**: Unusual activity patterns
- **How It Works**: Machine learning on behavior
- **Accuracy**: 80-85%
- **Use Case**: Detects automated behavior

**Transaction Analysis**
- **What It Detects**: Suspicious transaction patterns
- **How It Works**: Analyzes timing, amounts, recipients
- **Accuracy**: 75-80%
- **Use Case**: Detects wash trading

### Risk Distribution Chart

- **Pie Chart**: Shows account risk levels across network
- **Segments**:
  - 🟢 Low Risk (most accounts)
  - 🟡 Medium Risk (some monitoring)
  - 🟠 High Risk (under review)
  - 🔴 Critical Risk (flagged/banned)

### Detected Patterns

- **Pattern List**: All suspicious patterns detected
- **Pattern Types**:
  - Rapid account creation
  - Circular transactions
  - Coordinated behavior
  - Identity farming
- **Actions**: View details, report, vote to slash

### High-Risk Accounts

- **Live List**: Accounts flagged as suspicious
- **Information**: Address, risk score, reasons
- **Actions**:
  - View full profile
  - Submit slashing proposal
  - Report to moderators

### What to Do If Flagged

1. **Review Your Activity**: Check what triggered the flag
2. **Contact Support**: Explain your legitimate use case
3. **Provide Proof**: Submit evidence of genuine activity
4. **Wait for Review**: Manual review by governance
5. **Appeal**: If unfair, submit appeal proposal

---

## Governance & Slashing

Participate in network governance and vote on slashing proposals.

### Understanding Slashing

**What Is Slashing?**
- Penalty mechanism for malicious behavior
- Reduces or removes staked tokens
- Protects network integrity
- Decided by community vote

**Who Can Be Slashed?**
- Sybil attackers
- Data manipulators
- Validation fraudsters
- Repeated rule violators

### Active Proposals

**Proposal Card Shows**:
- **Accused Address**: Who is being proposed for slashing
- **Proposer**: Who submitted the proposal
- **Reason**: Detailed explanation of violation
- **Evidence**: Links to proof
- **Votes**: Current vote tally (For/Against)
- **Time Remaining**: Voting deadline
- **Required**: Minimum votes needed to pass

### How to Vote

1. **Review Proposal**: Read reason and evidence carefully
2. **Check Evidence**: Verify claims are legitimate
3. **Make Decision**: Decide For or Against
4. **Click Vote Button**: Green (For) or Red (Against)
5. **Confirm Transaction**: Approve in wallet
6. **Track**: Watch vote count update

### Voting Weight

- **Based on Stake**: More staked = more voting power
- **Tier Multipliers Apply**: Platinum votes count more
- **Reputation Factor**: Higher reputation = bonus weight
- **One Account, One Vote**: But weight varies

### Proposal Outcomes

**If Passes (>50% For)**:
- Accused loses staked amount
- Slashed tokens burned or redistributed
- Reputation score zeroed
- Account flagged permanently

**If Fails (>50% Against)**:
- Accused keeps stake
- Reputation impact minimal
- Proposer may lose deposit
- Proposal archived

### Creating a Proposal

1. **Gather Evidence**: Collect proof of violation
2. **Click "New Proposal"**: On Governance page
3. **Fill Details**:
   - Target address
   - Violation type
   - Evidence links
   - Suggested penalty
4. **Submit Deposit**: Pay proposal fee (prevents spam)
5. **Publish**: Proposal goes live for voting
6. **Promote**: Share with community for votes

### Governance Stats

- **Total Proposals**: All-time governance proposals
- **Your Voting Power**: Your current vote weight
- **Participation Rate**: % of proposals you voted on
- **Success Rate**: % of your votes that aligned with outcome

---

## Payment System

Monetize your DKG services and track revenue.

### Revenue Overview

**Total Revenue**
- All-time earnings from DKG services
- Includes all payment types
- Updated in real-time
- Displayed in TRAC and USD

**Pending Payments**
- Payments awaiting confirmation
- Expected arrival time
- Can be claimed once confirmed

**Successful Transactions**
- Number of completed payments
- Historical count
- Success rate percentage

### Services You Can Monetize

**Data Publishing**
- **Rate**: 10-100 TRAC per dataset
- **How**: Publish valuable data to network
- **Payment**: Per download/access
- **Best For**: Data providers, researchers

**Data Validation**
- **Rate**: 5-50 TRAC per validation
- **How**: Validate other users' data
- **Payment**: Per successful validation
- **Best For**: Validators, quality checkers

**Knowledge Graph Hosting**
- **Rate**: 20-200 TRAC per month
- **How**: Host knowledge graphs
- **Payment**: Recurring subscription
- **Best For**: Infrastructure providers

**API Access**
- **Rate**: 1-10 TRAC per 1000 calls
- **How**: Provide API endpoints
- **Payment**: Usage-based
- **Best For**: Developers, service providers

### Payment Methods

**Smart Contract Escrow**
- Automatic payment release
- Trustless transactions
- Instant settlement
- No intermediaries

**Direct Transfer**
- Peer-to-peer payments
- Manual release
- Flexible terms
- Lower fees

**Subscription Model**
- Recurring payments
- Auto-renewal
- Predictable income
- Long-term relationships

### Revenue Trends

- **Line Chart**: 30-day revenue history
- **Metrics**: Daily earnings, cumulative total
- **Insights**: Peak earning days, trends
- **Export**: Download CSV for accounting

### Payment History

**Transaction List Shows**:
- Date and time
- Amount (TRAC)
- Service type
- Payer address
- Status (Confirmed/Pending/Failed)
- Transaction hash (link to explorer)

### Withdrawal

1. **Check Balance**: View available balance
2. **Click "Withdraw"**: On Payment page
3. **Enter Amount**: How much to withdraw
4. **Select Destination**: Wallet address
5. **Confirm**: Approve transaction
6. **Receive**: Tokens sent to your wallet

---

## Zero-Knowledge Proofs

Generate and verify privacy-preserving proofs for DKG operations.

### What Are ZK Proofs?

**Definition**
- Cryptographic method to prove knowledge without revealing it
- "I can prove I'm over 18 without showing my birthdate"
- Essential for privacy-preserving reputation

**Use Cases in DKG**
- Prove reputation threshold without revealing exact score
- Verify stake amount without showing wallet balance
- Confirm identity without exposing personal data
- Validate credentials anonymously

### Proof Types

**Reputation Proof**
- **Proves**: You have reputation above threshold
- **Without Revealing**: Your exact score
- **Use Case**: Access gated content, qualify for roles
- **Example**: "I have >500 reputation" (without saying you have 723)

**Stake Proof**
- **Proves**: You have staked above minimum
- **Without Revealing**: Exact staked amount
- **Use Case**: Governance eligibility, tier verification
- **Example**: "I'm Gold tier" (without showing 67,000 TRAC)

**Identity Proof**
- **Proves**: You're a unique human
- **Without Revealing**: Personal information
- **Use Case**: Sybil resistance, account verification
- **Example**: "I'm verified unique" (without KYC data)

**Credential Proof**
- **Proves**: You have specific credentials
- **Without Revealing**: Credential details
- **Use Case**: Professional verification, skill validation
- **Example**: "I'm a certified validator" (without certificate)

### How to Generate a Proof

1. **Select Proof Type**: Choose from 4 types above
2. **Set Parameters**:
   - Threshold (for reputation/stake proofs)
   - Credential type (for credential proofs)
   - Privacy level (standard/enhanced)
3. **Click "Generate Proof"**: Starts computation
4. **Wait**: 5-30 seconds depending on complexity
5. **Save**: Download proof file (.zkp format)
6. **Share**: Send to verifier or use in DApp

### How to Verify a Proof

1. **Upload Proof File**: Drag & drop .zkp file
2. **Or Paste**: Copy proof string into text box
3. **Click "Verify"**: Starts verification
4. **Result**: ✅ Valid or ❌ Invalid
5. **Details**: See what was proven (threshold, type, etc.)

### Proof Generation Options

**Privacy Levels**

- **Standard**: Fast generation, basic privacy
- **Enhanced**: Slower, stronger privacy guarantees
- **Maximum**: Very slow, military-grade privacy

**Validity Period**

- **1 Hour**: Quick proofs for immediate use
- **24 Hours**: Standard proofs for daily activities
- **7 Days**: Long-term proofs for ongoing verification
- **30 Days**: Maximum validity for stable credentials

### Proof History

- **Your Generated Proofs**: All proofs you've created
- **Status**: Valid, Expired, Revoked
- **Usage Count**: How many times verified
- **Regenerate**: Create new proof with same parameters

### Technical Details

**Cryptographic Scheme**
- Uses zk-SNARKs (Zero-Knowledge Succinct Non-Interactive Arguments of Knowledge)
- Groth16 proving system
- BN254 elliptic curve
- 128-bit security level

**Proof Size**
- ~200 bytes per proof (very compact)
- Can be shared via QR code
- Verifies in <1 second

**Privacy Guarantees**
- Computational zero-knowledge
- No information leakage
- Quantum-resistant roadmap

---

## Wallet Integration

### Connecting Your Wallet

**Supported Wallets**
- MetaMask (recommended)
- WalletConnect
- Coinbase Wallet
- Trust Wallet
- Rainbow

**Connection Steps**
1. Click "Connect Wallet" in header
2. Select your wallet from popup
3. Approve connection in wallet
4. Wallet address appears in header
5. You're connected!

### Switching Networks

If you're on the wrong network:

1. **Automatic Switch**: DApp will prompt network change
2. **Manual Switch**:
   - Open wallet
   - Select network dropdown
   - Choose correct network (e.g., OriginTrail Mainnet)
3. **Add Network**: If network not listed, DApp will add it

### Disconnecting

1. Click your wallet address in header
2. Select "Disconnect"
3. Or disconnect from wallet directly

### Security Best Practices

**Never Share**
- ❌ Private keys
- ❌ Seed phrases
- ❌ Wallet passwords

**Always Verify**
- ✅ Transaction details before signing
- ✅ Smart contract addresses
- ✅ Network you're on

**Use Hardware Wallets**
- Ledger or Trezor for large amounts
- Enhanced security for high-value stakes
- Protection against malware

---

## Troubleshooting

### Common Issues

**"Connect Wallet" Button Not Working**
- **Cause**: Wallet extension not installed or locked
- **Fix**:
  1. Install MetaMask extension
  2. Unlock your wallet
  3. Refresh page

**Transactions Failing**
- **Cause**: Insufficient gas or token balance
- **Fix**:
  1. Check ETH balance for gas
  2. Ensure enough TRAC for transaction
  3. Try increasing gas limit

**Dashboard Not Loading**
- **Cause**: Backend server not running
- **Fix**:
  1. Run `./start-all.sh` from project root
  2. Wait 30 seconds for servers to start
  3. Refresh browser

**"Network Error" Messages**
- **Cause**: Wrong network selected
- **Fix**:
  1. Switch to correct network in wallet
  2. Or approve network switch when prompted

**Reputation Score Not Updating**
- **Cause**: Blockchain confirmation delay
- **Fix**:
  1. Wait 1-2 minutes for confirmation
  2. Refresh page
  3. Check recent activities list

**Staking Rewards Not Showing**
- **Cause**: Rewards calculated on-chain periodically
- **Fix**:
  1. Rewards update every hour
  2. Wait for next update cycle
  3. Or trigger manual update (if available)

### Getting Help

**Documentation**
- [README.md](README.md) - Setup and installation
- [ARCHITECTURE.md](ARCHITECTURE.md) - Technical details
- [API Documentation](COMPLETE_API_DOCUMENTATION.md) - API reference

**Support Channels**
- GitHub Issues: Report bugs or request features
- Discord: Community support and discussions
- Email: support@dkg-reputation.io (if configured)

**Logs and Debugging**
```bash
# View backend logs
tail -f backend/api/logs/combined.log

# View frontend console
# Open browser DevTools (F12) > Console tab

# Test specific endpoint
curl http://localhost:8000/api/v1/health
```

---

## Tips for Success

### Maximize Your Reputation

1. **Be Consistent**: Log in and participate daily
2. **Publish Quality Data**: Accurate, valuable datasets
3. **Validate Honestly**: Only approve legitimate data
4. **Build Trust**: Engage positively with community
5. **Avoid Violations**: Follow network rules strictly

### Optimize Your Earnings

1. **Stake Early**: Compound rewards over time
2. **Higher Tiers**: Unlock better APY rates
3. **Provide Value**: Offer unique, demanded services
4. **Automate**: Set up recurring payment services
5. **Diversify**: Multiple income streams (data + validation + hosting)

### Stay Secure

1. **Use Hardware Wallet**: For large stakes
2. **Enable 2FA**: On wallet and email
3. **Verify URLs**: Always check you're on correct domain
4. **Regular Backups**: Save seed phrases securely
5. **Monitor Activity**: Review transaction history regularly

### Participate in Governance

1. **Vote Regularly**: Build voting history
2. **Read Proposals**: Don't vote blindly
3. **Submit Ideas**: Propose improvements
4. **Engage Community**: Discuss proposals before voting
5. **Hold Accountable**: Ensure decisions are executed

---

## Advanced Features

### API Access

For developers who want to integrate:

```bash
# Base URL
http://localhost:8000/api/v1

# Example: Get reputation
curl http://localhost:8000/api/v1/reputation/0xYourAddress

# Example: Get staking stats
curl http://localhost:8000/api/v1/staking/stats
```

See [COMPLETE_API_DOCUMENTATION.md](COMPLETE_API_DOCUMENTATION.md) for full API reference.

### Custom Integrations

- **Webhooks**: Get notified of events
- **GraphQL**: Query data flexibly
- **WebSocket**: Real-time updates
- **SDK**: JavaScript/TypeScript SDK available

### Analytics

- **Export Data**: Download your activity as CSV/JSON
- **Custom Reports**: Generate custom analytics
- **Visualizations**: Create custom charts
- **Insights**: AI-powered activity insights

---

## Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| `g` + `d` | Go to Dashboard |
| `g` + `r` | Go to Reputation |
| `g` + `s` | Go to Staking |
| `g` + `y` | Go to Sybil Detection |
| `g` + `g` | Go to Governance |
| `g` + `p` | Go to Payments |
| `g` + `z` | Go to ZK Proofs |
| `?` | Show keyboard shortcuts |
| `Esc` | Close modals |
| `Ctrl/Cmd + K` | Quick search |

---

## Glossary

**APY (Annual Percentage Yield)**: Interest rate earned on staked tokens over one year

**DKG (Decentralized Knowledge Graph)**: Network for sharing and verifying knowledge

**Gas**: Fee paid for blockchain transactions

**Slashing**: Penalty mechanism for malicious behavior

**Stake**: Lock tokens to earn rewards and voting power

**Sybil Attack**: Creating multiple fake identities to manipulate network

**TRAC**: OriginTrail token used in the DKG ecosystem

**TVL (Total Value Locked)**: Total tokens staked in protocol

**ZK Proof (Zero-Knowledge Proof)**: Cryptographic proof without revealing underlying data

**Wei**: Smallest unit of Ether (1 ETH = 10^18 Wei)

---

## Version History

- **v1.0.0** (Current) - Initial release with all 8 core features
- Feature-complete reputation, staking, governance, payment, ZK proofs
- Modern UI with gradients, animations, tooltips
- 95% test coverage

---

## What's Next?

**Planned Features**
- Mobile app (iOS/Android)
- Advanced analytics dashboard
- Reputation NFTs
- Social features (messaging, groups)
- Multi-chain support
- Enhanced ZK privacy features

**Community Requests**
- Vote on features at governance portal
- Submit proposals for improvements
- Join Discord for feature discussions

---

## Contact & Support

**Quick Links**
- 🌐 Website: [https://dkg-reputation.io](https://dkg-reputation.io)
- 📖 Docs: [https://docs.dkg-reputation.io](https://docs.dkg-reputation.io)
- 💬 Discord: [https://discord.gg/dkg-reputation](https://discord.gg/dkg-reputation)
- 🐦 Twitter: [@DKGReputation](https://twitter.com/DKGReputation)
- 📧 Email: support@dkg-reputation.io

**Development Team**
- GitHub: [https://github.com/your-org/dkg-reputation](https://github.com/your-org/dkg-reputation)
- Bug Reports: [GitHub Issues](https://github.com/your-org/dkg-reputation/issues)
- Feature Requests: [GitHub Discussions](https://github.com/your-org/dkg-reputation/discussions)

---

**Welcome to the DKG Reputation System! Start building your reputation today.**
