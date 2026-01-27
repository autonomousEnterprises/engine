module.exports = {
  name: 'create_inquiries',
  up: async (client) => {
    // Inquiries table - lead capture from listing interest forms
    await client.query(`
      CREATE TABLE inquiries (
        id SERIAL PRIMARY KEY,
        listing_id INTEGER REFERENCES listings(id) ON DELETE CASCADE,
        listing_owner_id INTEGER REFERENCES users(id) ON DELETE CASCADE,

        -- Contact information from form
        name VARCHAR(255) NOT NULL,
        email VARCHAR(255) NOT NULL,
        phone VARCHAR(50),
        message TEXT,

        -- Lead status tracking
        status VARCHAR(20) DEFAULT 'new' CHECK (status IN ('new', 'contacted', 'follow_up', 'archived')),
        notes TEXT,

        created_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW()
      )
    `);

    await client.query(`
      CREATE INDEX idx_inquiries_listing_id ON inquiries(listing_id);
      CREATE INDEX idx_inquiries_owner_id ON inquiries(listing_owner_id);
      CREATE INDEX idx_inquiries_status ON inquiries(status);
      CREATE INDEX idx_inquiries_created_at ON inquiries(created_at DESC);
    `);
  }
};
