const mongoose = require('mongoose');

const gameStateSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  difficulty: { type: String, required: true, enum: ['Easy', 'Medium', 'Hard'] },
  initialBoard: { type: String, required: true },  // JSON stringified 2D array
  currentBoard: { type: String, required: true },  // JSON stringified 2D array
  solutionBoard: { type: String, required: false }, // JSON stringified 2D array
  notes: { type: String, default: '{}' },          // JSON stringified object: { "row,col": [1,2,3] }
  timer: { type: Number, default: 0 },             // time in seconds
  history: { type: String, default: '[]' },        // JSON stringified array of moves for undo
  updatedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('GameState', gameStateSchema);
