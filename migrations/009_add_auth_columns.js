module.exports = {
  name: '009_add_auth_columns',
  up: async (client) => {
    // Add all missing auth columns to users table
    await client.query(`
      ALTER TABLE users
      ADD COLUMN IF NOT EXISTS auth_token VARCHAR(255),
      ADD COLUMN IF NOT EXISTS name VARCHAR(255),
      ADD COLUMN IF NOT EXISTS stripe_subscription_id VARCHAR(255)
    `);
  }
};
