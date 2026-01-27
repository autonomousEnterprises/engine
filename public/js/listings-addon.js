// My Listings and My Leads functionality addon
// This file extends app.js with broker dashboard features

// Navigate to listings management page
function goToMyListings() {
  currentPage = 'my-listings';
  render();
}

// Navigate to leads management page
function goToMyLeads() {
  currentPage = 'my-leads';
  render();
}

// View a specific listing (sets currentListingId and navigates)
function viewListing(listingId) {
  window.currentListingId = listingId;
  navigate('listing-detail');
}

// Render My Listings page
async function renderMyListings() {
  const app = document.getElementById('app');
  app.innerHTML = `
    ${renderNav()}
    <div class="max-w-7xl mx-auto px-6 py-8">
      <div class="flex justify-between items-center mb-8">
        <div>
          <h1 class="font-display text-4xl font-bold">My Listings</h1>
          <p class="text-gray-400 mt-2">Manage your property listings</p>
        </div>
        <button onclick="navigate('create-listing')" class="btn-primary px-6 py-3 rounded-lg font-semibold flex items-center gap-2">
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/>
          </svg>
          Add Listing
        </button>
      </div>
      <div id="my-listings-content">Loading...</div>
    </div>
  `;

  loadMyListings();
}

async function loadMyListings() {
  try {
    const res = await fetch('/api/listings/user/mine');
    const data = await res.json();
    const content = document.getElementById('my-listings-content');

    if (data.listings.length === 0) {
      content.innerHTML = `
        <div class="glass rounded-2xl p-12 text-center">
          <div class="w-20 h-20 rounded-2xl bg-brand-500/20 flex items-center justify-center mx-auto mb-6">
            <svg class="w-10 h-10 text-brand-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"/>
            </svg>
          </div>
          <h3 class="font-display text-2xl font-semibold mb-3">No listings yet</h3>
          <p class="text-gray-400 mb-6">Get started by creating your first property listing</p>
          <button onclick="navigate('create-listing')" class="btn-primary px-6 py-3 rounded-lg font-semibold">
            Create Your First Listing
          </button>
        </div>
      `;
      return;
    }

    content.innerHTML = `
      <div class="space-y-4">
        ${data.listings.map(listing => renderMyListingCard(listing)).join('')}
      </div>
    `;
  } catch (error) {
    console.error('Failed to load listings:', error);
    document.getElementById('my-listings-content').innerHTML = `
      <div class="glass rounded-2xl p-8 text-center">
        <p class="text-red-400">Failed to load your listings. Please try again.</p>
      </div>
    `;
  }
}

