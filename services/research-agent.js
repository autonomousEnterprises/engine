const { pool } = require('../lib/db');
const { runAgent, chat } = require('../lib/polsia-ai');

// Main research function - uses AI to research a property
async function researchProperty(property, jobId, userId) {
  try {
    console.log(`[PropPulse] Starting research for property ${property.id}: ${property.address}`);

    // Use Polsia agent with web search to find property info
    const researchPrompt = `
You are a commercial real estate research agent. Research the following property and extract structured data.

Property:
- Address: ${property.address}
- City: ${property.city || 'Unknown'}
- State: ${property.state || 'Unknown'}
- Current data: ${JSON.stringify(property.metadata || {})}

Research tasks:
1. Search for recent news about this property or its area
2. Look for any recent sales, transactions, or financing
3. Find information about current tenants or lease activity
4. Identify the property owner(s) if possible
5. Find comparable property sales in the area

When you find information, save it using save_data with these types:
- type: 'property_update' - for updates to the property itself
- type: 'transaction' - for any transaction info found
- type: 'lease' - for tenant/lease information
- type: 'owner' - for owner information
- type: 'market_intel' - for general market information

Include source URLs when available.
`;

    const result = await runAgent(researchPrompt, {
      mcpServers: ['web_search']
    });

    console.log(`[PropPulse] Research complete for property ${property.id}`);

    // Update job status
    await pool.query(
      `UPDATE research_jobs 
       SET status = 'completed', result = $1, completed_at = NOW()
       WHERE id = $2`,
      [JSON.stringify(result), jobId]
    );

    // Process any saved agent data and create alerts
    await processResearchResults(property.id, userId);

    return result;
  } catch (error) {
    console.error(`[PropPulse] Research failed for property ${property.id}:`, error);
    
    await pool.query(
      `UPDATE research_jobs 
       SET status = 'failed', error_message = $1, completed_at = NOW()
       WHERE id = $2`,
      [error.message, jobId]
    );

    throw error;
  }
}

// Process research results and create alerts
async function processResearchResults(propertyId, userId) {
  try {
    // Get recent agent data
    const agentData = await pool.query(
      `SELECT * FROM agent_data 
       WHERE created_at > NOW() - INTERVAL '1 hour'
       ORDER BY created_at DESC`
    );

    for (const row of agentData.rows) {
      const data = row.data;
      
      switch (row.type) {
        case 'property_update':
          // Update property metadata
          await pool.query(
            `UPDATE properties 
             SET metadata = metadata || $1, updated_at = NOW()
             WHERE id = $2`,
            [JSON.stringify(data), propertyId]
          );
          break;

        case 'transaction':
          // Check if this is new transaction info
          if (data.transaction_date && data.price) {
            // Insert transaction if not exists
            await pool.query(
              `INSERT INTO transactions (property_id, transaction_type, transaction_date, price, source, source_url, metadata)
               VALUES ($1, $2, $3, $4, $5, $6, $7)
               ON CONFLICT DO NOTHING`,
              [propertyId, data.type || 'sale', data.transaction_date, data.price, data.source, data.source_url, JSON.stringify(data)]
            );

            // Create alert
            await createAlert(userId, propertyId, 'transaction', 
              `New ${data.type || 'transaction'} found`,
              `${data.type || 'Transaction'} for $${formatNumber(data.price)} on ${data.transaction_date}`,
              data
            );
          }
          break;

        case 'lease':
          if (data.tenant_name) {
            // Insert lease
            await pool.query(
              `INSERT INTO leases (property_id, tenant_name, tenant_industry, square_feet, start_date, end_date, source, metadata)
               VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
              [propertyId, data.tenant_name, data.industry, data.square_feet, data.start_date, data.end_date, data.source, JSON.stringify(data)]
            );

            await createAlert(userId, propertyId, 'lease',
              `New tenant: ${data.tenant_name}`,
              `${data.tenant_name} leased ${data.square_feet ? formatNumber(data.square_feet) + ' SF' : 'space'}`,
              data
            );
          }
          break;

        case 'owner':
          if (data.name) {
            // Upsert owner
            const ownerResult = await pool.query(
              `INSERT INTO owners (name, owner_type, entity_type, metadata)
               VALUES ($1, $2, $3, $4)
               ON CONFLICT DO NOTHING
               RETURNING id`,
              [data.name, data.owner_type, data.entity_type, JSON.stringify(data)]
            );

            if (ownerResult.rows.length > 0) {
              // Link to property
              await pool.query(
                `INSERT INTO property_owners (property_id, owner_id, ownership_type)
                 VALUES ($1, $2, $3)
                 ON CONFLICT DO NOTHING`,
                [propertyId, ownerResult.rows[0].id, data.ownership_type || 'owner']
              );

              await createAlert(userId, propertyId, 'owner',
                `Owner identified: ${data.name}`,
                `Property owner: ${data.name} (${data.entity_type || 'Unknown type'})`,
                data
              );
            }
          }
          break;

        case 'market_intel':
          await createAlert(userId, propertyId, 'market',
            data.title || 'Market Intelligence',
            data.summary || data.description,
            data
          );
          break;
      }
    }
  } catch (error) {
    console.error('[PropPulse] Error processing research results:', error);
  }
}

// Create an alert for the user
async function createAlert(userId, propertyId, alertType, title, description, data) {
  await pool.query(
    `INSERT INTO alerts (user_id, property_id, alert_type, title, description, data)
     VALUES ($1, $2, $3, $4, $5, $6)`,
    [userId, propertyId, alertType, title, description, JSON.stringify(data)]
  );
}

function formatNumber(num) {
  if (!num) return '0';
  return Number(num).toLocaleString();
}

module.exports = { researchProperty, processResearchResults, createAlert };
