import React, { useState } from 'react';

export default function SudokuGrid({ board, initialBoard, currentCell, conflictCell, onCellChange, notes = {}, isNotesMode = false }) {
  const [selectedCell, setSelectedCell] = useState(null);

  if (!board || board.length !== 9) return null;

  const handleInputChange = (r, c, e) => {
    let val = e.target.value;
    if (val === '') {
      onCellChange(r, c, 0);
      return;
    }
    val = parseInt(val.slice(-1)); 
    if (val >= 1 && val <= 9) {
      onCellChange(r, c, val);
    }
  };

  const handleCellClick = (r, c) => {
    setSelectedCell({ r, c });
  };

  // Determine highlight conditions
  const selectedValue = selectedCell && board[selectedCell.r][selectedCell.c] !== 0 
    ? board[selectedCell.r][selectedCell.c] 
    : null;

  return (
    <div className="sudoku-grid" onMouseLeave={() => setSelectedCell(null)}>
      {board.map((row, r) => (
        <div key={`row-${r}`} className="sudoku-row" style={{ display: 'contents' }}>
          {row.map((val, c) => {
            const isInitial = initialBoard && initialBoard[r] && initialBoard[r][c] !== 0;
            const isActive = currentCell?.r === r && currentCell?.c === c;
            const isConflict = conflictCell?.r === r && conflictCell?.c === c;
            const isSelected = selectedCell?.r === r && selectedCell?.c === c;
            
            // Highlights
            const isRelatedGroup = selectedCell && (selectedCell.r === r || selectedCell.c === c || 
              (Math.floor(selectedCell.r / 3) === Math.floor(r / 3) && Math.floor(selectedCell.c / 3) === Math.floor(c / 3)));
            const isSameNumber = selectedValue && val === selectedValue;

            let className = 'sudoku-cell';
            if (isInitial) className += ' fixed';
            else if (isActive) className += ' active';
            else if (isConflict) className += ' conflict';
            else if (val !== 0) className += ' confirmed';
            
            if (isSelected) className += ' selected';
            else if (isSameNumber) className += ' highlight-same';
            else if (isRelatedGroup) className += ' highlight-group';

            const cellNotes = notes[`${r},${c}`] || [];

            return (
              <div 
                key={`cell-${r}-${c}`} 
                className={className}
                onClick={() => handleCellClick(r, c)}
              >
                {isInitial ? (
                  val
                ) : val !== 0 ? (
                  <input
                    type="text"
                    value={val}
                    onChange={(e) => handleInputChange(r, c, e)}
                    style={inputStyle}
                  />
                ) : (
                  <>
                    <input
                      type="text"
                      value=""
                      onChange={(e) => handleInputChange(r, c, e)}
                      style={{ ...inputStyle, zIndex: 2, position: 'absolute', top: 0, left: 0, background: isNotesMode ? 'rgba(255, 255, 255, 0.1)' : 'transparent' }}
                      title={isNotesMode ? "Notes Mode Active" : ""}
                    />
                    {cellNotes.length > 0 && (
                      <div className="notes-grid">
                        {[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => (
                          <div key={n} className="note-num">
                            {cellNotes.includes(n) ? n : ''}
                          </div>
                        ))}
                      </div>
                    )}
                  </>
                )}
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
}

const inputStyle = {
  width: '100%',
  height: '100%',
  background: 'transparent',
  border: 'none',
  color: 'inherit',
  textAlign: 'center',
  fontSize: 'inherit',
  fontWeight: 'inherit',
  outline: 'none',
  cursor: 'text'
};
