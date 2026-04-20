const mongoose = require('mongoose');

const puzzleSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  difficulty: { type: String, required: true, enum: ['Easy', 'Medium', 'Hard'] },
  problem_grid: { type: String, required: true },
  solution_grid: { type: String, required: true },
  empty_boxes: { type: Number, required: true },
  created_at: { type: Date, default: Date.now },
});

module.exports = mongoose.model('Puzzle', puzzleSchema);
