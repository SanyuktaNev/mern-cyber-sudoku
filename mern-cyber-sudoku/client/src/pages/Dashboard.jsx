import React from 'react';
import { useAuth } from '../context/AuthContext';

export default function Dashboard() {
  const { user } = useAuth();

  if (!user) {
    return <main className="main-layout" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
      <h2 style={{ color: 'var(--color-warm-cream)' }}>Please login to view your dashboard.</h2>
    </main>;
  }

  const { stats } = user;

  const formatTime = (seconds) => {
    if (seconds === null || seconds === undefined) return 'N/A';
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}m ${s}s`;
  };

  return (
    <main className="main-layout" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '40px' }}>
      <h1 style={{ color: 'var(--color-neon-pink)', marginBottom: '40px' }}>{user.username}'s Dashboard</h1>
      
      <div style={{ display: 'flex', gap: '30px', flexWrap: 'wrap', justifyContent: 'center' }}>
        <div className="stat-card" style={cardStyle}>
          <h3>Total Games Played</h3>
          <p style={statStyle}>{stats?.gamesPlayed || 0}</p>
        </div>
        <div className="stat-card" style={cardStyle}>
          <h3>Games Won</h3>
          <p style={statStyle}>{stats?.gamesWon || 0}</p>
        </div>
      </div>

      <h2 style={{ color: 'var(--color-warm-cream)', marginTop: '50px', marginBottom: '20px' }}>Best Times</h2>
      <div style={{ display: 'flex', gap: '30px', flexWrap: 'wrap', justifyContent: 'center' }}>
        <div className="stat-card" style={cardStyle}>
          <h3>Easy</h3>
          <p style={statStyle}>{formatTime(stats?.bestTimes?.Easy)}</p>
        </div>
        <div className="stat-card" style={cardStyle}>
          <h3>Medium</h3>
          <p style={statStyle}>{formatTime(stats?.bestTimes?.Medium)}</p>
        </div>
        <div className="stat-card" style={cardStyle}>
          <h3>Hard</h3>
          <p style={statStyle}>{formatTime(stats?.bestTimes?.Hard)}</p>
        </div>
      </div>
    </main>
  );
}

const cardStyle = {
  background: 'var(--color-dark-purple)',
  border: '1px solid rgba(255, 42, 109, 0.3)',
  padding: '20px 40px',
  borderRadius: '12px',
  textAlign: 'center',
  minWidth: '200px'
};

const statStyle = {
  fontSize: '2.5rem',
  fontWeight: 'bold',
  color: 'var(--color-neon-pink)',
  margin: '10px 0 0 0'
};
