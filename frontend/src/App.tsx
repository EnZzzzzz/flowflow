import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import NavBar from './components/NavBar'
import DashboardPage from './pages/DashboardPage'
import EditorPage from './pages/EditorPage'
import QueuePage from './pages/QueuePage'
import NodeLibraryPage from './pages/NodeLibraryPage'

export default function App() {
  return (
    <BrowserRouter>
      <NavBar />
      {/* Non-editor pages need top offset for the fixed NavBar */}
      <div className="pt-[var(--toolbar-height)]">
        <Routes>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/editor/:workflowId?" element={<EditorPage />} />
          <Route path="/nodes" element={<NodeLibraryPage />} />
          <Route path="/queue" element={<QueuePage />} />
        </Routes>
      </div>
    </BrowserRouter>
  )
}