function renderMyListingCard(listing) {
  const photos = typeof listing.photos === 'string' ? JSON.parse(listing.photos) : listing.photos;
  const primaryPhoto = photos && photos.length > 0 ? photos[0] : null;

  const statusColors = {
    active: 'bg-green-500/20 text-green-400',
    pending: 'bg-yellow-500/20 text-yellow-400',
    sold: 'bg-blue-500/20 text-blue-400',
    leased: 'bg-blue-500/20 text-blue-400',
    withdrawn: 'bg-gray-500/20 text-gray-400'
  };

  const statusColor = statusColors[listing.status] || statusColors.active;

  return `
    <div class="glass rounded-xl p-6">
      <div class="flex gap-6">
        <!-- Thumbnail -->
        ${primaryPhoto
          ? `<div class="w-32 h-32 rounded-lg bg-cover bg-center flex-shrink-0" style="background-image: url('${primaryPhoto}')"></div>`
          : `<div class="w-32 h-32 rounded-lg bg-surface-100 flex items-center justify-center flex-shrink-0">
               <svg class="w-12 h-12 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                 <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"/>
               </svg>
             </div>`
        }

        <!-- Content -->
        <div class="flex-1">
          <div class="flex items-start justify-between mb-2">
            <div>
              <h3 class="font-display text-xl font-semibold mb-1">${listing.address}</h3>
              <p class="text-gray-400">${listing.city || ''}, ${listing.state || ''} ${listing.zip || ''}</p>
            </div>
            <span class="text-xs px-3 py-1 rounded-lg ${statusColor} font-medium">${listing.status.toUpperCase()}</span>
          </div>

          <div class="flex items-center gap-6 my-4">
            <div class="font-display text-2xl font-bold text-brand-500">
              ${listing.price ? '$' + formatNumber(listing.price) : 'Price TBD'}
            </div>
            ${listing.square_feet ? `<div class="text-gray-400">${formatNumber(listing.square_feet)} SF</div>` : ''}
            <span class="text-sm px-3 py-1 rounded ${listing.listing_type === 'for_sale' ? 'bg-green-500/20 text-green-400' : 'bg-blue-500/20 text-blue-400'}">
              ${listing.listing_type === 'for_sale' ? 'For Sale' : 'For Lease'}
            </span>
          </div>

          <div class="flex items-center gap-3 text-sm text-gray-400 mb-4">
            <div class="flex items-center gap-1">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/>
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/>
              </svg>
              <span id="views-${listing.id}">-</span> views
            </div>
            <div class="flex items-center gap-1">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/>
              </svg>
              <span id="inquiries-${listing.id}">-</span> inquiries
            </div>
            <div class="text-gray-500">• Created ${formatDate(listing.created_at)}</div>
          </div>

          <!-- Actions -->
          <div class="flex gap-3">
            <button onclick="viewListing(${listing.id})" class="glass px-4 py-2 rounded-lg hover:bg-white/5 transition text-sm font-medium flex items-center gap-2">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/>
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/>
              </svg>
              View
            </button>
            <select onchange="updateListingStatus(${listing.id}, this.value)" class="glass px-4 py-2 rounded-lg text-sm font-medium cursor-pointer">
              <option value="">Change Status...</option>
              <option value="active">Active</option>
              <option value="pending">Pending</option>
              <option value="sold">Sold</option>
              <option value="leased">Leased</option>
              <option value="withdrawn">Withdrawn</option>
            </select>
            <button onclick="confirmDeleteListing(${listing.id})" class="glass px-4 py-2 rounded-lg hover:bg-red-500/20 hover:text-red-400 transition text-sm font-medium flex items-center gap-2">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/>
              </svg>
              Delete
            </button>
          </div>
        </div>
      </div>
    </div>
  `;
}

