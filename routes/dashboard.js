const express = require('express');
const { pool } = require('../lib/db');
const { requireAuth } = require('../lib/auth');

const router = express.Router();

// Get dashboard summary
router.get('/summary', requireAuth, async (req, res) => {
  const userId = req.user.id;

  try {
    // Get counts
    const trackedCount = await pool.query(
      `SELECT COUNT(*) FROM watchlist WHERE user_id = $1`,
      [userId]
    );

    const unreadAlerts = await pool.query(
      `SELECT COUNT(*) FROM alerts WHERE user_id = $1 AND read_at IS NULL`,
      [userId]
    );

    const recentTransactions = await pool.query(
      `SELECT COUNT(*) FROM transactions t
       JOIN watchlist w ON t.property_id = w.property_id
       WHERE w.user_id = $1 AND t.created_at > NOW() - INTERVAL '30 days'`,
      [userId]
    );

    const pendingResearch = await pool.query(
      `SELECT COUNT(*) FROM research_jobs WHERE user_id = $1 AND status IN ('pending', 'running')`,
      [userId]
    );

    // Get recent alerts
    const alerts = await pool.query(
      `SELECT a.*, p.address, p.city, p.state
       FROM alerts a
       JOIN properties p ON a.property_id = p.id
       WHERE a.user_id = $1
       ORDER BY a.created_at DESC
       LIMIT 5`,
      [userId]
    );

    // Get recent transactions on tracked properties
    const transactions = await pool.query(
      `SELECT t.*, p.address, p.city, p.state,
              buyer.name as buyer_name, seller.name as seller_name
       FROM transactions t
       JOIN properties p ON t.property_id = p.id
       JOIN watchlist w ON t.property_id = w.property_id
       LEFT JOIN owners buyer ON t.buyer_id = buyer.id
       LEFT JOIN owners seller ON t.seller_id = seller.id
       WHERE w.user_id = $1
       ORDER BY t.transaction_date DESC
       LIMIT 5`,
      [userId]
    );

    res.json({
      stats: {
        tracked_properties: parseInt(trackedCount.rows[0].count),
        unread_alerts: parseInt(unreadAlerts.rows[0].count),
        recent_transactions: parseInt(recentTransactions.rows[0].count),
        pending_research: parseInt(pendingResearch.rows[0].count)
      },
      recent_alerts: alerts.rows,
      recent_transactions: transactions.rows
    });
  } catch (error) {
    console.error('Dashboard error:', error);
    res.status(500).json({ error: 'Failed to load dashboard' });
  }
});

module.exports = router;
