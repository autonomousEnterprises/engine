module.exports = {
  name: 'create_owners',
  up: async (client) => {
    // Property owners
    await client.query(`
      CREATE TABLE owners (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        owner_type VARCHAR(50),
        entity_type VARCHAR(100),
        mailing_address VARCHAR(500),
        phone VARCHAR(50),
        email VARCHAR(255),
        website VARCHAR(255),
        portfolio_size INTEGER DEFAULT 0,
        estimated_aum DECIMAL(15,2),
        sec_cik VARCHAR(20),
        metadata JSONB DEFAULT '{}',
        created_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW()
      )
    `);

    // Property-Owner relationship (many-to-many with ownership percentage)
    await client.query(`
      CREATE TABLE property_owners (
        id SERIAL PRIMARY KEY,
        property_id INTEGER REFERENCES properties(id) ON DELETE CASCADE,
        owner_id INTEGER REFERENCES owners(id) ON DELETE CASCADE,
        ownership_percentage DECIMAL(5,2) DEFAULT 100.00,
        ownership_type VARCHAR(50),
        acquired_date DATE,
        created_at TIMESTAMP DEFAULT NOW(),
        UNIQUE(property_id, owner_id)
      )
    `);

    await client.query(`
      CREATE INDEX idx_owners_name ON owners(name);
      CREATE INDEX idx_owners_type ON owners(owner_type);
      CREATE INDEX idx_property_owners_property ON property_owners(property_id);
      CREATE INDEX idx_property_owners_owner ON property_owners(owner_id);
    `);
  }
};
