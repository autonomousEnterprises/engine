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

// Get all listings (public) - includes broker info
router.get('/', async (req, res) => {
  const { type, city, state, min_price, max_price, limit = 50 } = req.query;

  try {
    let query = `
      SELECT
        l.*,
        u.name as broker_name,
        u.email as broker_email,
        u.phone as broker_phone,
        u.company as broker_company,
        u.photo_url as broker_photo
      FROM listings l
      JOIN users u ON l.user_id = u.id
      WHERE l.status = 'active'
    `;
    const params = [];
    let paramIndex = 1;

    if (type) {
      query += ` AND l.listing_type = $${paramIndex}`;
      params.push(type);
      paramIndex++;
    }
    if (city) {
      query += ` AND LOWER(l.city) = $${paramIndex}`;
      params.push(city.toLowerCase());
      paramIndex++;
    }
    if (state) {
      query += ` AND LOWER(l.state) = $${paramIndex}`;
      params.push(state.toLowerCase());
      paramIndex++;
    }
    if (min_price) {
      query += ` AND l.price >= $${paramIndex}`;
      params.push(parseFloat(min_price));
      paramIndex++;
    }
    if (max_price) {
      query += ` AND l.price <= $${paramIndex}`;
      params.push(parseFloat(max_price));
      paramIndex++;
    }

    query += ` ORDER BY l.created_at DESC LIMIT $${paramIndex}`;
    params.push(parseInt(limit));

    const result = await pool.query(query, params);
    res.json({ listings: result.rows });
  } catch (error) {
    console.error('Get listings error:', error);
    res.status(500).json({ error: 'Failed to fetch listings' });
  }
});

