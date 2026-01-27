const express = require('express');
const { pool } = require('../lib/db');
const { requireAuth } = require('../lib/auth');

const router = express.Router();

// Track a property (add to watchlist)
router.post('/track', requireAuth, async (req, res) => {
  const { address, city, state, zip, property_type, notes, lot_size, zoning, metadata } = req.body;
  const userId = req.user.id;

  if (!address) {
    return res.status(400).json({ error: 'Address is required' });
  }

  try {
    // Check if property exists, create if not
    let property = await pool.query(
      `SELECT id FROM properties WHERE LOWER(address) = LOWER($1) AND LOWER(city) = LOWER($2) AND LOWER(state) = LOWER($3)`,
      [address, city || '', state || '']
    );

    let propertyId;
    if (property.rows.length === 0) {
      // Create new property with land-specific fields
      const newProperty = await pool.query(
        `INSERT INTO properties (address, city, state, zip, property_type, lot_size, zoning, metadata)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
         RETURNING id`,
        [address, city, state, zip, property_type, lot_size, zoning, metadata ? JSON.stringify(metadata) : '{}']
      );
      propertyId = newProperty.rows[0].id;
    } else {
      propertyId = property.rows[0].id;
      // Update existing property with new land data if provided
      if (lot_size || zoning || metadata) {
        await pool.query(
          `UPDATE properties SET
            lot_size = COALESCE($1, lot_size),
            zoning = COALESCE($2, zoning),
            metadata = COALESCE($3::jsonb, metadata)
           WHERE id = $4`,
          [lot_size, zoning, metadata ? JSON.stringify(metadata) : null, propertyId]
        );
      }
    }

    // Add to watchlist
    await pool.query(
      `INSERT INTO watchlist (user_id, property_id, notes)
       VALUES ($1, $2, $3)
       ON CONFLICT (user_id, property_id) DO UPDATE SET notes = $3`,
      [userId, propertyId, notes]
    );

    // Trigger initial research
    await pool.query(
      `INSERT INTO research_jobs (user_id, property_id, status, job_type)
       VALUES ($1, $2, 'pending', 'initial_research')`,
      [userId, propertyId]
    );

    res.json({ success: true, property_id: propertyId, message: 'Property added to watchlist. Research initiated.' });
  } catch (error) {
    console.error('Track property error:', error);
    res.status(500).json({ error: 'Failed to track property' });
  }
});

// Get property details
router.get('/:id', requireAuth, async (req, res) => {
  const propertyId = req.params.id;

  try {
    // Get property
    const property = await pool.query(
      `SELECT * FROM properties WHERE id = $1`,
      [propertyId]
    );

    if (property.rows.length === 0) {
      return res.status(404).json({ error: 'Property not found' });
    }

    // Get owners
    const owners = await pool.query(
      `SELECT o.*, po.ownership_percentage, po.ownership_type, po.acquired_date
       FROM owners o
       JOIN property_owners po ON o.id = po.owner_id
       WHERE po.property_id = $1`,
      [propertyId]
    );

    // Get recent transactions
    const transactions = await pool.query(
      `SELECT t.*, 
              buyer.name as buyer_name,
              seller.name as seller_name
       FROM transactions t
       LEFT JOIN owners buyer ON t.buyer_id = buyer.id
       LEFT JOIN owners seller ON t.seller_id = seller.id
       WHERE t.property_id = $1
       ORDER BY t.transaction_date DESC
       LIMIT 10`,
      [propertyId]
    );

    // Get leases
    const leases = await pool.query(
      `SELECT * FROM leases WHERE property_id = $1 ORDER BY end_date DESC`,
      [propertyId]
    );

    // Check if user is tracking
    const watchlist = await pool.query(
      `SELECT * FROM watchlist WHERE user_id = $1 AND property_id = $2`,
      [req.user.id, propertyId]
    );

    res.json({
      property: property.rows[0],
      owners: owners.rows,
      transactions: transactions.rows,
      leases: leases.rows,
      is_tracking: watchlist.rows.length > 0,
      watchlist_settings: watchlist.rows[0] || null
    });
  } catch (error) {
    console.error('Get property error:', error);
    res.status(500).json({ error: 'Failed to get property details' });
  }
});

// List user's tracked properties
router.get('/', requireAuth, async (req, res) => {
  const userId = req.user.id;

  try {
    const properties = await pool.query(
      `SELECT p.*, w.notes as watchlist_notes, w.created_at as tracking_since,
              (SELECT COUNT(*) FROM alerts a WHERE a.property_id = p.id AND a.user_id = $1 AND a.read_at IS NULL) as unread_alerts
       FROM properties p
       JOIN watchlist w ON p.id = w.property_id
       WHERE w.user_id = $1
       ORDER BY w.created_at DESC`,
      [userId]
    );

    res.json({ properties: properties.rows });
  } catch (error) {
    console.error('List properties error:', error);
    res.status(500).json({ error: 'Failed to list properties' });
  }
});

// Remove from watchlist
router.delete('/:id/untrack', requireAuth, async (req, res) => {
  const propertyId = req.params.id;
  const userId = req.user.id;

  try {
    await pool.query(
      `DELETE FROM watchlist WHERE user_id = $1 AND property_id = $2`,
      [userId, propertyId]
    );
    res.json({ success: true });
  } catch (error) {
    console.error('Untrack error:', error);
    res.status(500).json({ error: 'Failed to untrack property' });
  }
});

// Search properties
router.get('/search/query', requireAuth, async (req, res) => {
  const { q, city, state, type, minValue, maxValue } = req.query;

  try {
    let query = `SELECT * FROM properties WHERE 1=1`;
    const params = [];
    let paramIndex = 1;

    if (q) {
      query += ` AND (LOWER(address) LIKE $${paramIndex} OR LOWER(city) LIKE $${paramIndex})`;
      params.push(`%${q.toLowerCase()}%`);
      paramIndex++;
    }
    if (city) {
      query += ` AND LOWER(city) = $${paramIndex}`;
      params.push(city.toLowerCase());
      paramIndex++;
    }
    if (state) {
      query += ` AND LOWER(state) = $${paramIndex}`;
      params.push(state.toLowerCase());
      paramIndex++;
    }
    if (type) {
      query += ` AND property_type = $${paramIndex}`;
      params.push(type);
      paramIndex++;
    }
    if (minValue) {
      query += ` AND estimated_value >= $${paramIndex}`;
      params.push(parseFloat(minValue));
      paramIndex++;
    }
    if (maxValue) {
      query += ` AND estimated_value <= $${paramIndex}`;
      params.push(parseFloat(maxValue));
      paramIndex++;
    }

    query += ` ORDER BY updated_at DESC LIMIT 50`;

    const result = await pool.query(query, params);
    res.json({ properties: result.rows });
  } catch (error) {
    console.error('Search error:', error);
    res.status(500).json({ error: 'Search failed' });
  }
});

module.exports = router;
