import React, { useState, useEffect } from 'react';

export default function Leaderboard() {
  const [difficulty, setDifficulty] = useState('Medium');
  const [leaderboard, setLeaderboard] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLeaderboard();
  }, [difficulty]);

  const fetchLeaderboard = async () => {
    setLoading(true);
    try {
      const res = await fetch(`http://localhost:5000/api/leaderboard/${difficulty}`);
      const data = await res.json();
      if (data.success) {
        setLeaderboard(data.data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const formatTime = (seconds) => {
    if (seconds === null || seconds === undefined) return 'N/A';
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}m ${s}s`;
  };

  return (
    <main className="main-layout" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '40px' }}>
      <h1 style={{ color: 'var(--color-neon-pink)', marginBottom: '20px' }}>Global Leaderboard</h1>
      
      <div className="difficulty-selector" style={{ marginBottom: '40px', display: 'flex', gap: '10px' }}>
        {['Easy', 'Medium', 'Hard'].map(d => (
          <button 
            key={d}
            className={`difficulty-btn ${difficulty === d ? 'selected' : ''}`}
            onClick={() => setDifficulty(d)}
            style={{ padding: '8px 20px', borderRadius: '4px', cursor: 'pointer', border: '1px solid var(--color-neon-pink)', background: difficulty === d ? 'var(--color-neon-pink)' : 'transparent', color: difficulty === d ? 'black' : 'var(--color-neon-pink)' }}
          >
            {d}
          </button>
        ))}
      </div>

      <div style={{ width: '100%', maxWidth: '600px', background: 'var(--color-dark-purple)', borderRadius: '12px', border: '1px solid rgba(255, 42, 109, 0.3)', overflow: 'hidden' }}>
        {loading ? (
          <div style={{ padding: '40px', textAlign: 'center', color: 'var(--color-warm-cream)' }}>Loading...</div>
        ) : leaderboard.length === 0 ? (
          <div style={{ padding: '40px', textAlign: 'center', color: 'var(--color-warm-cream)' }}>No records yet for this difficulty.</div>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: 'rgba(255, 42, 109, 0.1)' }}>
                <th style={thStyle}>Rank</th>
                <th style={thStyle}>Username</th>
                <th style={thStyle}>Best Time</th>
              </tr>
            </thead>
            <tbody>
              {leaderboard.map((entry, index) => (
                <tr key={index} style={{ borderTop: '1px solid rgba(255, 255, 255, 0.1)' }}>
                  <td style={tdStyle}>#{index + 1}</td>
                  <td style={tdStyle}>{entry.username}</td>
                  <td style={tdStyle}>{formatTime(entry.time)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </main>
  );
}

const thStyle = {
  padding: '15px',
  textAlign: 'left',
  color: 'var(--color-neon-pink)',
  fontWeight: 'bold'
};

const tdStyle = {
  padding: '15px',
  color: 'var(--color-warm-cream)'
};
