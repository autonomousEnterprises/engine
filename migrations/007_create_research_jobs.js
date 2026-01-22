module.exports = {
  name: 'create_research_jobs',
  up: async (client) => {
    // Research job tracking
    await client.query(`
      CREATE TABLE research_jobs (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id),
        property_id INTEGER REFERENCES properties(id),
        status VARCHAR(50) DEFAULT 'pending',
        job_type VARCHAR(50) DEFAULT 'full_research',
        input_data JSONB DEFAULT '{}',
        result JSONB,
        error_message TEXT,
        started_at TIMESTAMP,
        completed_at TIMESTAMP,
        created_at TIMESTAMP DEFAULT NOW()
      )
    `);

    await client.query(`
      CREATE INDEX idx_research_jobs_status ON research_jobs(status);
      CREATE INDEX idx_research_jobs_user ON research_jobs(user_id);
      CREATE INDEX idx_research_jobs_property ON research_jobs(property_id);
    `);
  }
};
