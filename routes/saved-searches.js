const express = require('express');
const { pool } = require('../lib/db');
const { requireAuth } = require('../lib/auth');

const router = express.Router();

// Get all saved searches for the current user
router.get('/', requireAuth, async (req, res) => {
  const userId = req.user.id;

  try {
    const result = await pool.query(
      `SELECT * FROM saved_searches
       WHERE user_id = $1
       ORDER BY created_at DESC`,
      [userId]
    );

    res.json({ saved_searches: result.rows });
  } catch (error) {
    console.error('Get saved searches error:', error);
    res.status(500).json({ error: 'Failed to fetch saved searches' });
  }
});

// Create a new saved search
router.post('/', requireAuth, async (req, res) => {
  const userId = req.user.id;
  const { name, search_criteria, alert_frequency = 'daily', alerts_enabled = true } = req.body;

  // Validate required fields
  if (!name || !search_criteria) {
    return res.status(400).json({
      error: 'Name and search criteria are required'
    });
  }

  // Validate alert frequency
  const validFrequencies = ['daily', 'weekly', 'never'];
  if (!validFrequencies.includes(alert_frequency)) {
    return res.status(400).json({
      error: 'Invalid alert frequency. Must be daily, weekly, or never'
    });
  }

  try {
    const result = await pool.query(`
      INSERT INTO saved_searches (
        user_id,
        name,
        search_criteria,
        alert_frequency,
        alerts_enabled
      ) VALUES ($1, $2, $3, $4, $5)
      RETURNING *
    `, [userId, name, JSON.stringify(search_criteria), alert_frequency, alerts_enabled]);

    const savedSearch = result.rows[0];

    res.json({
      success: true,
      saved_search: savedSearch,
      message: 'Search saved successfully'
    });
  } catch (error) {
    console.error('Create saved search error:', error);
    res.status(500).json({
      error: 'Failed to save search',
      details: error.message
    });
  }
});

// Update a saved search
router.patch('/:id', requireAuth, async (req, res) => {
  const searchId = req.params.id;
  const userId = req.user.id;
  const { name, search_criteria, alert_frequency, alerts_enabled } = req.body;

  try {
    // Verify ownership
    const search = await pool.query(
      `SELECT user_id FROM saved_searches WHERE id = $1`,
      [searchId]
    );

    if (search.rows.length === 0) {
      return res.status(404).json({ error: 'Saved search not found' });
    }

    if (search.rows[0].user_id !== userId) {
      return res.status(403).json({ error: 'Not authorized to update this search' });
    }

    // Build update query dynamically
    const updates = [];
    const params = [];
    let paramIndex = 1;

    if (name !== undefined) {
      updates.push(`name = $${paramIndex}`);
      params.push(name);
      paramIndex++;
    }
    if (search_criteria !== undefined) {
      updates.push(`search_criteria = $${paramIndex}`);
      params.push(JSON.stringify(search_criteria));
      paramIndex++;
    }
    if (alert_frequency !== undefined) {
      const validFrequencies = ['daily', 'weekly', 'never'];
      if (!validFrequencies.includes(alert_frequency)) {
        return res.status(400).json({ error: 'Invalid alert frequency' });
      }
      updates.push(`alert_frequency = $${paramIndex}`);
      params.push(alert_frequency);
      paramIndex++;
    }
    if (alerts_enabled !== undefined) {
      updates.push(`alerts_enabled = $${paramIndex}`);
      params.push(alerts_enabled);
      paramIndex++;
    }

    if (updates.length === 0) {
      return res.status(400).json({ error: 'No fields to update' });
    }

    updates.push(`updated_at = NOW()`);
    params.push(searchId);

    const query = `
      UPDATE saved_searches
      SET ${updates.join(', ')}
      WHERE id = $${paramIndex}
      RETURNING *
    `;

    const result = await pool.query(query, params);

    res.json({
      success: true,
      saved_search: result.rows[0],
      message: 'Search updated successfully'
    });
  } catch (error) {
    console.error('Update saved search error:', error);
    res.status(500).json({ error: 'Failed to update search' });
  }
});

// Delete a saved search
router.delete('/:id', requireAuth, async (req, res) => {
  const searchId = req.params.id;
  const userId = req.user.id;

  try {
    // Verify ownership
    const search = await pool.query(
      `SELECT user_id FROM saved_searches WHERE id = $1`,
      [searchId]
    );

    if (search.rows.length === 0) {
      return res.status(404).json({ error: 'Saved search not found' });
    }

    if (search.rows[0].user_id !== userId) {
      return res.status(403).json({ error: 'Not authorized to delete this search' });
    }

    // Delete search
    await pool.query(`DELETE FROM saved_searches WHERE id = $1`, [searchId]);

    res.json({ success: true, message: 'Search deleted successfully' });
  } catch (error) {
    console.error('Delete saved search error:', error);
    res.status(500).json({ error: 'Failed to delete search' });
  }
});

