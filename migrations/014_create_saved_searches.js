module.exports = {
  name: 'create_saved_searches',
  up: async (client) => {
    // Saved searches for email alerts
    await client.query(`
      CREATE TABLE saved_searches (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
        name VARCHAR(255) NOT NULL,
        search_criteria JSONB NOT NULL,
        alert_frequency VARCHAR(20) DEFAULT 'daily',
        alerts_enabled BOOLEAN DEFAULT true,
        last_sent_at TIMESTAMP,
        last_listing_id INTEGER,
        created_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW()
      )
    `);

    await client.query(`
      CREATE INDEX idx_saved_searches_user ON saved_searches(user_id);
      CREATE INDEX idx_saved_searches_enabled ON saved_searches(alerts_enabled) WHERE alerts_enabled = true;
      CREATE INDEX idx_saved_searches_frequency ON saved_searches(alert_frequency);
    `);
  }
};
