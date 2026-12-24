import { BrowserRouter, Routes, Route, NavLink, Navigate } from 'react-router-dom'
import './App.css'

function Placeholder({ title, description }: { title: string; description?: string }) {
  return (
    <div className="placeholder">
      <h2>{title}</h2>
      <p>{description ?? 'Coming soon'}</p>
    </div>
  )
}

function BottomNav() {
  return (
    <nav className="bottom-nav" aria-label="Main navigation">
      <NavLink to="/discover" className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}>
        <svg viewBox="0 0 24 24">
          <circle cx="12" cy="12" r="10" />
          <polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76" />
        </svg>
        Discover
      </NavLink>
      <NavLink to="/chats" className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}>
        <svg viewBox="0 0 24 24">
          <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
        </svg>
        Chats
      </NavLink>
      <NavLink to="/profile" className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}>
        <svg viewBox="0 0 24 24">
          <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
          <circle cx="12" cy="7" r="4" />
        </svg>
        Profile
      </NavLink>
      <NavLink to="/more" className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}>
        <svg viewBox="0 0 24 24">
          <circle cx="12" cy="12" r="1" />
          <circle cx="19" cy="12" r="1" />
          <circle cx="5" cy="12" r="1" />
        </svg>
        More
      </NavLink>
    </nav>
  )
}

function App() {
  return (
    <BrowserRouter>
      <div className="app-shell">
        <header className="app-header">
          <h1 className="logo">Vibes</h1>
        </header>
        <main className="app-content">
          <Routes>
            <Route path="/" element={<Navigate to="/chats" replace />} />
            <Route
              path="/discover"
              element={<Placeholder title="Discover" description="Find new personas nearby" />}
            />
            <Route
              path="/chats"
              element={<Placeholder title="Chats" description="Your conversations" />}
            />
            <Route
              path="/profile"
              element={<Placeholder title="Profile" description="Your profile and settings" />}
            />
            <Route
              path="/more"
              element={<Placeholder title="More" description="Additional options" />}
            />
          </Routes>
        </main>
        <BottomNav />
      </div>
    </BrowserRouter>
  )
}

export default App
