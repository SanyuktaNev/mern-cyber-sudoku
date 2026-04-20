require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const Puzzle = require('./models/Puzzle');
const User = require('./models/User');
const GameState = require('./models/GameState');
const auth = require('./middleware/auth');

const app = express();
const PORT = process.env.PORT || 5000;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/cyber_sudoku';
const JWT_SECRET = process.env.JWT_SECRET || 'fallback_secret_key_change_in_prod';

app.use(cors());
app.use(express.json());

// Connect to MongoDB
mongoose.connect(MONGODB_URI)
  .then(() => console.log('Connected to MongoDB'))
  .catch((err) => console.error('MongoDB connection error:', err));

// ==========================================
// PUZZLE ROUTES (Archive)
// ==========================================
app.get('/api/puzzles', async (req, res) => {
  try {
    const puzzles = await Puzzle.find({}).sort({ created_at: -1 });
    res.status(200).json({ success: true, data: puzzles });
  } catch (error) {
    res.status(400).json({ success: false, error: 'Failed to fetch puzzles' });
  }
});

app.post('/api/puzzles', async (req, res) => {
  try {
    const puzzle = await Puzzle.create(req.body);
    res.status(201).json({ success: true, data: puzzle });
  } catch (error) {
    res.status(400).json({ success: false, error: 'Failed to create puzzle' });
  }
});

// ==========================================
// AUTH ROUTES
// ==========================================
app.post('/api/auth/register', async (req, res) => {
  try {
    const { username, email, password } = req.body;
    
    const existingUser = await User.findOne({ $or: [{ email }, { username }] });
    if (existingUser) {
      return res.status(400).json({ success: false, error: 'Username or email already exists' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({
      username,
      email,
      password: hashedPassword
    });

    const token = jwt.sign({ userId: user._id }, JWT_SECRET, { expiresIn: '7d' });
    res.status(201).json({ success: true, data: { token, username: user.username, userId: user._id } });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ success: false, error: 'Invalid credentials' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ success: false, error: 'Invalid credentials' });
    }

    const token = jwt.sign({ userId: user._id }, JWT_SECRET, { expiresIn: '7d' });
    res.status(200).json({ success: true, data: { token, username: user.username, userId: user._id } });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

app.get('/api/auth/me', auth, async (req, res) => {
  try {
    const user = await User.findById(req.userId).select('-password');
    res.status(200).json({ success: true, data: user });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

// ==========================================
// GAME STATE ROUTES (Auto-save/load)
// ==========================================
app.post('/api/game/save', auth, async (req, res) => {
  try {
    const { difficulty, initialBoard, currentBoard, solutionBoard, notes, timer, history } = req.body;
    
    const gameState = await GameState.findOneAndUpdate(
      { userId: req.userId },
      { 
        difficulty, initialBoard, currentBoard, solutionBoard, 
        notes, timer, history, updatedAt: Date.now() 
      },
      { new: true, upsert: true }
    );
    
    res.status(200).json({ success: true, data: gameState });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

app.get('/api/game/load', auth, async (req, res) => {
  try {
    const gameState = await GameState.findOne({ userId: req.userId });
    if (!gameState) {
      return res.status(404).json({ success: false, error: 'No saved game found' });
    }
    res.status(200).json({ success: true, data: gameState });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

app.delete('/api/game/clear', auth, async (req, res) => {
  try {
    await GameState.findOneAndDelete({ userId: req.userId });
    res.status(200).json({ success: true, message: 'Game cleared' });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

// ==========================================
// STATS & LEADERBOARD ROUTES
// ==========================================
app.post('/api/stats/complete', auth, async (req, res) => {
  try {
    const { difficulty, time } = req.body;
    
    const user = await User.findById(req.userId);
    user.stats.gamesPlayed += 1;
    user.stats.gamesWon += 1;
    
    const currentBest = user.stats.bestTimes[difficulty];
    if (currentBest === null || time < currentBest) {
      user.stats.bestTimes[difficulty] = time;
    }
    
    await user.save();
    
    // Clear saved game on completion
    await GameState.findOneAndDelete({ userId: req.userId });
    
    res.status(200).json({ success: true, data: user.stats });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

app.get('/api/leaderboard/:difficulty', async (req, res) => {
  try {
    const { difficulty } = req.params;
    const validDifficulties = ['Easy', 'Medium', 'Hard'];
    if (!validDifficulties.includes(difficulty)) {
      return res.status(400).json({ success: false, error: 'Invalid difficulty' });
    }

    const sortKey = `stats.bestTimes.${difficulty}`;
    
    const users = await User.find({ [sortKey]: { $ne: null } })
      .sort({ [sortKey]: 1 })
      .limit(10)
      .select(`username stats.bestTimes.${difficulty}`);
      
    const leaderboard = users.map(u => ({
      username: u.username,
      time: u.stats.bestTimes[difficulty]
    }));
    
    res.status(200).json({ success: true, data: leaderboard });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
