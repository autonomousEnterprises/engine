module.exports = {
  name: 'add_broker_profiles',
  up: async (client) => {
    // Add broker profile fields to users table
    await client.query(`
      ALTER TABLE users
      ADD COLUMN IF NOT EXISTS photo_url VARCHAR(500),
      ADD COLUMN IF NOT EXISTS bio TEXT,
      ADD COLUMN IF NOT EXISTS phone VARCHAR(50),
      ADD COLUMN IF NOT EXISTS specialties TEXT[], -- Array of specialties
      ADD COLUMN IF NOT EXISTS license_number VARCHAR(100),
      ADD COLUMN IF NOT EXISTS years_experience INTEGER
    `);

    // Create messages table for broker-to-broker communication
    await client.query(`
      CREATE TABLE IF NOT EXISTS messages (
        id SERIAL PRIMARY KEY,
        from_user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
        to_user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
        listing_id INTEGER REFERENCES listings(id) ON DELETE SET NULL,
        subject VARCHAR(500),
        message TEXT NOT NULL,
        read BOOLEAN DEFAULT FALSE,
        created_at TIMESTAMP DEFAULT NOW()
      )
    `);

    await client.query(`
      CREATE INDEX idx_messages_from_user ON messages(from_user_id);
      CREATE INDEX idx_messages_to_user ON messages(to_user_id);
      CREATE INDEX idx_messages_listing ON messages(listing_id);
      CREATE INDEX idx_messages_created_at ON messages(created_at DESC);
    `);
  }
};
