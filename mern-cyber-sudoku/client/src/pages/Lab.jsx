import React, { useState, useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import SudokuGrid from '../components/SudokuGrid';
import ControlPanel from '../components/ControlPanel';
import { useSudokuGame } from '../hooks/useSudokuGame';
import { useAuth } from '../context/AuthContext';

const EMPTY_BOARD = Array(9).fill(null).map(() => Array(9).fill(0));

export default function Lab() {
  const location = useLocation();
  const { user, token } = useAuth();
  
  const {
    board, setBoard,
    initialBoard, setInitialBoard,
    solutionBoard, setSolutionBoard,
    notes, setNotes,
    isNotesMode, setIsNotesMode,
    difficulty, setDifficulty,
    timer, setTimer,
    isPlaying, setIsPlaying,
    historyIndex, historyLength,
    handleCellChange, undo, redo, getHint,
    loadGame, saveGame
  } = useSudokuGame();

  const [currentCell, setCurrentCell] = useState(undefined);
  const [conflictCell, setConflictCell] = useState(undefined);
  const [speed, setSpeed] = useState(50);
  const [isRunning, setIsRunning] = useState(false);
  const [isPausedVisual, setIsPausedVisual] = useState(false);
  const [statusText, setStatusText] = useState('Idle');
  
  const workerRef = useRef(null);

  useEffect(() => {
    // Attempt to load auto-save on mount if logged in
    if (token) {
      loadGame().then(loaded => {
        if (loaded) setStatusText('Game loaded from save.');
      });
    }
  }, [token]); // Run once when token becomes available

  useEffect(() => {
    // Check if we arrived from Archive with a puzzle to load
    if (location.state && location.state.problem_grid) {
      try {
        const loadedBoard = JSON.parse(location.state.problem_grid);
        setBoard(loadedBoard);
        setInitialBoard(loadedBoard);
        setSolutionBoard(JSON.parse(location.state.solution_grid || '[]'));
        setNotes({});
        setTimer(0);
        setIsPlaying(true);
        setStatusText('Puzzle Loaded from Archive!');
      } catch (e) {
        console.error("Failed to parse loaded board", e);
      }
      window.history.replaceState({}, document.title);
    }
  }, [location, setBoard, setInitialBoard, setSolutionBoard, setNotes, setTimer, setIsPlaying]);

  const setupWorker = (worker) => {
    worker.onmessage = (e) => {
      const { type, payload } = e.data;
      if (type === 'STATE_UPDATE') {
        if (payload.board) setBoard(payload.board);
        setCurrentCell(payload.currentCell);
        setConflictCell(payload.conflictCell);
      } else if (type === 'DONE') {
        if (payload.board) {
          setBoard(payload.board);
          if (payload.solutionBoard) {
            setInitialBoard(payload.board); 
            setSolutionBoard(payload.solutionBoard);
            setTimer(0);
            setNotes({});
            setIsPlaying(true);
          }
        }
        setCurrentCell(undefined);
        setConflictCell(undefined);
        setIsRunning(false);
        setIsPausedVisual(false);
        setStatusText('Done!');
      } else if (type === 'ERROR') {
        setStatusText(`Error: ${payload}`);
        setIsRunning(false);
        setIsPausedVisual(false);
      }
    };
  };

  useEffect(() => {
    workerRef.current = new Worker(new URL('../workers/sudokuWorker.js', import.meta.url), { type: 'module' });
    setupWorker(workerRef.current);

    return () => workerRef.current?.terminate();
  }, [setBoard, setInitialBoard, setSolutionBoard, setTimer, setNotes, setIsPlaying]);

  const handleStop = () => {
    if (workerRef.current) workerRef.current.terminate();
    workerRef.current = new Worker(new URL('../workers/sudokuWorker.js', import.meta.url), { type: 'module' });
    setupWorker(workerRef.current);
    workerRef.current.postMessage({ action: 'SET_SPEED', payload: { speed } });
    setIsRunning(false);
    setIsPausedVisual(false);
    setStatusText('Stopped.');
    setCurrentCell(undefined);
    setConflictCell(undefined);
  };

  const handlePauseResumeVisual = () => {
    if (!workerRef.current || !isRunning) return;
    if (isPausedVisual) {
      workerRef.current.postMessage({ action: 'RESUME' });
      setIsPausedVisual(false);
      setStatusText(statusText.replace(' (Paused)', ''));
    } else {
      workerRef.current.postMessage({ action: 'PAUSE' });
      setIsPausedVisual(true);
      setStatusText(statusText + ' (Paused)');
    }
  };

  useEffect(() => {
    if (workerRef.current) {
      workerRef.current.postMessage({ action: 'SET_SPEED', payload: { speed } });
    }
  }, [speed]);

  // Check for win condition
  useEffect(() => {
    if (isPlaying && initialBoard !== EMPTY_BOARD) {
      const isFull = board.every(row => row.every(cell => cell !== 0));
      if (isFull) {
        // Simple check: compare to solutionBoard if available
        let won = true;
        if (solutionBoard && solutionBoard.length === 9) {
          won = board.every((row, r) => row.every((cell, c) => cell === solutionBoard[r][c]));
        }
        
        if (won) {
          setIsPlaying(false);
          setStatusText('Puzzle Solved! Great job!');
          // Send stats
          if (token) {
            fetch('http://localhost:5000/api/stats/complete', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
              body: JSON.stringify({ difficulty, time: timer })
            });
          }
        }
      }
    }
  }, [board, isPlaying, initialBoard, solutionBoard, difficulty, timer, token, setIsPlaying]);

  const handleGenerate = () => {
    if (!workerRef.current || isRunning) return;
    setIsRunning(true);
    setIsPlaying(false);
    setStatusText(`Generating ${difficulty} Puzzle...`);
    setCurrentCell(undefined);
    setConflictCell(undefined);
    setInitialBoard(EMPTY_BOARD);
    workerRef.current.postMessage({ action: 'GENERATE', payload: { difficulty } });
  };

  const handleSolve = () => {
    if (!workerRef.current || isRunning) return;
    setIsRunning(true);
    setIsPlaying(false);
    setStatusText('Solving with Backtracking...');
    workerRef.current.postMessage({ action: 'SOLVE', payload: { board } });
  };

  const handleInstantSolve = () => {
    if (!workerRef.current || isRunning) return;
    setIsRunning(true);
    setIsPlaying(false);
    setStatusText('Solving Instantly...');
    workerRef.current.postMessage({ action: 'INSTANT_SOLVE', payload: { board } });
  };

  const handleClear = () => {
    if (isRunning) return;
    setBoard(EMPTY_BOARD);
    setInitialBoard(EMPTY_BOARD);
    setSolutionBoard(EMPTY_BOARD);
    setNotes({});
    setTimer(0);
    setIsPlaying(false);
    setCurrentCell(undefined);
    setConflictCell(undefined);
    setIsPausedVisual(false);
    setStatusText('Board Cleared. Enter custom puzzle to solve!');
    if (token) {
       fetch('http://localhost:5000/api/game/clear', {
         method: 'DELETE',
         headers: { Authorization: `Bearer ${token}` }
       });
    }
  };

  const canSaveArchive = initialBoard !== EMPTY_BOARD && !isRunning;

  const handleSaveArchive = async () => {
    if (isRunning) return;
    setStatusText('Saving to Archive...');
    try {
      const emptyBoxes = board.flat().filter(x => x === 0).length;
      const res = await fetch('http://localhost:5000/api/puzzles', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: crypto.randomUUID(),
          difficulty,
          problem_grid: JSON.stringify(initialBoard),
          solution_grid: JSON.stringify(board), 
          empty_boxes: emptyBoxes
        })
      });
      if (res.ok) {
        setStatusText('Saved to Archive!');
      } else {
        setStatusText('Failed to save archive.');
      }
    } catch (e) {
      setStatusText('Failed to save archive.');
    }
  };

  return (
    <main className="main-layout">
      <div className="sidebar">
        <ControlPanel 
          difficulty={difficulty} setDifficulty={setDifficulty}
          speed={speed} setSpeed={setSpeed}
          onGenerate={handleGenerate}
          onSolve={handleSolve}
          onInstantSolve={handleInstantSolve}
          onClear={handleClear}
          onStop={handleStop}
          onPauseResume={handlePauseResumeVisual}
          isPausedVisual={isPausedVisual}
          onSave={handleSaveArchive}
          isRunning={isRunning} canSave={canSaveArchive}
          statusText={statusText}
          
          timer={timer}
          isPlaying={isPlaying}
          setIsPlaying={setIsPlaying}
          isNotesMode={isNotesMode}
          setIsNotesMode={setIsNotesMode}
          undo={undo} redo={redo}
          canUndo={historyIndex > 0}
          canRedo={historyIndex < historyLength - 1}
          getHint={getHint}
        />
      </div>
      
      <div className="center-stage">
        <SudokuGrid 
          board={board} 
          initialBoard={initialBoard}
          currentCell={currentCell}
          conflictCell={conflictCell}
          onCellChange={handleCellChange}
          notes={notes}
          isNotesMode={isNotesMode}
        />
      </div>
    </main>
  );
}
