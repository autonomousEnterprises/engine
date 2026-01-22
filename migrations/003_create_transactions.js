module.exports = {
  name: 'create_transactions',
  up: async (client) => {
    // Property transactions (sales, refinances, etc.)
    await client.query(`
      CREATE TABLE transactions (
        id SERIAL PRIMARY KEY,
        property_id INTEGER REFERENCES properties(id) ON DELETE CASCADE,
        transaction_type VARCHAR(50) NOT NULL,
        transaction_date DATE,
        price DECIMAL(15,2),
        price_per_sqft DECIMAL(10,2),
        buyer_id INTEGER REFERENCES owners(id),
        seller_id INTEGER REFERENCES owners(id),
        cap_rate DECIMAL(5,2),
        financing_type VARCHAR(100),
        loan_amount DECIMAL(15,2),
        lender VARCHAR(255),
        document_number VARCHAR(100),
        source VARCHAR(100),
        source_url VARCHAR(500),
        metadata JSONB DEFAULT '{}',
        created_at TIMESTAMP DEFAULT NOW()
      )
    `);

    await client.query(`
      CREATE INDEX idx_transactions_property ON transactions(property_id);
      CREATE INDEX idx_transactions_date ON transactions(transaction_date DESC);
      CREATE INDEX idx_transactions_type ON transactions(transaction_type);
      CREATE INDEX idx_transactions_buyer ON transactions(buyer_id);
      CREATE INDEX idx_transactions_seller ON transactions(seller_id);
    `);
  }
};
