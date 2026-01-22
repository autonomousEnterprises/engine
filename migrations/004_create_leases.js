module.exports = {
  name: 'create_leases',
  up: async (client) => {
    // Lease information
    await client.query(`
      CREATE TABLE leases (
        id SERIAL PRIMARY KEY,
        property_id INTEGER REFERENCES properties(id) ON DELETE CASCADE,
        tenant_name VARCHAR(255),
        tenant_industry VARCHAR(100),
        suite_unit VARCHAR(50),
        square_feet INTEGER,
        lease_type VARCHAR(50),
        start_date DATE,
        end_date DATE,
        base_rent DECIMAL(12,2),
        rent_per_sqft DECIMAL(10,2),
        escalation_rate DECIMAL(5,2),
        options_desc TEXT,
        source VARCHAR(100),
        metadata JSONB DEFAULT '{}',
        created_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW()
      )
    `);

    await client.query(`
      CREATE INDEX idx_leases_property ON leases(property_id);
      CREATE INDEX idx_leases_tenant ON leases(tenant_name);
      CREATE INDEX idx_leases_expiry ON leases(end_date);
    `);
  }
};
