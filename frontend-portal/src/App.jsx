import { useState } from 'react'
import './index.css'
import Sidebar from './components/Sidebar'
import Dashboard    from './pages/Dashboard'
import Internships  from './pages/Internships'
import Students     from './pages/Students'
import Applications from './pages/Applications'
import Matching     from './pages/Matching'
import { ToastProvider } from './hooks/useToast'

const PAGES = {
  dashboard:    Dashboard,
  internships:  Internships,
  students:     Students,
  applications: Applications,
  matching:     Matching,
}

export default function App() {
  const [page, setPage] = useState('dashboard')
  const PageComponent = PAGES[page] || Dashboard

  return (
    <ToastProvider>
      <div className="app">
        <Sidebar page={page} setPage={setPage} />
        <main className="main-content">
          <PageComponent setPage={setPage} />
        </main>
      </div>
    </ToastProvider>
  )
}
