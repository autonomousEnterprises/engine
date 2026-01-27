const express = require('express');
const router = express.Router();
const { pool } = require('../lib/db');

// Track analytics event
router.post('/track', async (req, res) => {
  try {
    const { event, data, page, url, referrer, timestamp, user_id, session_id } = req.body;

    // Insert event into database
    await pool.query(`
      INSERT INTO analytics_events (event_name, event_data, page, url, referrer, user_id, session_id, ip_address, user_agent, created_at)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
    `, [
      event,
      JSON.stringify(data || {}),
      page,
      url,
      referrer,
      user_id,
      session_id,
      req.ip || req.headers['x-forwarded-for'],
      req.headers['user-agent'],
      timestamp || new Date().toISOString()
    ]);

    res.json({ success: true });
  } catch (error) {
    console.error('Analytics track error:', error);
    // Always return success - analytics should never block UX
    res.json({ success: true });
  }
});

// Get analytics summary (for admin/internal use)
router.get('/summary', async (req, res) => {
  try {
    // Last 24 hours stats
    const result = await pool.query(`
      SELECT
        COUNT(*) FILTER (WHERE event_name = 'page_view') as page_views,
        COUNT(DISTINCT session_id) as unique_visitors,
        COUNT(*) FILTER (WHERE event_name = 'signup_success') as signups,
        COUNT(*) FILTER (WHERE event_name = 'login_success') as logins,
        COUNT(*) FILTER (WHERE event_name = 'property_tracked') as properties_tracked,
        COUNT(*) FILTER (WHERE event_name = 'demo_viewed') as demo_views
      FROM analytics_events
      WHERE created_at > NOW() - INTERVAL '24 hours'
    `);

    // Page view breakdown
    const pageViews = await pool.query(`
      SELECT
        event_data->>'page_name' as page,
        COUNT(*) as views
      FROM analytics_events
      WHERE event_name = 'page_view'
        AND created_at > NOW() - INTERVAL '24 hours'
      GROUP BY event_data->>'page_name'
      ORDER BY views DESC
      LIMIT 10
    `);

    res.json({
      summary: result.rows[0],
      page_views: pageViews.rows
    });
  } catch (error) {
    console.error('Analytics summary error:', error);
    res.status(500).json({ error: 'Failed to get analytics summary' });
  }
});

module.exports = router;
