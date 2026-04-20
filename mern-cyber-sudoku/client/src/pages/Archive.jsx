import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

export default function Archive() {
  const [puzzles, setPuzzles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState(null);

  useEffect(() => {
    fetch('http://localhost:5000/api/puzzles')
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          setPuzzles(data.data);
        }
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const toggleSolution = (id) => {
    setExpandedId(prev => (prev === id ? null : id));
  };

  return (
    <div style={{ padding: '20px' }}>
      <h1 style={{ color: 'var(--color-neon-pink)', marginBottom: '20px', marginLeft: '20px' }}>The Archive</h1>
      
      {loading ? (
        <div style={{ padding: '20px', color: 'var(--color-warm-cream-dim)' }}>Loading Data Crystals...</div>
      ) : puzzles.length === 0 ? (
        <div style={{ padding: '20px', color: 'var(--color-warm-cream-dim)' }}>No puzzles found in the archive.</div>
      ) : (
        <div className="archive-grid">
          {puzzles.map(p => {
            const problemBoard = JSON.parse(p.problem_grid);
            const solutionBoard = JSON.parse(p.solution_grid);
            const isShowingSolution = expandedId === p.id;
            const currentBoard = isShowingSolution ? solutionBoard : problemBoard;

            return (
              <div key={p.id} className="archive-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <h3 style={{ color: 'var(--color-neon-pink)' }}>{p.difficulty}</h3>
                  <span style={{ fontSize: '12px', color: 'var(--color-warm-cream-dim)' }}>
                    {new Date(p.created_at).toLocaleDateString()}
                  </span>
                </div>
                
                <div style={{ textAlign: 'center', fontSize: '12px', color: 'var(--color-warm-cream-dim)' }}>
                  Click grid to view {isShowingSolution ? 'Problem' : 'Solution'}
                </div>

                <div 
                  className="archive-grid-preview" 
                  onClick={() => toggleSolution(p.id)}
                  style={{
                    borderColor: isShowingSolution ? 'var(--color-neon-pink)' : 'var(--color-warm-cream)'
                  }}
                >
                  {currentBoard.map((row, r) => (
                    <div key={`row-${r}`} className="preview-row" style={{ display: 'contents' }}>
                      {row.map((val, c) => {
                        const isOriginalClue = problemBoard[r][c] !== 0;
                        let cellColor = 'var(--color-warm-cream)';
                        if (isShowingSolution && !isOriginalClue) {
                          cellColor = 'var(--color-neon-pink)';
                        }

                        return (
                          <div key={`cell-${r}-${c}`} className="preview-cell" style={{ color: cellColor }}>
                            {val === 0 ? '' : val}
                          </div>
                        );
                      })}
                    </div>
                  ))}
                </div>
                
                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 'auto', alignItems: 'center' }}>
                  <span style={{ color: 'var(--color-warm-cream-dim)', fontSize: '14px' }}>
                    Empty: {p.empty_boxes}
                  </span>
                  <Link 
                    to="/" 
                    state={{ problem_grid: p.problem_grid }}
                    style={{ 
                      color: 'var(--color-deep-teal)', 
                      background: 'var(--color-neon-pink)', 
                      padding: '8px 15px', 
                      borderRadius: '4px',
                      textDecoration: 'none',
                      fontWeight: 'bold',
                      fontSize: '14px'
                    }}
                  >
                    Load to Lab
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
