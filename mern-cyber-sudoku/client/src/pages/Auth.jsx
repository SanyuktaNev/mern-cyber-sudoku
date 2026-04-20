import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

export default function Auth() {
  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  
  const { login, register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    let res;
    if (isLogin) {
      res = await login(email, password);
    } else {
      res = await register(username, email, password);
    }

    if (res.success) {
      navigate('/');
    } else {
      setError(res.error);
    }
  };

  return (
    <main className="main-layout" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
      <div className="auth-card" style={{ 
        width: '100%', maxWidth: '400px', padding: '30px', 
        background: 'var(--color-dark-purple)', borderRadius: '12px',
        border: '1px solid rgba(255, 42, 109, 0.3)'
      }}>
        <h2 style={{ color: 'var(--color-neon-pink)', marginBottom: '20px', textAlign: 'center' }}>
          {isLogin ? 'Login to The Lab' : 'Join The Lab'}
        </h2>
        
        {error && <div style={{ color: '#ff4d4d', marginBottom: '15px', textAlign: 'center' }}>{error}</div>}
        
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
          {!isLogin && (
            <input 
              type="text" 
              placeholder="Username" 
              value={username} 
              onChange={e => setUsername(e.target.value)}
              required
              className="auth-input"
              style={inputStyle}
            />
          )}
          <input 
            type="email" 
            placeholder="Email" 
            value={email} 
            onChange={e => setEmail(e.target.value)}
            required
            className="auth-input"
            style={inputStyle}
          />
          <input 
            type="password" 
            placeholder="Password" 
            value={password} 
            onChange={e => setPassword(e.target.value)}
            required
            className="auth-input"
            style={inputStyle}
          />
          
          <button type="submit" className="nocturn-btn" style={{ marginTop: '10px' }}>
            {isLogin ? 'Login' : 'Register'}
          </button>
        </form>
        
        <p style={{ color: 'var(--color-warm-cream)', marginTop: '20px', textAlign: 'center', fontSize: '0.9rem' }}>
          {isLogin ? "Don't have an account? " : "Already have an account? "}
          <span 
            style={{ color: 'var(--color-neon-pink)', cursor: 'pointer', fontWeight: 'bold' }}
            onClick={() => setIsLogin(!isLogin)}
          >
            {isLogin ? 'Register' : 'Login'}
          </span>
        </p>
      </div>
    </main>
  );
}

const inputStyle = {
  width: '100%',
  padding: '12px',
  borderRadius: '6px',
  border: '1px solid rgba(255, 255, 255, 0.2)',
  background: 'rgba(0,0,0,0.2)',
  color: 'var(--color-warm-cream)',
  fontSize: '1rem',
  outline: 'none'
};
