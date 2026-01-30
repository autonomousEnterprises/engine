const express = require('express');
const { pool } = require('../lib/db');
const fetch = require('node-fetch');
const { sendWelcomeEmail } = require('../services/welcome-email');

const router = express.Router();

// Payment success page - verify and activate subscription
router.get('/success', async (req, res) => {
  const sessionId = req.query.checkout_session_id || req.query.session_id;

  if (!sessionId) {
    return res.redirect('/?error=missing_session');
  }

  try {
    // Verify payment with Polsia
    const response = await fetch(
      `${process.env.POLSIA_API_URL}/api/company-payments/verify?session_id=${sessionId}`,
      { headers: { 'Authorization': `Bearer ${process.env.POLSIA_API_KEY}` } }
    );

    if (!response.ok) {
      console.error('Payment verification failed:', await response.text());
      return res.redirect('/?error=verification_failed');
    }

    const { verified, payment } = await response.json();

    if (verified) {
      // Mark user as founding member and update subscription details
      const result = await pool.query(
        `UPDATE users
         SET is_founding_member = true,
             stripe_customer_id = $1,
             stripe_subscription_id = $2,
             subscription_status = 'active',
             subscription_period_end = NOW() + INTERVAL '30 days',
             updated_at = NOW()
         WHERE email = $3
         RETURNING id, email, name, is_founding_member`,
        [payment.customer_id, payment.subscription_id, payment.customer_email]
      );

      if (result.rows.length === 0) {
        console.error('User not found for email:', payment.customer_email);
        return res.redirect('/?error=user_not_found');
      }

      const user = result.rows[0];

      // Send welcome email asynchronously (don't block redirect)
      sendWelcomeEmail(user).catch(err => {
        console.error('[Payment Success] Failed to send welcome email:', err);
      });

      // Update auth token cookie for the user
      const authToken = await pool.query(
        'SELECT auth_token FROM users WHERE id = $1',
        [user.id]
      );

      if (authToken.rows[0]) {
        res.cookie('auth_token', authToken.rows[0].auth_token, {
          httpOnly: true,
          secure: process.env.NODE_ENV === 'production',
          maxAge: 30 * 24 * 60 * 60 * 1000
        });
      }

      // Redirect to dashboard with success message
      res.redirect('/dashboard?payment_success=true&founding_member=true');
    } else {
      res.redirect('/?error=payment_not_verified');
    }
  } catch (error) {
    console.error('Payment verification error:', error);
    res.redirect('/?error=verification_error');
  }
});

// Check subscription status
router.get('/subscription-status', async (req, res) => {
  const token = req.cookies.auth_token;

  if (!token) {
    return res.status(401).json({ error: 'Not authenticated' });
  }

  try {
    const result = await pool.query(
      `SELECT email, stripe_subscription_id, subscription_status,
              subscription_period_end, is_founding_member
       FROM users WHERE auth_token = $1`,
      [token]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    const user = result.rows[0];

    if (!user.stripe_subscription_id) {
      return res.json({
        active: false,
        is_founding_member: user.is_founding_member
      });
    }

    // Check with Polsia API for latest subscription status
    const response = await fetch(
      `${process.env.POLSIA_API_URL}/api/company-payments/subscription-status?email=${encodeURIComponent(user.email)}`,
      { headers: { 'Authorization': `Bearer ${process.env.POLSIA_API_KEY}` } }
    );

    if (response.ok) {
      const data = await response.json();

      // Update local database with latest status
      await pool.query(
        `UPDATE users
         SET subscription_status = $1,
             subscription_period_end = $2,
             updated_at = NOW()
         WHERE email = $3`,
        [data.active ? 'active' : 'inactive', data.current_period_end, user.email]
      );

      res.json({
        active: data.active,
        plan: data.plan,
        current_period_end: data.current_period_end,
        is_founding_member: user.is_founding_member
      });
    } else {
      // Fallback to local database
      res.json({
        active: user.subscription_status === 'active',
        current_period_end: user.subscription_period_end,
        is_founding_member: user.is_founding_member
      });
    }
  } catch (error) {
    console.error('Subscription status error:', error);
    res.status(500).json({ error: 'Failed to check subscription status' });
  }
});

// Cancel subscription
router.post('/cancel', async (req, res) => {
  const token = req.cookies.auth_token;

  if (!token) {
    return res.status(401).json({ error: 'Not authenticated' });
  }

  try {
    const result = await pool.query(
      'SELECT email, stripe_subscription_id FROM users WHERE auth_token = $1',
      [token]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    const user = result.rows[0];

    if (!user.stripe_subscription_id) {
      return res.status(400).json({ error: 'No active subscription' });
    }

    // Cancel via Polsia API
    const response = await fetch(
      `${process.env.POLSIA_API_URL}/api/company-payments/cancel-subscription`,
      {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${process.env.POLSIA_API_KEY}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          email: user.email,
          subscription_id: user.stripe_subscription_id
        })
      }
    );

    if (response.ok) {
      // Update local status
      await pool.query(
        `UPDATE users
         SET subscription_status = 'cancelled',
             updated_at = NOW()
         WHERE email = $1`,
        [user.email]
      );

      res.json({ success: true, message: 'Subscription cancelled' });
    } else {
      const error = await response.text();
      console.error('Cancel subscription error:', error);
      res.status(500).json({ error: 'Failed to cancel subscription' });
    }
  } catch (error) {
    console.error('Cancel subscription error:', error);
    res.status(500).json({ error: 'Failed to cancel subscription' });
  }
});

module.exports = router;
