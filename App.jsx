import { useState } from 'react'
import './App.css'
import Auth from './components/Auth'
import Sidebar from './components/Sidebar'
import Dashboard from './components/Dashboard'
import SpareParts from './components/SpareParts'
import Billing from './components/Billing'
import Workshop from './components/Workshop'
import Customers from './components/Customers'
import Reports from './components/Reports'
import Settings from './components/Settings'

function App() {
  // Logged in user (kept in localStorage so refresh does not logout)
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('user')
      return saved ? JSON.parse(saved) : null
    } catch {
      return null
    }
  })

  // Which screen is open
  const [page, setPage] = useState('dashboard')

  const handleLogin = (data) => {
    if (data?.token) {
      localStorage.setItem('token', data.token)
    }
    const nextUser = data?.user || data
    localStorage.setItem('user', JSON.stringify(nextUser))
    setUser(nextUser)
    setPage('dashboard')
  }

  const handleUserUpdate = (updatedUser) => {
    localStorage.setItem('user', JSON.stringify(updatedUser))
    setUser(updatedUser)
  }

  const handleLogout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    setUser(null)
    setPage('dashboard')
  }

  if (!user) {
    return <Auth onLogin={handleLogin} />
  }

  return (
    <div className="layout">
      <Sidebar page={page} setPage={setPage} user={user} onLogout={handleLogout} />

      <main className="content">
        {page === 'dashboard' && <Dashboard user={user} />}
        {page === 'parts' && <SpareParts user={user} />}
        {page === 'billing' && <Billing user={user} />}
        {page === 'workshop' && <Workshop user={user} />}
        {page === 'customers' && <Customers user={user} />}
        {page === 'reports' && <Reports user={user} />}
        {page === 'settings' && <Settings user={user} onUserUpdate={handleUserUpdate} />}
      </main>
    </div>
  )
}

export default App