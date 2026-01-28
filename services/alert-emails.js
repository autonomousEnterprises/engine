const { pool } = require('../lib/db');
const fetch = require('node-fetch');

/**
 * Send email alerts for saved searches
 * Called by cron job daily/weekly
 */
async function sendSavedSearchAlerts(frequency = 'daily') {
  console.log(`[Alert Emails] Checking ${frequency} saved search alerts...`);

  try {
    // Get all enabled saved searches for this frequency
    const searchesResult = await pool.query(`
      SELECT ss.*, u.email, u.name
      FROM saved_searches ss
      JOIN users u ON ss.user_id = u.id
      WHERE ss.alerts_enabled = true
        AND ss.alert_frequency = $1
    `, [frequency]);

    const searches = searchesResult.rows;
    console.log(`[Alert Emails] Found ${searches.length} ${frequency} saved searches`);

    for (const search of searches) {
      try {
        await processSavedSearch(search);
      } catch (error) {
        console.error(`[Alert Emails] Error processing search ${search.id}:`, error);
        // Continue with other searches
      }
    }

    console.log(`[Alert Emails] ${frequency} alerts complete`);
  } catch (error) {
    console.error('[Alert Emails] Fatal error:', error);
    throw error;
  }
}

/**
 * Process a single saved search and send email if there are new matches
 */
async function processSavedSearch(search) {
  const criteria = search.search_criteria;

  // Build query to find new listings
  let query = `SELECT * FROM listings WHERE status = 'active'`;
  const params = [];
  let paramIndex = 1;

  // Filter by last sent listing ID to only get NEW listings
  if (search.last_listing_id) {
    query += ` AND id > $${paramIndex}`;
    params.push(search.last_listing_id);
    paramIndex++;
  }

  // Apply search criteria
  if (criteria.type) {
    query += ` AND listing_type = $${paramIndex}`;
    params.push(criteria.type);
    paramIndex++;
  }
  if (criteria.city) {
    query += ` AND LOWER(city) = $${paramIndex}`;
    params.push(criteria.city.toLowerCase());
    paramIndex++;
  }
  if (criteria.state) {
    query += ` AND LOWER(state) = $${paramIndex}`;
    params.push(criteria.state.toLowerCase());
    paramIndex++;
  }
  if (criteria.min_price) {
    query += ` AND price >= $${paramIndex}`;
    params.push(parseFloat(criteria.min_price));
    paramIndex++;
  }
  if (criteria.max_price) {
    query += ` AND price <= $${paramIndex}`;
    params.push(parseFloat(criteria.max_price));
    paramIndex++;
  }

  query += ` ORDER BY id DESC LIMIT 50`;

  const listingsResult = await pool.query(query, params);
  const newListings = listingsResult.rows;

  // No new listings? Skip email
  if (newListings.length === 0) {
    console.log(`[Alert Emails] No new listings for search "${search.name}" (user ${search.user_id})`);
    return;
  }

  console.log(`[Alert Emails] Found ${newListings.length} new listings for search "${search.name}"`);

  // Send email
  await sendAlertEmail(search, newListings);

  // Update last_sent_at and last_listing_id
  const latestListingId = Math.max(...newListings.map(l => l.id));
  await pool.query(`
    UPDATE saved_searches
    SET last_sent_at = NOW(), last_listing_id = $1
    WHERE id = $2
  `, [latestListingId, search.id]);
}

/**
 * Send email alert with new listings
 */
