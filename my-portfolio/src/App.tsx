import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import HomePage from '@/pages/HomePage'
import ProjectPage from '@/pages/ProjectPage'
import { ScrollToTop } from '@/components'

export default function App() {
  return (
    <Router>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/projects/:slug" element={<ProjectPage />} />
        {/* Catch all redirect to home */}
        <Route path="*" element={<HomePage />} />
      </Routes>
    </Router>
  )
}
