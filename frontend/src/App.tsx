import { Routes, Route } from 'react-router-dom'
import Dashboard from './pages/Dashboard'
import SchemeSelector from './pages/SchemeSelector'
import NavHistory from './pages/NavHistory'
import Layout from './components/Layout'

function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/schemes" element={<SchemeSelector />} />
        <Route path="/history/:schemeCode" element={<NavHistory />} />
      </Routes>
    </Layout>
  )
}

export default App