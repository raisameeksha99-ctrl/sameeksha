import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import HomePage from '@/pages/HomePage'
import ProjectPage from '@/pages/ProjectPage'
import RadiologyFullscreenPrototype from '@/pages/RadiologyFullscreenPrototype'
import FurnitFullscreenPrototype from '@/pages/FurnitFullscreenPrototype'
import FinFlowFullscreenPrototype from '@/pages/FinFlowFullscreenPrototype'
import { ScrollToTop } from '@/components'

export default function App() {
  return (
    <Router>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/projects/radiology/prototype" element={<RadiologyFullscreenPrototype />} />
        <Route path="/projects/furnit/prototype" element={<FurnitFullscreenPrototype />} />
        <Route path="/projects/finflow/prototype" element={<FinFlowFullscreenPrototype />} />
        <Route path="/projects/:slug" element={<ProjectPage />} />
        {/* Catch all redirect to home */}
        <Route path="*" element={<HomePage />} />
      </Routes>
    </Router>
  )
}
