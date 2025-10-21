import express from 'express';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import cors from 'cors';
import bcrypt from 'bcryptjs';
import path from 'path';
import { fileURLToPath } from 'url';

// Resolve __dirname in ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config();

// Mongoose model
import User from './user.model.js';
import Contact from './contact.model.js';

const app = express();
const PORT = process.env.PORT || 3000;

// CORS (configurable)
const ALLOWED_ORIGINS = (process.env.FRONTEND_ORIGIN || '')
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean);

const corsOptions = {
  origin: (origin, cb) => {
    // If no FRONTEND_ORIGIN provided, allow all (dev convenience)
    if (!ALLOWED_ORIGINS.length) return cb(null, true);
    // Some tools send requests without Origin (e.g., curl, same-origin fetch)
    if (!origin) return cb(null, true);
    return cb(null, ALLOWED_ORIGINS.includes(origin));
  },
};

app.use(cors(corsOptions));
app.options('*', cors(corsOptions));
// Middlewares
app.use(express.json());

// Serve static frontend (current project root)
app.use(express.static(__dirname));

// Health
app.get('/api/health', (_req, res) => {
  res.json({ ok: true });
});

// Register
app.post('/api/register', async (req, res) => {
  try {
    const { username, password } = req.body || {};
    if (!username || !password) {
      return res.status(400).json({ error: 'Username and password are required' });
    }
    const existing = await User.findOne({ username });
    if (existing) {
      return res.status(409).json({ error: 'Username already exists' });
    }
    const hash = await bcrypt.hash(password, 10);
    const userDoc = { username, password: hash };
    if ((process.env.DEV_SHOW_PASSWORDS || '').toLowerCase() === 'true') {
      userDoc.passwordPlain = password; // DEMO ONLY
    }
    const user = await User.create(userDoc);
    res.status(201).json({ username: user.username });
  } catch (err) {
    console.error('Register error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// Login
app.post('/api/login', async (req, res) => {
  try {
    const { username, password } = req.body || {};
    if (!username || !password) {
      return res.status(400).json({ error: 'Username and password are required' });
    }
    const user = await User.findOne({ username });
    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    const ok = await bcrypt.compare(password, user.password);
    if (!ok) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    // For simplicity, return username; frontend stores session in localStorage
    res.json({ username: user.username });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// Contact - save contact form
app.post('/api/contact', async (req, res) => {
  try {
    const { name, email, gender = '', interests = [], bio = '' } = req.body || {};
    if (!name || !email) {
      return res.status(400).json({ error: 'Name and email are required' });
    }
    const doc = await Contact.create({ name, email, gender, interests, bio });
    res.status(201).json({ id: doc._id.toString() });
  } catch (err) {
    console.error('Contact save error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

async function start() {
  try {
    const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/portfolio_auth';
    await mongoose.connect(mongoUri, { dbName: 'portfolio_auth' });
    console.log('MongoDB connected');

    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
      console.log('Open http://localhost:' + PORT + '/login.html');
    });
  } catch (err) {
    console.error('Failed to start server:', err);
    process.exit(1);
  }
}

start();