async function sendAlertEmail(search, listings) {
  const criteria = search.search_criteria;

  // Build search description
  const parts = [];
  if (criteria.type) {
    parts.push(criteria.type === 'for_sale' ? 'For Sale' : 'For Lease');
  }
  if (criteria.city && criteria.state) {
    parts.push(`in ${criteria.city}, ${criteria.state}`);
  } else if (criteria.state) {
    parts.push(`in ${criteria.state}`);
  }
  if (criteria.min_price || criteria.max_price) {
    const min = criteria.min_price ? `$${Number(criteria.min_price).toLocaleString()}` : '';
    const max = criteria.max_price ? `$${Number(criteria.max_price).toLocaleString()}` : '';
    if (min && max) parts.push(`${min} - ${max}`);
    else if (min) parts.push(`${min}+`);
    else if (max) parts.push(`up to ${max}`);
  }

  const searchDesc = parts.join(' ') || 'your saved search';

  // Build email HTML
  const listingsHtml = listings.map(listing => {
    const price = listing.price ? `$${Number(listing.price).toLocaleString()}` : 'Price not listed';
    const type = listing.listing_type === 'for_sale' ? 'For Sale' : 'For Lease';
    const location = [listing.city, listing.state].filter(Boolean).join(', ');

    return `
      <div style="border: 1px solid #e5e7eb; border-radius: 8px; padding: 16px; margin-bottom: 16px; background: white;">
        <h3 style="margin: 0 0 8px 0; font-size: 18px; color: #111827;">${listing.address}</h3>
        <p style="margin: 0 0 8px 0; color: #6b7280;">${location}</p>
        <div style="display: flex; gap: 16px; margin-bottom: 12px;">
          <span style="color: #3b82f6; font-weight: 600;">${price}</span>
          <span style="color: #6b7280;">${type}</span>
          ${listing.square_feet ? `<span style="color: #6b7280;">${Number(listing.square_feet).toLocaleString()} sqft</span>` : ''}
        </div>
        ${listing.description ? `<p style="margin: 0 0 12px 0; color: #374151;">${listing.description.substring(0, 150)}${listing.description.length > 150 ? '...' : ''}</p>` : ''}
        <a href="https://proppulse-an0x.polsia.app/listing/${listing.id}" style="display: inline-block; padding: 8px 16px; background: #3b82f6; color: white; text-decoration: none; border-radius: 6px; font-size: 14px;">View Details</a>
      </div>
    `;
  }).join('');

  const emailHtml = `
    <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; background: #f9fafb; padding: 24px;">
      <div style="background: white; border-radius: 12px; padding: 32px; box-shadow: 0 1px 3px rgba(0,0,0,0.1);">
        <h1 style="margin: 0 0 8px 0; color: #111827; font-size: 24px;">New Properties Match Your Search</h1>
        <p style="margin: 0 0 24px 0; color: #6b7280; font-size: 16px;">${listings.length} new ${listings.length === 1 ? 'listing' : 'listings'} matching "${search.name}"</p>

        <div style="background: #eff6ff; padding: 16px; border-radius: 8px; margin-bottom: 24px;">
          <p style="margin: 0; color: #1e40af; font-size: 14px;"><strong>Your search:</strong> ${searchDesc}</p>
        </div>

        ${listingsHtml}

        <div style="margin-top: 32px; padding-top: 24px; border-top: 1px solid #e5e7eb;">
          <a href="https://proppulse-an0x.polsia.app" style="display: inline-block; padding: 12px 24px; background: #3b82f6; color: white; text-decoration: none; border-radius: 8px; font-weight: 600; margin-right: 12px;">View All Listings</a>
          <a href="https://proppulse-an0x.polsia.app/saved-searches" style="display: inline-block; padding: 12px 24px; color: #6b7280; text-decoration: none;">Manage Saved Searches</a>
        </div>

        <p style="margin: 24px 0 0 0; padding-top: 24px; border-top: 1px solid #e5e7eb; color: #9ca3af; font-size: 12px;">
          You're receiving this email because you have alerts enabled for this saved search.
          <a href="https://proppulse-an0x.polsia.app/saved-searches/${search.id}/unsubscribe" style="color: #9ca3af; text-decoration: underline;">Unsubscribe from this search</a>
        </p>
      </div>
    </div>
  `;

  const emailText = `New Properties Match Your Search

${listings.length} new ${listings.length === 1 ? 'listing' : 'listings'} matching "${search.name}"

Your search: ${searchDesc}

${listings.map(listing => {
  const price = listing.price ? `$${Number(listing.price).toLocaleString()}` : 'Price not listed';
  const type = listing.listing_type === 'for_sale' ? 'For Sale' : 'For Lease';
  const location = [listing.city, listing.state].filter(Boolean).join(', ');
  return `${listing.address}\n${location}\n${price} • ${type}\n\nView: https://proppulse-an0x.polsia.app/listing/${listing.id}\n`;
}).join('\n')}

View all listings: https://proppulse-an0x.polsia.app
Manage saved searches: https://proppulse-an0x.polsia.app/saved-searches

---
Unsubscribe from this search: https://proppulse-an0x.polsia.app/saved-searches/${search.id}/unsubscribe
`;

  // Send via email proxy
  const response = await fetch('https://polsia.com/api/proxy/email/send', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${process.env.POLSIA_API_KEY}`
    },
    body: JSON.stringify({
      to: search.email,
      subject: `${listings.length} New ${listings.length === 1 ? 'Property' : 'Properties'} Match "${search.name}"`,
      body: emailText,
      html: emailHtml,
      transactional: false
    })
  });

  const result = await response.json();
  if (!result.success) {
    throw new Error(result.error?.message || 'Email send failed');
  }

  console.log(`[Alert Emails] Sent email to ${search.email} for search "${search.name}"`);
}

module.exports = {
  sendSavedSearchAlerts
};
