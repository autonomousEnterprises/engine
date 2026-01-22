const { pool } = require('../lib/db');
const { researchProperty } = require('./research-agent');

// Run scheduled research on all tracked properties
async function runScheduledResearch() {
  console.log('[Propertip] Starting scheduled research cycle');

  try {
    // Get all properties with active watchers
    const properties = await pool.query(`
      SELECT DISTINCT p.*, 
             (SELECT user_id FROM watchlist WHERE property_id = p.id LIMIT 1) as watcher_user_id
      FROM properties p
      JOIN watchlist w ON p.id = w.property_id
      WHERE p.updated_at < NOW() - INTERVAL '24 hours'
      ORDER BY p.updated_at ASC
      LIMIT 20
    `);

    console.log(`[Propertip] Found ${properties.rows.length} properties to research`);

    for (const property of properties.rows) {
      try {
        // Create job
        const job = await pool.query(
          `INSERT INTO research_jobs (user_id, property_id, status, job_type, started_at)
           VALUES ($1, $2, 'running', 'scheduled_research', NOW())
           RETURNING id`,
          [property.watcher_user_id, property.id]
        );

        await researchProperty(property, job.rows[0].id, property.watcher_user_id);
        
        // Small delay between properties to avoid rate limits
        await new Promise(resolve => setTimeout(resolve, 2000));
      } catch (error) {
        console.error(`[Propertip] Failed to research property ${property.id}:`, error);
      }
    }

    console.log('[Propertip] Scheduled research cycle complete');
  } catch (error) {
    console.error('[Propertip] Scheduled research error:', error);
  }
}

module.exports = { runScheduledResearch };