// Get a single listing - includes broker info
router.get('/:id', async (req, res) => {
  const listingId = req.params.id;

  try {
    const result = await pool.query(
      `SELECT
        l.*,
        u.name as broker_name,
        u.email as broker_email,
        u.phone as broker_phone,
        u.company as broker_company,
        u.photo_url as broker_photo,
        u.bio as broker_bio,
        u.license_number as broker_license,
        u.specialties as broker_specialties
      FROM listings l
      JOIN users u ON l.user_id = u.id
      WHERE l.id = $1`,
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

// Submit inquiry for a listing (public - no auth required)
router.post('/:id/inquiries', async (req, res) => {
  const listingId = req.params.id;
  const { name, email, phone, message } = req.body;

  // Validate required fields
  if (!name || !email || !message) {
    return res.status(400).json({
      error: 'Name, email, and message are required'
    });
  }

  // Basic email validation
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return res.status(400).json({ error: 'Invalid email address' });
  }

  try {
    // Get listing and owner info
    const listingResult = await pool.query(
      `SELECT l.*, u.email as owner_email, u.name as owner_name
       FROM listings l
       JOIN users u ON l.user_id = u.id
       WHERE l.id = $1`,
      [listingId]
    );

    if (listingResult.rows.length === 0) {
      return res.status(404).json({ error: 'Listing not found' });
    }

    const listing = listingResult.rows[0];

    // Insert inquiry
    const inquiryResult = await pool.query(`
      INSERT INTO inquiries (
        listing_id,
        listing_owner_id,
        name,
        email,
        phone,
        message,
        status
      ) VALUES ($1, $2, $3, $4, $5, $6, 'new')
      RETURNING *
    `, [listingId, listing.user_id, name, email, phone, message]);

    const inquiry = inquiryResult.rows[0];

    // Send email notification to listing owner
    try {
      const emailBody = `New inquiry for your listing: ${listing.address}

From: ${name}
Email: ${email}
${phone ? `Phone: ${phone}` : ''}

Message:
${message}

---
View all your leads: https://proppulse-an0x.polsia.app

Reply to this email to respond directly to ${name}.`;

      const emailHtml = `
        <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #3b82f6;">New Inquiry for Your Listing</h2>
          <div style="background: #f3f4f6; padding: 16px; border-radius: 8px; margin: 16px 0;">
            <p style="margin: 0; color: #6b7280; font-size: 14px;">Property</p>
            <p style="margin: 4px 0 0 0; font-weight: 600;">${listing.address}</p>
          </div>
          <div style="margin: 24px 0;">
            <p style="margin: 0 0 8px 0;"><strong>From:</strong> ${name}</p>
            <p style="margin: 0 0 8px 0;"><strong>Email:</strong> <a href="mailto:${email}">${email}</a></p>
            ${phone ? `<p style="margin: 0 0 8px 0;"><strong>Phone:</strong> ${phone}</p>` : ''}
            <div style="margin-top: 16px; padding: 16px; background: #f9fafb; border-left: 3px solid #3b82f6;">
              <p style="margin: 0 0 4px 0; font-weight: 600; color: #374151;">Message:</p>
              <p style="margin: 0; white-space: pre-wrap;">${message}</p>
            </div>
          </div>
          <div style="margin: 24px 0; padding: 16px; background: #eff6ff; border-radius: 8px;">
            <p style="margin: 0 0 8px 0;">Reply to this email to respond directly to ${name}.</p>
            <a href="https://proppulse-an0x.polsia.app" style="display: inline-block; padding: 10px 20px; background: #3b82f6; color: white; text-decoration: none; border-radius: 6px; margin-top: 8px;">View All Leads</a>
          </div>
        </div>
      `;

      await fetch('https://polsia.com/api/proxy/email/send', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${process.env.POLSIA_API_KEY}`
        },
        body: JSON.stringify({
          to: listing.owner_email,
          subject: `New Inquiry: ${listing.address}`,
          body: emailBody,
          html: emailHtml,
          transactional: true
        })
      });
    } catch (emailError) {
      console.error('Failed to send email notification:', emailError);
      // Don't fail the inquiry if email fails
    }

    res.json({
      success: true,
      inquiry,
      message: 'Inquiry submitted successfully'
    });
  } catch (error) {
    console.error('Submit inquiry error:', error);
    res.status(500).json({
      error: 'Failed to submit inquiry',
      details: error.message
    });
  }
});

// Get all inquiries/leads for authenticated user (My Leads)
router.get('/leads/mine', requireAuth, async (req, res) => {
  const userId = req.user.id;

  try {
    const result = await pool.query(`
      SELECT
        i.*,
        l.address,
        l.city,
        l.state,
        l.listing_type,
        l.price
      FROM inquiries i
      JOIN listings l ON i.listing_id = l.id
      WHERE i.listing_owner_id = $1
      ORDER BY i.created_at DESC
    `, [userId]);

    res.json({ leads: result.rows });
  } catch (error) {
    console.error('Get leads error:', error);
    res.status(500).json({ error: 'Failed to fetch leads' });
  }
});

// Update lead status
router.patch('/leads/:id/status', requireAuth, async (req, res) => {
  const inquiryId = req.params.id;
  const userId = req.user.id;
  const { status, notes } = req.body;

  const validStatuses = ['new', 'contacted', 'follow_up', 'archived'];
  if (!validStatuses.includes(status)) {
    return res.status(400).json({
      error: 'Invalid status. Must be one of: ' + validStatuses.join(', ')
    });
  }

  try {
    // Verify ownership
    const inquiry = await pool.query(
      `SELECT listing_owner_id FROM inquiries WHERE id = $1`,
      [inquiryId]
    );

    if (inquiry.rows.length === 0) {
      return res.status(404).json({ error: 'Inquiry not found' });
    }

    if (inquiry.rows[0].listing_owner_id !== userId) {
      return res.status(403).json({ error: 'Not authorized' });
    }

    // Update status
    const updateResult = await pool.query(
      `UPDATE inquiries
       SET status = $1, notes = COALESCE($2, notes), updated_at = NOW()
       WHERE id = $3
       RETURNING *`,
      [status, notes, inquiryId]
    );

    res.json({
      success: true,
      inquiry: updateResult.rows[0],
      message: 'Lead status updated'
    });
  } catch (error) {
    console.error('Update lead status error:', error);
    res.status(500).json({ error: 'Failed to update lead status' });
  }
});

module.exports = router;
