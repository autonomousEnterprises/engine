const express = require('express');
const { pool } = require('../lib/db');
const { requireAuth } = require('../lib/auth');

const router = express.Router();

// Get user's referral info (code + stats)
router.get('/my-referral', requireAuth, async (req, res) => {
  const userId = req.user.id;

  try {
    // Get or create referral code
    let user = await pool.query(
      'SELECT referral_code FROM users WHERE id = $1',
      [userId]
    );

    let referralCode = user.rows[0]?.referral_code;

    // If user doesn't have a code, generate one
    if (!referralCode) {
      const codeResult = await pool.query(
        `UPDATE users
         SET referral_code = UPPER(SUBSTRING(MD5(RANDOM()::text || id::text) FROM 1 FOR 8))
         WHERE id = $1
         RETURNING referral_code`,
        [userId]
      );
      referralCode = codeResult.rows[0].referral_code;
    }

    // Get referral stats
    const stats = await pool.query(
      `SELECT
        COUNT(DISTINCT u.id) as total_referrals,
        COUNT(DISTINCT CASE WHEN u.subscription_status = 'active' THEN u.id END) as active_referrals,
        COALESCE(SUM(rc.months_credited), 0) as total_credits
       FROM users u
       LEFT JOIN referral_credits rc ON rc.user_id = $1 AND rc.type = 'referrer_bonus'
       WHERE u.referred_by = $1`,
      [userId]
    );

    // Get recent referrals
    const recentReferrals = await pool.query(
      `SELECT id, email, name, created_at, subscription_status
       FROM users
       WHERE referred_by = $1
       ORDER BY created_at DESC
       LIMIT 10`,
      [userId]
    );

    res.json({
      referral_code: referralCode,
      referral_url: `${process.env.APP_URL || 'https://proppulse-an0x.polsia.app'}/r/${referralCode}`,
      stats: {
        total_referrals: parseInt(stats.rows[0]?.total_referrals || 0),
        active_referrals: parseInt(stats.rows[0]?.active_referrals || 0),
        total_credits: parseInt(stats.rows[0]?.total_credits || 0)
      },
      recent_referrals: recentReferrals.rows
    });
  } catch (error) {
    console.error('Get referral error:', error);
    res.status(500).json({ error: 'Failed to get referral info' });
  }
});

// Track referral link click (store in session)
router.post('/track-click/:code', async (req, res) => {
  const { code } = req.params;

  try {
    // Verify code exists
    const user = await pool.query(
      'SELECT id FROM users WHERE referral_code = $1',
      [code.toUpperCase()]
    );

    if (user.rows.length === 0) {
      return res.status(404).json({ error: 'Invalid referral code' });
    }

    // Store in response (frontend will save to sessionStorage)
    res.json({
      success: true,
      referrer_id: user.rows[0].id,
      code: code.toUpperCase()
    });
  } catch (error) {
    console.error('Track referral click error:', error);
    res.status(500).json({ error: 'Failed to track referral' });
  }
});

// Get referral credits for a user
router.get('/credits', requireAuth, async (req, res) => {
  const userId = req.user.id;

  try {
    const credits = await pool.query(
      `SELECT
        rc.*,
        u.email as granted_for_email,
        u.name as granted_for_name
       FROM referral_credits rc
       LEFT JOIN users u ON rc.granted_for_user_id = u.id
       WHERE rc.user_id = $1
       ORDER BY rc.created_at DESC`,
      [userId]
    );

    res.json({ credits: credits.rows });
  } catch (error) {
    console.error('Get credits error:', error);
    res.status(500).json({ error: 'Failed to get credits' });
  }
});

module.exports = router;
