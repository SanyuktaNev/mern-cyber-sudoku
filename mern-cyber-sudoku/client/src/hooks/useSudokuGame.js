import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';

const EMPTY_BOARD = Array(9).fill(null).map(() => Array(9).fill(0));

export function useSudokuGame() {
  const { user, token } = useAuth();
  
  const [board, setBoard] = useState(EMPTY_BOARD);
  const [initialBoard, setInitialBoard] = useState(EMPTY_BOARD);
  const [solutionBoard, setSolutionBoard] = useState(EMPTY_BOARD);
  const [notes, setNotes] = useState({});
  const [isNotesMode, setIsNotesMode] = useState(false);
  const [difficulty, setDifficulty] = useState('Medium');
  const [timer, setTimer] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  
  const [history, setHistory] = useState([]);
  const [historyIndex, setHistoryIndex] = useState(-1);

  // Timer logic
  useEffect(() => {
    let interval;
    if (isPlaying) {
      interval = setInterval(() => {
        setTimer(t => t + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isPlaying]);

  // Push state to history
  const pushHistory = useCallback((newBoard, newNotes) => {
    const newState = {
      board: JSON.parse(JSON.stringify(newBoard)),
      notes: JSON.parse(JSON.stringify(newNotes))
    };
    
    setHistory(prev => {
      const newHistory = prev.slice(0, historyIndex + 1);
      newHistory.push(newState);
      return newHistory;
    });
    setHistoryIndex(prev => prev + 1);
  }, [historyIndex]);

  const handleCellChange = (r, c, val) => {
    if (initialBoard[r][c] !== 0) return; // Cannot edit initial cells

    if (isNotesMode) {
      if (val === 0) return; // Ignore clear in notes mode via generic input, or handle it?
      const key = `${r},${c}`;
      const newNotes = { ...notes };
      if (!newNotes[key]) newNotes[key] = [];
      
      if (newNotes[key].includes(val)) {
        newNotes[key] = newNotes[key].filter(n => n !== val);
        if (newNotes[key].length === 0) delete newNotes[key];
      } else {
        newNotes[key] = [...newNotes[key], val].sort();
      }
      setNotes(newNotes);
      pushHistory(board, newNotes);
    } else {
      const newBoard = JSON.parse(JSON.stringify(board));
      newBoard[r][c] = val;
      
      const newNotes = { ...notes };
      delete newNotes[`${r},${c}`]; // Clear notes if a main number is placed
      
      setBoard(newBoard);
      setNotes(newNotes);
      pushHistory(newBoard, newNotes);
    }
  };

  const undo = () => {
    if (historyIndex > 0) {
      const prevIndex = historyIndex - 1;
      setHistoryIndex(prevIndex);
      setBoard(history[prevIndex].board);
      setNotes(history[prevIndex].notes);
    } else if (historyIndex === 0) {
      setHistoryIndex(-1);
      setBoard(initialBoard);
      setNotes({});
    }
  };

  const redo = () => {
    if (historyIndex < history.length - 1) {
      const nextIndex = historyIndex + 1;
      setHistoryIndex(nextIndex);
      setBoard(history[nextIndex].board);
      setNotes(history[nextIndex].notes);
    }
  };

  const getHint = () => {
    if (!solutionBoard || solutionBoard.length !== 9 || solutionBoard[0][0] === 0) return;
    
    // Find an empty cell or incorrect cell
    let targetR = -1;
    let targetC = -1;
    
    for (let r = 0; r < 9; r++) {
      for (let c = 0; c < 9; c++) {
        if (board[r][c] === 0 || (board[r][c] !== solutionBoard[r][c] && initialBoard[r][c] === 0)) {
          targetR = r;
          targetC = c;
          break;
        }
      }
      if (targetR !== -1) break;
    }
    
    if (targetR !== -1) {
      handleCellChange(targetR, targetC, solutionBoard[targetR][targetC]);
    }
  };

  const loadGame = async () => {
    if (!token) return false;
    try {
      const res = await fetch('http://localhost:5000/api/game/load', {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success && data.data) {
        setDifficulty(data.data.difficulty);
        setInitialBoard(JSON.parse(data.data.initialBoard));
        setBoard(JSON.parse(data.data.currentBoard));
        setSolutionBoard(data.data.solutionBoard ? JSON.parse(data.data.solutionBoard) : EMPTY_BOARD);
        setNotes(JSON.parse(data.data.notes));
        setTimer(data.data.timer);
        
        try {
          const parsedHistory = JSON.parse(data.data.history);
          setHistory(parsedHistory);
          setHistoryIndex(parsedHistory.length - 1);
        } catch(e) {}
        
        setIsPlaying(true);
        return true;
      }
    } catch (e) {
      console.error('Failed to load game');
    }
    return false;
  };

  const saveGame = useCallback(async () => {
    if (!token || initialBoard === EMPTY_BOARD) return;
    try {
      await fetch('http://localhost:5000/api/game/save', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}` 
        },
        body: JSON.stringify({
          difficulty,
          initialBoard: JSON.stringify(initialBoard),
          currentBoard: JSON.stringify(board),
          solutionBoard: JSON.stringify(solutionBoard),
          notes: JSON.stringify(notes),
          timer,
          history: JSON.stringify(history)
        })
      });
    } catch (e) {
      console.error('Failed to save game');
    }
  }, [token, difficulty, initialBoard, board, solutionBoard, notes, timer, history]);

  // Debounced Auto-save
  useEffect(() => {
    if (!isPlaying) return;
    const timeout = setTimeout(() => {
      saveGame();
    }, 2000);
    return () => clearTimeout(timeout);
  }, [board, notes, timer, isPlaying, saveGame]);

  return {
    board, setBoard,
    initialBoard, setInitialBoard,
    solutionBoard, setSolutionBoard,
    notes, setNotes,
    isNotesMode, setIsNotesMode,
    difficulty, setDifficulty,
    timer, setTimer,
    isPlaying, setIsPlaying,
    historyIndex, historyLength: history.length,
    handleCellChange, undo, redo, getHint,
    loadGame, saveGame
  };
}