// Get matching listings for a saved search
router.get('/:id/matches', requireAuth, async (req, res) => {
  const searchId = req.params.id;
  const userId = req.user.id;
  const { limit = 50 } = req.query;

  try {
    // Get saved search
    const searchResult = await pool.query(
      `SELECT * FROM saved_searches WHERE id = $1 AND user_id = $2`,
      [searchId, userId]
    );

    if (searchResult.rows.length === 0) {
      return res.status(404).json({ error: 'Saved search not found' });
    }

    const savedSearch = searchResult.rows[0];
    const criteria = savedSearch.search_criteria;

    // Build query based on criteria
    let query = `SELECT * FROM listings WHERE status = 'active'`;
    const params = [];
    let paramIndex = 1;

    if (criteria.type) {
      query += ` AND listing_type = $${paramIndex}`;
      params.push(criteria.type);
      paramIndex++;
    }
    if (criteria.city) {
      query += ` AND LOWER(city) = $${paramIndex}`;
      params.push(criteria.city.toLowerCase());
      paramIndex++;
    }
    if (criteria.state) {
      query += ` AND LOWER(state) = $${paramIndex}`;
      params.push(criteria.state.toLowerCase());
      paramIndex++;
    }
    if (criteria.min_price) {
      query += ` AND price >= $${paramIndex}`;
      params.push(parseFloat(criteria.min_price));
      paramIndex++;
    }
    if (criteria.max_price) {
      query += ` AND price <= $${paramIndex}`;
      params.push(parseFloat(criteria.max_price));
      paramIndex++;
    }

    query += ` ORDER BY created_at DESC LIMIT $${paramIndex}`;
    params.push(parseInt(limit));

    const listingsResult = await pool.query(query, params);

    res.json({
      saved_search: savedSearch,
      listings: listingsResult.rows
    });
  } catch (error) {
    console.error('Get matches error:', error);
    res.status(500).json({ error: 'Failed to get matching listings' });
  }
});

// Unsubscribe from email alerts (public endpoint via email link)
router.get('/:id/unsubscribe', async (req, res) => {
  const searchId = req.params.id;

  try {
    // Disable alerts for this search
    const result = await pool.query(`
      UPDATE saved_searches
      SET alerts_enabled = false, updated_at = NOW()
      WHERE id = $1
      RETURNING *
    `, [searchId]);

    if (result.rows.length === 0) {
      return res.status(404).send(`
        <html>
          <head><title>Not Found</title></head>
          <body style="font-family: sans-serif; text-align: center; padding: 50px;">
            <h1>Saved search not found</h1>
            <p>This saved search may have been deleted.</p>
          </body>
        </html>
      `);
    }

    const savedSearch = result.rows[0];

    res.send(`
      <html>
        <head>
          <title>Unsubscribed</title>
          <style>
            body {
              font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
              background: linear-gradient(180deg, #0a0a0a 0%, #0f0f0f 100%);
              color: white;
              text-align: center;
              padding: 50px 20px;
              min-height: 100vh;
              margin: 0;
            }
            .container {
              max-width: 500px;
              margin: 0 auto;
              background: rgba(255, 255, 255, 0.03);
              border: 1px solid rgba(255, 255, 255, 0.08);
              border-radius: 12px;
              padding: 40px;
            }
            h1 { color: #3b82f6; margin: 0 0 16px 0; }
            p { color: #9ca3af; line-height: 1.6; margin: 0 0 24px 0; }
            a {
              display: inline-block;
              padding: 12px 24px;
              background: #3b82f6;
              color: white;
              text-decoration: none;
              border-radius: 8px;
              font-weight: 600;
            }
            a:hover { background: #2563eb; }
          </style>
        </head>
        <body>
          <div class="container">
            <h1>✓ Alerts Disabled</h1>
            <p>You've been unsubscribed from email alerts for "<strong>${savedSearch.name}</strong>".</p>
            <p style="font-size: 14px;">Your saved search is still active. You can re-enable alerts anytime from your dashboard.</p>
            <a href="https://proppulse-an0x.polsia.app">Back to PropPulse</a>
          </div>
        </body>
      </html>
    `);
  } catch (error) {
    console.error('Unsubscribe error:', error);
    res.status(500).send(`
      <html>
        <head><title>Error</title></head>
        <body style="font-family: sans-serif; text-align: center; padding: 50px;">
          <h1>Something went wrong</h1>
          <p>Please try again later.</p>
        </body>
      </html>
    `);
  }
});

module.exports = router;
