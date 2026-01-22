module.exports = {
  name: '008_add_company_to_users',
  up: async (client) => {
    // Add company column to users table if it doesn't exist
    await client.query(`
      ALTER TABLE users
      ADD COLUMN IF NOT EXISTS company VARCHAR(255)
    `);
  }
};
