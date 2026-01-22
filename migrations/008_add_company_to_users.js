module.exports = {
  name: '008_add_missing_user_columns',
  up: async (client) => {
    // Add all missing columns to users table
    await client.query(`
      ALTER TABLE users
      ADD COLUMN IF NOT EXISTS company VARCHAR(255),
      ADD COLUMN IF NOT EXISTS auth_token VARCHAR(255),
      ADD COLUMN IF NOT EXISTS name VARCHAR(255),
      ADD COLUMN IF NOT EXISTS stripe_subscription_id VARCHAR(255)
    `);
  }
};
