const express = require('express');
const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');
const { pool } = require('../lib/db');

const router = express.Router();

// Sign up
router.post('/signup', async (req, res) => {
  const { email, password, name, company } = req.body;
  
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password required' });
  }

  try {
    // Check if user exists
    const existing = await pool.query(
      'SELECT id FROM users WHERE email = $1',
      [email.toLowerCase()]
    );
    if (existing.rows.length > 0) {
      return res.status(400).json({ error: 'Email already registered' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const authToken = uuidv4();

    const result = await pool.query(
      `INSERT INTO users (email, password_hash, name, company, auth_token)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, email, name, company`,
      [email.toLowerCase(), passwordHash, name, company, authToken]
    );

    res.cookie('auth_token', authToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      maxAge: 30 * 24 * 60 * 60 * 1000 // 30 days
    });

    res.json({ user: result.rows[0] });
  } catch (error) {
    console.error('Signup error:', error);
    res.status(500).json({ error: 'Failed to create account' });
  }
});

// Login
router.post('/login', async (req, res) => {
  const { email, password } = req.body;

  try {
    const result = await pool.query(
      'SELECT id, email, name, company, password_hash FROM users WHERE email = $1',
      [email.toLowerCase()]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const user = result.rows[0];
    const validPassword = await bcrypt.compare(password, user.password_hash);

    if (!validPassword) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const authToken = uuidv4();
    await pool.query(
      'UPDATE users SET auth_token = $1, updated_at = NOW() WHERE id = $2',
      [authToken, user.id]
    );

    res.cookie('auth_token', authToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      maxAge: 30 * 24 * 60 * 60 * 1000
    });

    res.json({ user: { id: user.id, email: user.email, name: user.name, company: user.company } });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Login failed' });
  }
});

// Logout
router.post('/logout', (req, res) => {
  res.clearCookie('auth_token');
  res.json({ success: true });
});

// Get current user
router.get('/me', async (req, res) => {
  const token = req.cookies.auth_token;
  if (!token) {
    return res.json({ user: null });
  }

  try {
    const result = await pool.query(
      'SELECT id, email, name, company FROM users WHERE auth_token = $1',
      [token]
    );
    res.json({ user: result.rows[0] || null });
  } catch (error) {
    res.json({ user: null });
  }
});

module.exports = router;
