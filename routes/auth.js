const express = require('express');
const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');
const { pool } = require('../lib/db');

const router = express.Router();

// Sign up
router.post('/signup', async (req, res) => {
  const { email, password, name, company, referral_code } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password required' });
  }

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // Check if user exists
    const existing = await client.query(
      'SELECT id FROM users WHERE email = $1',
      [email.toLowerCase()]
    );
    if (existing.rows.length > 0) {
      await client.query('ROLLBACK');
      return res.status(400).json({ error: 'Email already registered' });
    }

    // Look up referrer if code provided
    let referrerId = null;
    if (referral_code) {
      const referrer = await client.query(
        'SELECT id FROM users WHERE referral_code = $1',
        [referral_code.toUpperCase()]
      );
      if (referrer.rows.length > 0) {
        referrerId = referrer.rows[0].id;
      }
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const authToken = uuidv4();
    const newReferralCode = await generateUniqueReferralCode(client);

    // Create user
    const result = await client.query(
      `INSERT INTO users (email, password_hash, name, company, auth_token, referral_code, referred_by)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING id, email, name, company`,
      [email.toLowerCase(), passwordHash, name, company, authToken, newReferralCode, referrerId]
    );

    const newUserId = result.rows[0].id;

    // Grant referral credits if referred
    if (referrerId) {
      // Give referee 10% off first 3 months (tracked as credit)
      await client.query(
        `INSERT INTO referral_credits (user_id, type, months_credited, granted_for_user_id)
         VALUES ($1, 'referee_discount', 3, $2)`,
        [newUserId, referrerId]
      );

      // Give referrer 1 month free
      await client.query(
        `INSERT INTO referral_credits (user_id, type, months_credited, granted_for_user_id)
         VALUES ($1, 'referrer_bonus', 1, $2)`,
        [referrerId, newUserId]
      );

      console.log(`[Referral] User ${newUserId} referred by ${referrerId} - credits granted`);
    }

    await client.query('COMMIT');

    res.cookie('auth_token', authToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      maxAge: 30 * 24 * 60 * 60 * 1000 // 30 days
    });

    res.json({
      user: result.rows[0],
      referral_applied: !!referrerId
    });
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Signup error:', error);
    res.status(500).json({ error: 'Failed to create account' });
  } finally {
    client.release();
  }
});

// Helper: Generate unique referral code
async function generateUniqueReferralCode(client) {
  let attempts = 0;
  while (attempts < 10) {
    const code = Math.random().toString(36).substring(2, 10).toUpperCase();
    const existing = await client.query(
      'SELECT id FROM users WHERE referral_code = $1',
      [code]
    );
    if (existing.rows.length === 0) {
      return code;
    }
    attempts++;
  }
  // Fallback to UUID-based code
  return uuidv4().substring(0, 8).toUpperCase();
}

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
