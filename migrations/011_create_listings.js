module.exports = {
  name: 'create_listings',
  up: async (client) => {
    // Listings table - seller-created property listings
    await client.query(`
      CREATE TABLE listings (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,

        -- Property details
        address VARCHAR(500) NOT NULL,
        city VARCHAR(100),
        state VARCHAR(50),
        zip VARCHAR(20),
        square_feet INTEGER,
        lot_size DECIMAL(12,2),
        zoning VARCHAR(100),
        year_built INTEGER,

        -- Listing details
        listing_type VARCHAR(20) NOT NULL CHECK (listing_type IN ('for_sale', 'for_lease')),
        price DECIMAL(15,2),
        lease_terms TEXT,
        availability_date DATE,

        -- Contact
        contact_name VARCHAR(255),
        contact_email VARCHAR(255),
        contact_phone VARCHAR(50),

        -- Media (stored as JSON arrays of R2 URLs)
        photos JSONB DEFAULT '[]',
        floorplans JSONB DEFAULT '[]',

        -- Status
        status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'pending', 'sold', 'leased', 'withdrawn')),

        -- Metadata
        description TEXT,
        metadata JSONB DEFAULT '{}',

        created_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW()
      )
    `);

    await client.query(`
      CREATE INDEX idx_listings_user_id ON listings(user_id);
      CREATE INDEX idx_listings_status ON listings(status);
      CREATE INDEX idx_listings_listing_type ON listings(listing_type);
      CREATE INDEX idx_listings_city_state ON listings(city, state);
    `);
  }
};
