module.exports = {
  name: 'create_alerts',
  up: async (client) => {
    // Property change alerts
    await client.query(`
      CREATE TABLE alerts (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
        property_id INTEGER REFERENCES properties(id) ON DELETE CASCADE,
        alert_type VARCHAR(50) NOT NULL,
        title VARCHAR(255) NOT NULL,
        description TEXT,
        data JSONB DEFAULT '{}',
        read_at TIMESTAMP,
        email_sent_at TIMESTAMP,
        created_at TIMESTAMP DEFAULT NOW()
      )
    `);

    await client.query(`
      CREATE INDEX idx_alerts_user ON alerts(user_id);
      CREATE INDEX idx_alerts_property ON alerts(property_id);
      CREATE INDEX idx_alerts_unread ON alerts(user_id, read_at) WHERE read_at IS NULL;
      CREATE INDEX idx_alerts_created ON alerts(created_at DESC);
    `);
  }
};