// Update listing status
async function updateListingStatus(listingId, newStatus) {
  if (!newStatus) return;

  try {
    const res = await fetch(`/api/listings/${listingId}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: newStatus })
    });

    if (!res.ok) {
      throw new Error('Failed to update status');
    }

    // Reload listings
    loadMyListings();
  } catch (error) {
    alert('Failed to update listing status. Please try again.');
    console.error(error);
  }
}

// Confirm and delete listing
function confirmDeleteListing(listingId) {
  if (!confirm('Are you sure you want to delete this listing? This action cannot be undone.')) {
    return;
  }
  deleteListing(listingId);
}

async function deleteListing(listingId) {
  try {
    const res = await fetch(`/api/listings/${listingId}`, {
      method: 'DELETE'
    });

    if (!res.ok) {
      throw new Error('Failed to delete listing');
    }

    // Reload listings
    loadMyListings();
  } catch (error) {
    alert('Failed to delete listing. Please try again.');
    console.error(error);
  }
}

// Render My Leads page
async function renderMyLeads() {
  const app = document.getElementById('app');
  app.innerHTML = `
    ${renderNav()}
    <div class="max-w-7xl mx-auto px-6 py-8">
      <div class="mb-8">
        <h1 class="font-display text-4xl font-bold mb-2">My Leads</h1>
        <p class="text-gray-400">Manage inquiries from potential buyers and tenants</p>
      </div>
      <div id="my-leads-content">Loading...</div>
    </div>
  `;

  loadMyLeads();
}

async function loadMyLeads() {
  try {
    const res = await fetch('/api/listings/leads/mine');
    const data = await res.json();
    const content = document.getElementById('my-leads-content');

    if (data.leads.length === 0) {
      content.innerHTML = `
        <div class="glass rounded-2xl p-12 text-center">
          <div class="w-20 h-20 rounded-2xl bg-brand-500/20 flex items-center justify-center mx-auto mb-6">
            <svg class="w-10 h-10 text-brand-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"/>
            </svg>
          </div>
          <h3 class="font-display text-2xl font-semibold mb-3">No leads yet</h3>
          <p class="text-gray-400">When people inquire about your listings, they'll appear here</p>
        </div>
      `;
      return;
    }

    content.innerHTML = `
      <div class="space-y-4">
        ${data.leads.map(lead => renderLeadCard(lead)).join('')}
      </div>
    `;
  } catch (error) {
    console.error('Failed to load leads:', error);
    document.getElementById('my-leads-content').innerHTML = `
      <div class="glass rounded-2xl p-8 text-center">
        <p class="text-red-400">Failed to load your leads. Please try again.</p>
      </div>
    `;
  }
}

function renderLeadCard(lead) {
  const statusColors = {
    new: 'bg-blue-500/20 text-blue-400',
    contacted: 'bg-yellow-500/20 text-yellow-400',
    follow_up: 'bg-purple-500/20 text-purple-400',
    archived: 'bg-gray-500/20 text-gray-400'
  };

  const statusColor = statusColors[lead.status] || statusColors.new;

  return `
    <div class="glass rounded-xl p-6">
      <div class="flex items-start justify-between mb-4">
        <div>
          <div class="flex items-center gap-3 mb-2">
            <h3 class="font-display text-xl font-semibold">${lead.name}</h3>
            <span class="text-xs px-3 py-1 rounded-lg ${statusColor} font-medium">
              ${lead.status.replace('_', ' ').toUpperCase()}
            </span>
          </div>
          <p class="text-gray-400 text-sm mb-2">
            Inquiry for: <span class="text-white font-medium">${lead.address}</span> ${lead.city ? `(${lead.city}, ${lead.state})` : ''}
          </p>
          <div class="flex items-center gap-4 text-sm text-gray-400">
            <a href="mailto:${lead.email}" class="hover:text-brand-500 flex items-center gap-1">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/>
              </svg>
              ${lead.email}
            </a>
            ${lead.phone ? `
              <a href="tel:${lead.phone}" class="hover:text-brand-500 flex items-center gap-1">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"/>
                </svg>
                ${lead.phone}
              </a>
            ` : ''}
            <span class="text-gray-500">• ${formatDate(lead.created_at)}</span>
          </div>
        </div>
      </div>

      <!-- Message -->
      <div class="glass rounded-lg p-4 mb-4 bg-white/5">
        <p class="text-gray-300 whitespace-pre-wrap">${lead.message}</p>
      </div>

      <!-- Actions -->
      <div class="flex items-center gap-3">
        <select onchange="updateLeadStatus(${lead.id}, this.value)" class="glass px-4 py-2 rounded-lg text-sm font-medium cursor-pointer">
          <option value="">Update Status...</option>
          <option value="new">New</option>
          <option value="contacted">Contacted</option>
          <option value="follow_up">Follow Up Needed</option>
          <option value="archived">Archived</option>
        </select>
        <a href="mailto:${lead.email}?subject=Re: ${encodeURIComponent(lead.address)}"
           class="btn-primary px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/>
          </svg>
          Reply
        </a>
        <button onclick="viewListing(${lead.listing_id})" class="glass px-4 py-2 rounded-lg hover:bg-white/5 transition text-sm font-medium">
          View Listing
        </button>
      </div>
    </div>
  `;
}

// Update lead status
async function updateLeadStatus(inquiryId, newStatus) {
  if (!newStatus) return;

  try {
    const res = await fetch(`/api/listings/leads/${inquiryId}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: newStatus })
    });

    if (!res.ok) {
      throw new Error('Failed to update status');
    }

    // Reload leads
    loadMyLeads();
  } catch (error) {
    alert('Failed to update lead status. Please try again.');
    console.error(error);
  }
}
