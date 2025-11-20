import { Routes, Route } from 'react-router-dom'
import { Layout } from './components/Layout'
import { Dashboard } from './pages/Dashboard'
import { ComprehensiveAnalysis } from './pages/ComprehensiveAnalysis'
import { Reputation } from './pages/Reputation'
import { SybildDetection } from './pages/SybilDetection'
import { Slashing } from './pages/Slashing'
import { ZKProofs } from './pages/ZKProofs'
import { Staking } from './pages/Staking'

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
      </Routes>
    </Layout>
  )
}

export default App
