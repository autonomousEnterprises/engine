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
  limits: { fileSize: 5 * 1024 * 1024 } // 5MB limit for profile photos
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

// Get broker profile by user ID
router.get('/:userId', async (req, res) => {
  const userId = req.params.userId;

  try {
    // Get broker profile
    const userResult = await pool.query(
      `SELECT
        id,
        name,
        email,
        company,
        phone,
        photo_url,
        bio,
        specialties,
        license_number,
        years_experience,
        created_at
      FROM users
      WHERE id = $1`,
      [userId]
    );

    if (userResult.rows.length === 0) {
      return res.status(404).json({ error: 'Broker not found' });
    }

    const broker = userResult.rows[0];

    // Get active listings for this broker
    const listingsResult = await pool.query(
      `SELECT * FROM listings
       WHERE user_id = $1 AND status = 'active'
       ORDER BY created_at DESC
       LIMIT 20`,
      [userId]
    );

    res.json({
      broker,
      listings: listingsResult.rows
    });
  } catch (error) {
    console.error('Get broker profile error:', error);
    res.status(500).json({ error: 'Failed to fetch broker profile' });
  }
});

// Update current user's broker profile
router.patch('/profile/me', requireAuth, upload.single('photo'), async (req, res) => {
  const userId = req.user.id;
  const { name, company, phone, bio, specialties, license_number, years_experience } = req.body;

  try {
    let photoUrl = null;

    // Upload new photo if provided
    if (req.file) {
      photoUrl = await uploadToR2(req.file.buffer, req.file.originalname, req.file.mimetype);
    }

    // Parse specialties (could be JSON array or comma-separated)
    let specialtiesArray = null;
    if (specialties) {
      if (typeof specialties === 'string') {
        try {
          specialtiesArray = JSON.parse(specialties);
        } catch {
          specialtiesArray = specialties.split(',').map(s => s.trim());
        }
      } else {
        specialtiesArray = specialties;
      }
    }

    // Build update query dynamically based on provided fields
    const updates = [];
    const values = [];
    let paramIndex = 1;

    if (name !== undefined) {
      updates.push(`name = $${paramIndex}`);
      values.push(name);
      paramIndex++;
    }
    if (company !== undefined) {
      updates.push(`company = $${paramIndex}`);
      values.push(company);
      paramIndex++;
    }
    if (phone !== undefined) {
      updates.push(`phone = $${paramIndex}`);
      values.push(phone);
      paramIndex++;
    }
    if (bio !== undefined) {
      updates.push(`bio = $${paramIndex}`);
      values.push(bio);
      paramIndex++;
    }
    if (specialtiesArray !== null) {
      updates.push(`specialties = $${paramIndex}`);
      values.push(specialtiesArray);
      paramIndex++;
    }
    if (license_number !== undefined) {
      updates.push(`license_number = $${paramIndex}`);
      values.push(license_number);
      paramIndex++;
    }
    if (years_experience !== undefined) {
      updates.push(`years_experience = $${paramIndex}`);
      values.push(parseInt(years_experience));
      paramIndex++;
    }
    if (photoUrl) {
      updates.push(`photo_url = $${paramIndex}`);
      values.push(photoUrl);
      paramIndex++;
    }

    if (updates.length === 0) {
      return res.status(400).json({ error: 'No fields to update' });
    }

    updates.push(`updated_at = NOW()`);
    values.push(userId); // For WHERE clause

    const query = `
      UPDATE users
      SET ${updates.join(', ')}
      WHERE id = $${paramIndex}
      RETURNING id, name, email, company, phone, photo_url, bio, specialties, license_number, years_experience
    `;

    const result = await pool.query(query, values);

    res.json({
      success: true,
      broker: result.rows[0],
      message: 'Profile updated successfully'
    });
  } catch (error) {
    console.error('Update broker profile error:', error);
    res.status(500).json({
      error: 'Failed to update profile',
      details: error.message
    });
  }
});

// Get current user's broker profile
router.get('/profile/me', requireAuth, async (req, res) => {
  const userId = req.user.id;

  try {
    const result = await pool.query(
      `SELECT
        id,
        name,
        email,
        company,
        phone,
        photo_url,
        bio,
        specialties,
        license_number,
        years_experience
      FROM users
      WHERE id = $1`,
      [userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Profile not found' });
    }

    res.json({ broker: result.rows[0] });
  } catch (error) {
    console.error('Get my broker profile error:', error);
    res.status(500).json({ error: 'Failed to fetch profile' });
  }
});

module.exports = router;
