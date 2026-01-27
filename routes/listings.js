const express = require('express');
const multer = require('multer');
const fetch = require('node-fetch');
const FormData = require('form-data');
const { pool } = require('../lib/db');
const { requireAuth } = require('../lib/auth');

const router = express.Router();

// Configure multer for memory storage
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 20 * 1024 * 1024 } // 20MB limit
});

// Helper function to upload file to R2
async function uploadToR2(fileBuffer, filename, mimeType) {
  const formData = new FormData();
  formData.append('file', fileBuffer, {
    filename,
    contentType: mimeType
  });

  const response = await fetch('https://polsia.com/api/proxy/r2/upload', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${process.env.POLSIA_API_KEY}`,
      ...formData.getHeaders()
    },
    body: formData
  });

  const result = await response.json();
  if (!result.success) {
    throw new Error(result.error?.message || 'Upload failed');
  }
  return result.file.url;
}

// Create a new listing
router.post('/', requireAuth, upload.fields([
  { name: 'photos', maxCount: 20 },
  { name: 'floorplans', maxCount: 10 }
]), async (req, res) => {
  const userId = req.user.id;
  const {
    address,
    city,
    state,
    zip,
    square_feet,
    lot_size,
    zoning,
    year_built,
    listing_type,
    price,
    lease_terms,
    availability_date,
    contact_name,
    contact_email,
    contact_phone,
    description
  } = req.body;

  // Validate required fields
  if (!address || !listing_type) {
    return res.status(400).json({
      error: 'Address and listing type are required'
    });
  }

  if (!['for_sale', 'for_lease'].includes(listing_type)) {
    return res.status(400).json({
      error: 'Listing type must be "for_sale" or "for_lease"'
    });
  }

  try {
    // Upload photos to R2
    const photoUrls = [];
    if (req.files?.photos) {
      for (const file of req.files.photos) {
        const url = await uploadToR2(file.buffer, file.originalname, file.mimetype);
        photoUrls.push(url);
      }
    }

    // Upload floorplans to R2
    const floorplanUrls = [];
    if (req.files?.floorplans) {
      for (const file of req.files.floorplans) {
        const url = await uploadToR2(file.buffer, file.originalname, file.mimetype);
        floorplanUrls.push(url);
      }
    }

    // Insert listing into database
    const result = await pool.query(`
      INSERT INTO listings (
        user_id,
        address,
        city,
        state,
        zip,
        square_feet,
        lot_size,
        zoning,
        year_built,
        listing_type,
        price,
        lease_terms,
        availability_date,
        contact_name,
        contact_email,
        contact_phone,
        photos,
        floorplans,
        description,
        status
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, 'active')
      RETURNING *
    `, [
      userId,
      address,
      city,
      state,
      zip,
      square_feet ? parseInt(square_feet) : null,
      lot_size ? parseFloat(lot_size) : null,
      zoning,
      year_built ? parseInt(year_built) : null,
      listing_type,
      price ? parseFloat(price) : null,
      lease_terms,
      availability_date,
      contact_name,
      contact_email,
      contact_phone,
      JSON.stringify(photoUrls),
      JSON.stringify(floorplanUrls),
      description
    ]);

    const listing = result.rows[0];

    res.json({
      success: true,
      listing,
      message: 'Listing created successfully'
    });
  } catch (error) {
    console.error('Create listing error:', error);
    res.status(500).json({
      error: 'Failed to create listing',
      details: error.message
    });
  }
});

// Get all listings (public)
router.get('/', async (req, res) => {
  const { type, city, state, min_price, max_price, limit = 50 } = req.query;

  try {
    let query = `SELECT * FROM listings WHERE status = 'active'`;
    const params = [];
    let paramIndex = 1;

    if (type) {
      query += ` AND listing_type = $${paramIndex}`;
      params.push(type);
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
    if (min_price) {
      query += ` AND price >= $${paramIndex}`;
      params.push(parseFloat(min_price));
      paramIndex++;
    }
    if (max_price) {
      query += ` AND price <= $${paramIndex}`;
      params.push(parseFloat(max_price));
      paramIndex++;
    }

    query += ` ORDER BY created_at DESC LIMIT $${paramIndex}`;
    params.push(parseInt(limit));

    const result = await pool.query(query, params);
    res.json({ listings: result.rows });
  } catch (error) {
    console.error('Get listings error:', error);
    res.status(500).json({ error: 'Failed to fetch listings' });
  }
});

// Get a single listing
router.get('/:id', async (req, res) => {
  const listingId = req.params.id;

  try {
    const result = await pool.query(
      `SELECT * FROM listings WHERE id = $1`,
      [listingId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Listing not found' });
    }

    res.json({ listing: result.rows[0] });
  } catch (error) {
    console.error('Get listing error:', error);
    res.status(500).json({ error: 'Failed to fetch listing' });
  }
});

// Get user's listings
router.get('/user/mine', requireAuth, async (req, res) => {
  const userId = req.user.id;

  try {
    const result = await pool.query(
      `SELECT * FROM listings WHERE user_id = $1 ORDER BY created_at DESC`,
      [userId]
    );

    res.json({ listings: result.rows });
  } catch (error) {
    console.error('Get user listings error:', error);
    res.status(500).json({ error: 'Failed to fetch listings' });
  }
});

// Update listing status
router.patch('/:id/status', requireAuth, async (req, res) => {
  const listingId = req.params.id;
  const userId = req.user.id;
  const { status } = req.body;

  const validStatuses = ['active', 'pending', 'sold', 'leased', 'withdrawn'];
  if (!validStatuses.includes(status)) {
    return res.status(400).json({
      error: 'Invalid status. Must be one of: ' + validStatuses.join(', ')
    });
  }

  try {
    // Verify ownership
    const listing = await pool.query(
      `SELECT user_id FROM listings WHERE id = $1`,
      [listingId]
    );

    if (listing.rows.length === 0) {
      return res.status(404).json({ error: 'Listing not found' });
    }

    if (listing.rows[0].user_id !== userId) {
      return res.status(403).json({ error: 'Not authorized to update this listing' });
    }

    // Update status
    await pool.query(
      `UPDATE listings SET status = $1, updated_at = NOW() WHERE id = $2`,
      [status, listingId]
    );

    res.json({ success: true, message: 'Listing status updated' });
  } catch (error) {
    console.error('Update listing status error:', error);
    res.status(500).json({ error: 'Failed to update listing status' });
  }
});

// Delete listing
router.delete('/:id', requireAuth, async (req, res) => {
  const listingId = req.params.id;
  const userId = req.user.id;

  try {
    // Verify ownership
    const listing = await pool.query(
      `SELECT user_id FROM listings WHERE id = $1`,
      [listingId]
    );

    if (listing.rows.length === 0) {
      return res.status(404).json({ error: 'Listing not found' });
    }

    if (listing.rows[0].user_id !== userId) {
      return res.status(403).json({ error: 'Not authorized to delete this listing' });
    }

    // Delete listing
    await pool.query(`DELETE FROM listings WHERE id = $1`, [listingId]);

    res.json({ success: true, message: 'Listing deleted' });
  } catch (error) {
    console.error('Delete listing error:', error);
    res.status(500).json({ error: 'Failed to delete listing' });
  }
});

module.exports = router;
