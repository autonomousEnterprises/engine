module.exports = {
  name: '016_add_onboarding_dismissed',
  async up(client) {
    await client.query(`
      ALTER TABLE users
      ADD COLUMN IF NOT EXISTS onboarding_dismissed BOOLEAN DEFAULT false
    `);
  }
};
