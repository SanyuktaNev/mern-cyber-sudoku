import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Link, useNavigate } from 'react-router-dom';
import Lab from './pages/Lab';
import Archive from './pages/Archive';
import Auth from './pages/Auth';
import Dashboard from './pages/Dashboard';
import Leaderboard from './pages/Leaderboard';
import { AuthProvider, useAuth } from './context/AuthContext';
import './index.css';

function NavLinks() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <>
      <Link to="/" style={linkStyle}>The Lab</Link>
      <Link to="/leaderboard" style={linkStyle}>Leaderboard</Link>
      <Link to="/archive" style={linkStyle}>The Archive</Link>
      {user ? (
        <>
          <Link to="/dashboard" style={linkStyle}>Dashboard</Link>
          <button onClick={handleLogout} style={linkStyle} className="text-btn">Logout</button>
        </>
      ) : (
        <Link to="/auth" style={{ ...linkStyle, color: 'var(--color-neon-pink)' }}>Login</Link>
      )}
    </>
  );
}

function Layout({ children }) {
  const [isLightMode, setIsLightMode] = useState(() => {
    return localStorage.getItem('isLightMode') === 'true';
  });

  useEffect(() => {
    localStorage.setItem('isLightMode', isLightMode);
    if (isLightMode) {
      document.body.classList.add('light-mode');
    } else {
      document.body.classList.remove('light-mode');
    }
  }, [isLightMode]);

  return (
    <>
      <header className="header">
        <div className="logo-container">
          <div className="logo-circle"></div>
          <div className="logo-text">SUDOKU<span>.DAA</span></div>
        </div>
        <nav style={{ display: 'flex', gap: '20px', alignItems: 'center' }}>
          <NavLinks />
          <button 
            onClick={() => setIsLightMode(!isLightMode)}
            style={{
              background: 'transparent',
              border: '1px solid var(--color-neon-pink)',
              color: 'var(--color-neon-pink)',
              padding: '5px 10px',
              borderRadius: '4px',
              cursor: 'pointer',
              fontWeight: 'bold'
            }}
          >
            {isLightMode ? 'Dark Mode' : 'Light Mode'}
          </button>
        </nav>
      </header>
      {children}
    </>
  );
}

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Layout>
          <Routes>
            <Route path="/" element={<Lab />} />
            <Route path="/archive" element={<Archive />} />
            <Route path="/auth" element={<Auth />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/leaderboard" element={<Leaderboard />} />
          </Routes>
        </Layout>
      </BrowserRouter>
    </AuthProvider>
  );
}

const linkStyle = {
  color: 'var(--color-warm-cream)', 
  textDecoration: 'none', 
  fontWeight: 600,
  background: 'none',
  border: 'none',
  cursor: 'pointer',
  fontSize: '1rem'
};

export default App;
