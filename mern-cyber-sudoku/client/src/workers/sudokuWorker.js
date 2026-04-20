// Sudoku Worker Logic
// Handles background computation with delayed updates for visualization

let delayMs = 50;
let isPaused = false;

function sleep(ms) {
  return new Promise((resolve) => {
    const check = () => {
      if (isPaused) {
        setTimeout(check, 50);
      } else {
        setTimeout(resolve, ms);
      }
    };
    check();
  });
}

// Emits state to the main thread
function emitState(board, currentCell, conflictCell) {
  postMessage({
    type: 'STATE_UPDATE',
    payload: {
      board: JSON.parse(JSON.stringify(board)),
      currentCell,
      conflictCell,
    },
  });
}

function emitDone(board, solutionBoard) {
  postMessage({
    type: 'DONE',
    payload: {
      board: JSON.parse(JSON.stringify(board)),
      solutionBoard: solutionBoard ? JSON.parse(JSON.stringify(solutionBoard)) : undefined,
    },
  });
}

function emitError(message) {
  postMessage({ type: 'ERROR', payload: message });
}

// Core Sudoku Logic
function isSafe(board, row, col, num) {
  // Check row
  for (let x = 0; x <= 8; x++) {
    if (board[row][x] === num) return false;
  }
  // Check col
  for (let x = 0; x <= 8; x++) {
    if (board[x][col] === num) return false;
  }
  // Check 3x3 box
  const startRow = row - (row % 3);
  const startCol = col - (col % 3);
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 3; j++) {
      if (board[i + startRow][j + startCol] === num) return false;
    }
  }
  return true;
}

// ----------------------------------------
// SOLVER WITH VISUALIZATION
// ----------------------------------------
async function solveVisual(board) {
  for (let row = 0; row < 9; row++) {
    for (let col = 0; col < 9; col++) {
      if (board[row][col] === 0) {
        for (let num = 1; num <= 9; num++) {
          emitState(board, { r: row, c: col });
          await sleep(delayMs);

          if (isSafe(board, row, col, num)) {
            board[row][col] = num;
            emitState(board, { r: row, c: col });
            await sleep(delayMs);

            if (await solveVisual(board)) {
              return true;
            }

            // Backtrack
            board[row][col] = 0;
            emitState(board, undefined, { r: row, c: col });
            await sleep(delayMs);
          } else {
            // Conflict visual
            emitState(board, { r: row, c: col }, { r: row, c: col });
            await sleep(delayMs / 2);
          }
        }
        return false;
      }
    }
  }
  return true;
}

// ----------------------------------------
// GENERATOR LOGIC
// ----------------------------------------
function fillDiagonal(board) {
  for (let i = 0; i < 9; i = i + 3) {
    fillBox(board, i, i);
  }
}

function fillBox(board, rowStart, colStart) {
  let num;
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 3; j++) {
      do {
        num = Math.floor(Math.random() * 9) + 1;
      } while (!isSafeInBox(board, rowStart, colStart, num));
      board[rowStart + i][colStart + j] = num;
    }
  }
}

function isSafeInBox(board, rowStart, colStart, num) {
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 3; j++) {
      if (board[rowStart + i][colStart + j] === num) return false;
    }
  }
  return true;
}

async function fillRemaining(board, i, j) {
  if (j >= 9 && i < 8) {
    i = i + 1;
    j = 0;
  }
  if (i >= 9 && j >= 9) return true;
  if (i < 3) {
    if (j < 3) j = 3;
  } else if (i < 6) {
    if (j === Math.floor(i / 3) * 3) j = j + 3;
  } else {
    if (j === 6) {
      i = i + 1;
      j = 0;
      if (i >= 9) return true;
    }
  }

  for (let num = 1; num <= 9; num++) {
    emitState(board, { r: i, c: j });
    if (delayMs > 0) await sleep(delayMs / 2);

    if (isSafe(board, i, j, num)) {
      board[i][j] = num;
      if (await fillRemaining(board, i, j + 1)) return true;
      board[i][j] = 0;
    }
  }
  return false;
}

// Uniqueness check (fast solver, no visual delays, counts solutions)
function countSolutions(board, count) {
  if (count.val > 1) return; // Quick exit

  for (let row = 0; row < 9; row++) {
    for (let col = 0; col < 9; col++) {
      if (board[row][col] === 0) {
        for (let num = 1; num <= 9; num++) {
          if (isSafe(board, row, col, num)) {
            board[row][col] = num;
            countSolutions(board, count);
            board[row][col] = 0;
          }
        }
        return;
      }
    }
  }
  count.val++;
}

async function generateVisual(difficulty) {
  const board = Array(9).fill(null).map(() => Array(9).fill(0));
  
  // 1. Fill Diagonal Blocks
  fillDiagonal(board);
  emitState(board);
  if (delayMs > 0) await sleep(500);

  // 2. Backtracking Fill
  await fillRemaining(board, 0, 3);
  
  const solutionBoard = JSON.parse(JSON.stringify(board));

  // 3. Digging Holes
  let holes = 0;
  if (difficulty === 'Easy') holes = 25; // 20-30
  else if (difficulty === 'Medium') holes = 40; // 35-45
  else holes = 55; // 50-60

  let count = holes;
  while (count !== 0) {
    const cellId = Math.floor(Math.random() * 81);
    const i = Math.floor(cellId / 9);
    const j = cellId % 9;

    if (board[i][j] !== 0) {
      const backup = board[i][j];
      board[i][j] = 0;
      
      // Visualization
      emitState(board, { r: i, c: j });
      if (delayMs > 0) await sleep(10);

      // 4. Uniqueness Check
      const solutionCount = { val: 0 };
      const tempBoard = JSON.parse(JSON.stringify(board));
      countSolutions(tempBoard, solutionCount);

      if (solutionCount.val !== 1) {
        board[i][j] = backup; // Put it back
      } else {
        count--;
      }
    }
  }

  emitDone(board, solutionBoard);
}

// ----------------------------------------
// INSTANT SOLVER
// ----------------------------------------
function solveInstant(board) {
  for (let row = 0; row < 9; row++) {
    for (let col = 0; col < 9; col++) {
      if (board[row][col] === 0) {
        for (let num = 1; num <= 9; num++) {
          if (isSafe(board, row, col, num)) {
            board[row][col] = num;
            if (solveInstant(board)) {
              return true;
            }
            board[row][col] = 0;
          }
        }
        return false;
      }
    }
  }
  return true;
}

// ----------------------------------------
// MESSAGE HANDLER
// ----------------------------------------
self.onmessage = async (e) => {
  const { action, payload } = e.data;

  if (action === 'SET_SPEED') {
    delayMs = payload.speed;
  } else if (action === 'PAUSE') {
    isPaused = true;
  } else if (action === 'RESUME') {
    isPaused = false;
  } else if (action === 'SOLVE') {
    const board = payload.board;
    await solveVisual(board);
    emitDone(board);
  } else if (action === 'INSTANT_SOLVE') {
    const board = payload.board;
    solveInstant(board);
    emitDone(board);
  } else if (action === 'GENERATE') {
    await generateVisual(payload.difficulty);
  }
};
