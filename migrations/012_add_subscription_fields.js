module.exports = {
  name: '012_add_subscription_fields',
  up: async (client) => {
    // Add subscription tracking fields to users table
    await client.query(`
      ALTER TABLE users
      ADD COLUMN IF NOT EXISTS is_founding_member BOOLEAN DEFAULT false,
      ADD COLUMN IF NOT EXISTS subscription_status VARCHAR(50),
      ADD COLUMN IF NOT EXISTS subscription_plan VARCHAR(100),
      ADD COLUMN IF NOT EXISTS subscription_started_at TIMESTAMP,
      ADD COLUMN IF NOT EXISTS subscription_current_period_end TIMESTAMP
    `);

    // Create founding member counter table
    await client.query(`
      CREATE TABLE IF NOT EXISTS founding_members (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
        claimed_at TIMESTAMP DEFAULT NOW(),
        UNIQUE(user_id)
      )
    `);

    // Create index for faster subscription lookups
    await client.query(`
      CREATE INDEX IF NOT EXISTS idx_users_subscription_status ON users(subscription_status);
      CREATE INDEX IF NOT EXISTS idx_users_is_founding_member ON users(is_founding_member);
    `);
  }
};
