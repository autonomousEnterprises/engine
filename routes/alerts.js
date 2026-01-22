const express = require('express');
const { pool } = require('../lib/db');
const { requireAuth } = require('../lib/auth');

const router = express.Router();

// Get user's alerts
router.get('/', requireAuth, async (req, res) => {
  const userId = req.user.id;
  const { unread_only, limit = 50 } = req.query;

  try {
    let query = `
      SELECT a.*, p.address, p.city, p.state
      FROM alerts a
      JOIN properties p ON a.property_id = p.id
      WHERE a.user_id = $1
    `;
    const params = [userId];

    if (unread_only === 'true') {
      query += ` AND a.read_at IS NULL`;
    }

    query += ` ORDER BY a.created_at DESC LIMIT $2`;
    params.push(parseInt(limit));

    const result = await pool.query(query, params);
    
    // Get unread count
    const unreadCount = await pool.query(
      `SELECT COUNT(*) FROM alerts WHERE user_id = $1 AND read_at IS NULL`,
      [userId]
    );

    res.json({ 
      alerts: result.rows,
      unread_count: parseInt(unreadCount.rows[0].count)
    });
  } catch (error) {
    console.error('Get alerts error:', error);
    res.status(500).json({ error: 'Failed to get alerts' });
  }
});

// Mark alert as read
router.post('/:id/read', requireAuth, async (req, res) => {
  const alertId = req.params.id;
  const userId = req.user.id;

  try {
    await pool.query(
      `UPDATE alerts SET read_at = NOW() WHERE id = $1 AND user_id = $2`,
      [alertId, userId]
    );
    res.json({ success: true });
  } catch (error) {
    console.error('Mark read error:', error);
    res.status(500).json({ error: 'Failed to mark alert as read' });
  }
});

// Mark all alerts as read
router.post('/read-all', requireAuth, async (req, res) => {
  const userId = req.user.id;

  try {
    await pool.query(
      `UPDATE alerts SET read_at = NOW() WHERE user_id = $1 AND read_at IS NULL`,
      [userId]
    );
    res.json({ success: true });
  } catch (error) {
    console.error('Mark all read error:', error);
    res.status(500).json({ error: 'Failed to mark alerts as read' });
  }
});

module.exports = router;
