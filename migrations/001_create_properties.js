module.exports = {
  name: 'create_properties',
  up: async (client) => {
    // Properties table - core CRE data
    await client.query(`
      CREATE TABLE properties (
        id SERIAL PRIMARY KEY,
        address VARCHAR(500) NOT NULL,
        city VARCHAR(100),
        state VARCHAR(50),
        zip VARCHAR(20),
        property_type VARCHAR(100),
        subtype VARCHAR(100),
        square_feet INTEGER,
        lot_size DECIMAL(12,2),
        year_built INTEGER,
        floors INTEGER,
        units INTEGER,
        parking_spaces INTEGER,
        zoning VARCHAR(50),
        parcel_id VARCHAR(100),
        latitude DECIMAL(10,7),
        longitude DECIMAL(10,7),
        estimated_value DECIMAL(15,2),
        last_sale_price DECIMAL(15,2),
        last_sale_date DATE,
        assessed_value DECIMAL(15,2),
        tax_amount DECIMAL(12,2),
        metadata JSONB DEFAULT '{}',
        created_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW()
      )
    `);

    await client.query(`
      CREATE INDEX idx_properties_address ON properties(address);
      CREATE INDEX idx_properties_city_state ON properties(city, state);
      CREATE INDEX idx_properties_type ON properties(property_type);
      CREATE INDEX idx_properties_parcel ON properties(parcel_id);
    `);
  }
};
