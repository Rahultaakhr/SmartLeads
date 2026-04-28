// src/components/Navbar.jsx
import { Link } from 'react-router-dom'
import { signOut } from 'firebase/auth'
import { auth } from '../utils/firebase'
import { useAuth } from '../hooks/useAuth'

export default function Navbar() {
  const { user } = useAuth()

  const handleLogout = async () => {
    await signOut(auth)
    window.location.href = '/'
  }

  return (
    <nav className="navbar">
      <div className="nav-brand">⚡ SmartLeads</div>
      <div className="nav-links">
        {user ? (
          <>
            <span style={{ fontSize: 13, color: 'var(--gray-500)' }}>
              👤 {user.email}
            </span>
            <Link to="/dashboard">Dashboard</Link>
            <button
              className="btn btn-danger"
              style={{ padding: '6px 14px', fontSize: 13 }}
              onClick={handleLogout}
            >
              Logout
            </button>
          </>
        ) : (
          <>
            <Link to="/">Home</Link>
            <Link to="/login">Admin Login</Link>
          </>
        )}
      </div>
    </nav>
  )
}
