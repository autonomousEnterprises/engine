module.exports = {
  name: 'create_watchlist',
  up: async (client) => {
    // User property watchlist
    await client.query(`
      CREATE TABLE watchlist (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
        property_id INTEGER REFERENCES properties(id) ON DELETE CASCADE,
        alert_on_sale BOOLEAN DEFAULT true,
        alert_on_lease BOOLEAN DEFAULT true,
        alert_on_financing BOOLEAN DEFAULT true,
        alert_on_news BOOLEAN DEFAULT true,
        notes TEXT,
        created_at TIMESTAMP DEFAULT NOW(),
        UNIQUE(user_id, property_id)
      )
    `);

    await client.query(`
      CREATE INDEX idx_watchlist_user ON watchlist(user_id);
      CREATE INDEX idx_watchlist_property ON watchlist(property_id);
    `);
  }
};
