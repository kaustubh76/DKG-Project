import { Routes, Route } from 'react-router-dom'
import { Layout } from './components/Layout'
import { Dashboard } from './pages/Dashboard'
import { ComprehensiveAnalysis } from './pages/ComprehensiveAnalysis'
import { Reputation } from './pages/Reputation'
import { SybildDetection } from './pages/SybilDetection'
import { Slashing } from './pages/Slashing'
import { ZKProofs } from './pages/ZKProofs'
import { Staking } from './pages/Staking'
import { AIAnalysis } from './pages/AIAnalysis'
import { CommunityVouching } from './pages/CommunityVouching'

function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/comprehensive" element={<ComprehensiveAnalysis />} />
        <Route path="/reputation" element={<Reputation />} />
        <Route path="/sybil-detection" element={<SybildDetection />} />
        <Route path="/slashing" element={<Slashing />} />
        <Route path="/zk-proofs" element={<ZKProofs />} />
        <Route path="/staking" element={<Staking />} />
        <Route path="/ai-analysis" element={<AIAnalysis />} />
        <Route path="/community-vouching" element={<CommunityVouching />} />
      </Routes>
    </Layout>
  )
}

export default App
