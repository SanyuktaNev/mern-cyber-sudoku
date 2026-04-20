import React from 'react';
import { Play, Pause, RotateCcw, RotateCw, Pencil, Lightbulb } from 'lucide-react';

export default function ControlPanel({
  difficulty, setDifficulty, speed, setSpeed, 
  onGenerate, onSolve, onInstantSolve, onClear, onStop, onPauseResume, isPausedVisual, onSave, 
  isRunning, canSave, statusText,
  timer, isPlaying, setIsPlaying,
  isNotesMode, setIsNotesMode,
  undo, redo, canUndo, canRedo, getHint
}) {
  
  const formatTime = (seconds) => {
    const m = Math.floor(seconds / 60).toString().padStart(2, '0');
    const s = (seconds % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      
      {/* Status & Timer */}
      <div className="control-group" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <span className="control-label">Status</span>
          <div style={{ color: 'var(--color-neon-pink)', fontWeight: 'bold', fontSize: '1.1rem' }}>
            {statusText}
          </div>
        </div>
        <div style={{ textAlign: 'right' }}>
          <span className="control-label">Time</span>
          <div style={{ color: 'var(--color-warm-cream)', fontWeight: 'bold', fontSize: '1.4rem', display: 'flex', alignItems: 'center', gap: '10px' }}>
            {formatTime(timer)}
            <button 
              onClick={() => setIsPlaying(!isPlaying)}
              style={{ background: 'transparent', border: 'none', color: 'var(--color-neon-pink)', cursor: 'pointer', padding: 0 }}
              disabled={isRunning || timer === 0}
            >
              {isPlaying ? <Pause size={20} /> : <Play size={20} />}
            </button>
          </div>
        </div>
      </div>

      {/* Gameplay Tools */}
      <div className="control-group" style={{ display: 'flex', gap: '10px', justifyContent: 'space-between' }}>
        <button 
          className={`icon-btn ${isNotesMode ? 'active' : ''}`} 
          onClick={() => setIsNotesMode(!isNotesMode)}
          title="Toggle Notes (Pencil Mode)"
          disabled={isRunning}
        >
          <Pencil size={20} />
          <span>Notes</span>
        </button>
        <button className="icon-btn" onClick={undo} disabled={!canUndo || isRunning} title="Undo">
          <RotateCcw size={20} />
          <span>Undo</span>
        </button>
        <button className="icon-btn" onClick={redo} disabled={!canRedo || isRunning} title="Redo">
          <RotateCw size={20} />
          <span>Redo</span>
        </button>
        <button className="icon-btn" onClick={getHint} disabled={isRunning} title="Get Hint">
          <Lightbulb size={20} />
          <span>Hint</span>
        </button>
      </div>

      <div className="control-group">
        <span className="control-label">Difficulty</span>
        <div className="difficulty-selector">
          {['Easy', 'Medium', 'Hard'].map(d => (
            <button 
              key={d}
              className={`difficulty-btn ${difficulty === d ? 'selected' : ''}`}
              onClick={() => setDifficulty(d)}
              disabled={isRunning}
            >
              {d}
            </button>
          ))}
        </div>
      </div>

      <div className="control-group">
        <span className="control-label">Visualization Speed (Delay: {speed}ms)</span>
        <input 
          type="range" 
          min="0" max="200" step="5"
          value={speed}
          onChange={(e) => setSpeed(Number(e.target.value))}
        />
      </div>

      <div className="control-group" style={{ gap: '15px', marginTop: '10px' }}>
        <div style={{ display: 'flex', gap: '10px' }}>
          <button className="nocturn-btn" onClick={onGenerate} disabled={isRunning} style={{ flex: 1 }}>
            New Game
          </button>
          <button className="nocturn-btn" onClick={onClear} disabled={isRunning} style={{ flex: 1, borderColor: 'var(--color-red)', color: 'var(--color-red)' }}>
            Clear Board
          </button>
        </div>
        <div style={{ display: 'flex', gap: '10px' }}>
          <button className="nocturn-btn" onClick={onSolve} disabled={isRunning} style={{ flex: 1, padding: '10px 5px', fontSize: '12px' }}>
            Solve visually
          </button>
          <button className="nocturn-btn" onClick={onInstantSolve} disabled={isRunning} style={{ flex: 1, padding: '10px 5px', fontSize: '12px', borderColor: 'var(--color-warm-cream)', color: 'var(--color-warm-cream)' }}>
            Solve this
          </button>
          {isRunning && (
            <>
              <button className="nocturn-btn" onClick={onPauseResume} style={{ flex: 1, padding: '10px 5px', fontSize: '12px', borderColor: 'var(--color-warm-cream)', color: 'var(--color-warm-cream)' }}>
                {isPausedVisual ? 'Resume' : 'Pause'}
              </button>
              <button className="nocturn-btn" onClick={onStop} style={{ flex: 1, padding: '10px 5px', fontSize: '12px', borderColor: 'var(--color-red)', color: 'var(--color-red)' }}>
                Stop
              </button>
            </>
          )}
        </div>
        {canSave && (
          <button className="nocturn-btn" onClick={onSave} disabled={isRunning} style={{ borderColor: 'var(--color-warm-cream)', color: 'var(--color-warm-cream)' }}>
            Save to Archive
          </button>
        )}
      </div>

    </div>
  );
}
