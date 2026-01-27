module.exports = {
  name: '20260127_add_founding_member_fields',
  async up(client) {
    await client.query(`
      ALTER TABLE users
      ADD COLUMN IF NOT EXISTS is_founding_member BOOLEAN DEFAULT false,
      ADD COLUMN IF NOT EXISTS stripe_customer_id VARCHAR(255),
      ADD COLUMN IF NOT EXISTS subscription_status VARCHAR(50),
      ADD COLUMN IF NOT EXISTS subscription_period_end TIMESTAMP
    `);
  }
};
