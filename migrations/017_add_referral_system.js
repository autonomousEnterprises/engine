module.exports = {
  name: '017_add_referral_system',
  async up(client) {
    // Add referral columns to users table
    await client.query(`
      ALTER TABLE users
      ADD COLUMN IF NOT EXISTS referral_code VARCHAR(20) UNIQUE,
      ADD COLUMN IF NOT EXISTS referred_by INTEGER REFERENCES users(id)
    `);

    // Create referral_credits table
    await client.query(`
      CREATE TABLE IF NOT EXISTS referral_credits (
        id SERIAL PRIMARY KEY,
        user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        type VARCHAR(50) NOT NULL, -- 'referrer_bonus' or 'referee_discount'
        months_credited INTEGER NOT NULL,
        granted_for_user_id INTEGER REFERENCES users(id), -- Who triggered this credit
        created_at TIMESTAMP DEFAULT NOW()
      )
    `);

    // Create index for faster referral lookups
    await client.query(`
      CREATE INDEX IF NOT EXISTS idx_users_referral_code ON users(referral_code);
      CREATE INDEX IF NOT EXISTS idx_referral_credits_user ON referral_credits(user_id);
    `);

    // Generate referral codes for existing users
    await client.query(`
      UPDATE users
      SET referral_code = UPPER(SUBSTRING(MD5(RANDOM()::text || id::text) FROM 1 FOR 8))
      WHERE referral_code IS NULL
    `);
  }
};
