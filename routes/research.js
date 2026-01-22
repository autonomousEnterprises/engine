const express = require('express');
const { pool } = require('../lib/db');
const { requireAuth } = require('../lib/auth');
const { researchProperty } = require('../services/research-agent');

const router = express.Router();

// Trigger research on a property
router.post('/', requireAuth, async (req, res) => {
  const { property_id, address, city, state } = req.body;
  const userId = req.user.id;

  try {
    let propertyIdToUse = property_id;

    // If no property_id, try to find or create by address
    if (!propertyIdToUse && address) {
      let property = await pool.query(
        `SELECT id FROM properties WHERE LOWER(address) = LOWER($1)`,
        [address]
      );

      if (property.rows.length === 0) {
        const newProperty = await pool.query(
          `INSERT INTO properties (address, city, state) VALUES ($1, $2, $3) RETURNING id`,
          [address, city || '', state || '']
        );
        propertyIdToUse = newProperty.rows[0].id;
      } else {
        propertyIdToUse = property.rows[0].id;
      }
    }

    if (!propertyIdToUse) {
      return res.status(400).json({ error: 'Property ID or address required' });
    }

    // Create research job
    const job = await pool.query(
      `INSERT INTO research_jobs (user_id, property_id, status, job_type, started_at)
       VALUES ($1, $2, 'running', 'full_research', NOW())
       RETURNING id`,
      [userId, propertyIdToUse]
    );

    const jobId = job.rows[0].id;

    // Get property details for research
    const propertyResult = await pool.query(
      `SELECT * FROM properties WHERE id = $1`,
      [propertyIdToUse]
    );

    // Run research asynchronously
    researchProperty(propertyResult.rows[0], jobId, userId)
      .catch(err => console.error('Research error:', err));

    res.json({ 
      success: true, 
      job_id: jobId,
      message: 'Research started. Results will be available shortly.'
    });
  } catch (error) {
    console.error('Research trigger error:', error);
    res.status(500).json({ error: 'Failed to start research' });
  }
});

// Get research job status
router.get('/job/:id', requireAuth, async (req, res) => {
  const jobId = req.params.id;

  try {
    const result = await pool.query(
      `SELECT * FROM research_jobs WHERE id = $1`,
      [jobId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Job not found' });
    }

    res.json({ job: result.rows[0] });
  } catch (error) {
    console.error('Get job error:', error);
    res.status(500).json({ error: 'Failed to get job status' });
  }
});

// Get recent research for a property
router.get('/property/:id', requireAuth, async (req, res) => {
  const propertyId = req.params.id;

  try {
    const result = await pool.query(
      `SELECT * FROM research_jobs 
       WHERE property_id = $1 AND status = 'completed'
       ORDER BY completed_at DESC
       LIMIT 5`,
      [propertyId]
    );

    res.json({ research: result.rows });
  } catch (error) {
    console.error('Get research error:', error);
    res.status(500).json({ error: 'Failed to get research' });
  }
});

module.exports = router;
