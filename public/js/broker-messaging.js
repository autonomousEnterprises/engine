// Broker Profile and Messaging Features

// Navigate to broker profile
function viewBrokerProfile(brokerId) {
  window.currentBrokerId = brokerId;
  navigate('broker-profile');
}

// Navigate to edit own profile
function goToEditProfile() {
  navigate('edit-profile');
}

// Navigate to messages inbox
function goToMessages() {
  navigate('messages');
}

// Navigate to conversation with specific broker
function goToConversation(otherUserId) {
  window.currentConversationUserId = otherUserId;
  navigate('conversation');
}

// Render broker profile page
async function renderBrokerProfile() {
  const brokerId = window.currentBrokerId;
  const app = document.getElementById('app');

  app.innerHTML = `
    ${renderNav()}
    <div class="max-w-7xl mx-auto px-6 py-8">
      <div id="broker-content">Loading...</div>
    </div>
  `;

  try {
    const res = await fetch(`/api/brokers/${brokerId}`);
    const data = await res.json();
    const broker = data.broker;
    const listings = data.listings;

    const isOwnProfile = currentUser && currentUser.id === broker.id;

    document.getElementById('broker-content').innerHTML = `
      <!-- Header -->
      <div class="glass rounded-2xl p-8 mb-8">
        <div class="flex gap-6 items-start">
          ${broker.photo_url
            ? `<img src="${broker.photo_url}" alt="${broker.name}" class="w-32 h-32 rounded-full object-cover">`
            : `<div class="w-32 h-32 rounded-full bg-brand-500/20 flex items-center justify-center">
                 <svg class="w-16 h-16 text-brand-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                   <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/>
                 </svg>
               </div>`
          }
          <div class="flex-1">
            <div class="flex items-start justify-between mb-4">
              <div>
                <h1 class="font-display text-4xl font-bold mb-2">${broker.name}</h1>
                ${broker.company ? `<p class="text-xl text-brand-500 mb-2">${broker.company}</p>` : ''}
                ${broker.license_number ? `<p class="text-sm text-gray-400">License: ${broker.license_number}</p>` : ''}
              </div>
              ${isOwnProfile ? `
                <button onclick="goToEditProfile()" class="btn-primary px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2">
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/>
                  </svg>
                  Edit Profile
                </button>
              ` : `
                <button onclick="contactBroker(${broker.id}, null)" class="btn-primary px-6 py-3 rounded-lg font-semibold flex items-center gap-2">
                  <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"/>
                  </svg>
                  Contact Broker
                </button>
              `}
            </div>

            ${broker.bio ? `<p class="text-gray-300 mb-4">${broker.bio}</p>` : ''}

            <div class="flex flex-wrap gap-4 text-sm">
              ${broker.email ? `
                <a href="mailto:${broker.email}" class="flex items-center gap-2 text-gray-400 hover:text-brand-500">
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/>
                  </svg>
                  ${broker.email}
                </a>
              ` : ''}
              ${broker.phone ? `
                <a href="tel:${broker.phone}" class="flex items-center gap-2 text-gray-400 hover:text-brand-500">
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"/>
                  </svg>
                  ${broker.phone}
                </a>
              ` : ''}
              ${broker.years_experience ? `
                <span class="flex items-center gap-2 text-gray-400">
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/>
                  </svg>
                  ${broker.years_experience} years experience
                </span>
              ` : ''}
            </div>

            ${broker.specialties && broker.specialties.length > 0 ? `
              <div class="flex flex-wrap gap-2 mt-4">
                ${broker.specialties.map(s => `
                  <span class="px-3 py-1 rounded-lg bg-brand-500/10 text-brand-500 text-sm">${s}</span>
                `).join('')}
              </div>
            ` : ''}
          </div>
        </div>
      </div>

      <!-- Active Listings -->
      <div>
        <h2 class="font-display text-2xl font-bold mb-6">Active Listings (${listings.length})</h2>
        ${listings.length > 0 ? `
          <div class="grid md:grid-cols-2 gap-6">
            ${listings.map(listing => renderBrokerListingCard(listing)).join('')}
          </div>
        ` : `
          <div class="glass rounded-xl p-8 text-center">
            <p class="text-gray-400">No active listings</p>
          </div>
        `}
      </div>
    `;
  } catch (error) {
    console.error('Failed to load broker profile:', error);
    document.getElementById('broker-content').innerHTML = `
      <div class="glass rounded-xl p-8 text-center">
        <p class="text-red-400">Failed to load broker profile. Please try again.</p>
      </div>
    `;
  }
}

function renderBrokerListingCard(listing) {
  const photos = typeof listing.photos === 'string' ? JSON.parse(listing.photos) : listing.photos;
  const primaryPhoto = photos && photos.length > 0 ? photos[0] : null;

  return `
    <div class="glass rounded-xl overflow-hidden hover:border-brand-500/30 transition cursor-pointer" onclick="viewListing(${listing.id})">
      ${primaryPhoto
        ? `<div class="h-48 bg-cover bg-center" style="background-image: url('${primaryPhoto}')"></div>`
        : `<div class="h-48 bg-surface-100 flex items-center justify-center">
             <svg class="w-12 h-12 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
               <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"/>
             </svg>
           </div>`
      }
      <div class="p-4">
        <h3 class="font-display font-semibold text-lg mb-1">${listing.address}</h3>
        <p class="text-sm text-gray-400 mb-2">${listing.city || ''}, ${listing.state || ''}</p>
        <div class="font-display text-xl font-bold text-brand-500">
          ${listing.price ? '$' + formatNumber(listing.price) : 'Contact for Price'}
        </div>
        ${listing.square_feet ? `<p class="text-sm text-gray-400 mt-1">${formatNumber(listing.square_feet)} SF</p>` : ''}
      </div>
    </div>
  `;
}

// Render edit profile page
async function renderEditProfile() {
  const app = document.getElementById('app');

  app.innerHTML = `
    ${renderNav()}
    <div class="max-w-3xl mx-auto px-6 py-8">
      <div class="mb-8">
        <h1 class="font-display text-4xl font-bold mb-2">Edit Profile</h1>
        <p class="text-gray-400">Update your broker profile information</p>
      </div>
      <div id="profile-content">Loading...</div>
    </div>
  `;

  try {
    const res = await fetch('/api/brokers/profile/me');
    const data = await res.json();
    const broker = data.broker;

    document.getElementById('profile-content').innerHTML = `
      <form onsubmit="handleUpdateProfile(event)" class="space-y-6">
        <!-- Photo Upload -->
        <div class="glass rounded-xl p-6">
          <label class="block text-sm text-gray-400 mb-3">Profile Photo</label>
          <div class="flex items-center gap-6">
            ${broker.photo_url
              ? `<img id="preview-photo" src="${broker.photo_url}" class="w-24 h-24 rounded-full object-cover">`
              : `<div id="preview-photo" class="w-24 h-24 rounded-full bg-brand-500/20 flex items-center justify-center">
                   <svg class="w-12 h-12 text-brand-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                     <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/>
                   </svg>
                 </div>`
            }
            <div>
              <input type="file" id="photo-input" accept="image/*" class="hidden" onchange="previewPhoto(event)">
              <button type="button" onclick="document.getElementById('photo-input').click()" class="btn-primary px-4 py-2 rounded-lg text-sm font-medium">
                Upload Photo
              </button>
              <p class="text-xs text-gray-500 mt-2">JPG, PNG or GIF • Max 5MB</p>
            </div>
          </div>
        </div>

        <div class="glass rounded-xl p-6 space-y-4">
          <div>
            <label class="block text-sm text-gray-400 mb-2">Name *</label>
            <input type="text" id="name" value="${broker.name || ''}" required
                   class="w-full px-4 py-3 rounded-lg input-dark text-white">
          </div>

          <div>
            <label class="block text-sm text-gray-400 mb-2">Company</label>
            <input type="text" id="company" value="${broker.company || ''}"
                   class="w-full px-4 py-3 rounded-lg input-dark text-white">
          </div>

          <div class="grid md:grid-cols-2 gap-4">
            <div>
              <label class="block text-sm text-gray-400 mb-2">Email</label>
              <input type="email" value="${broker.email}" disabled
                     class="w-full px-4 py-3 rounded-lg input-dark text-gray-500 cursor-not-allowed">
              <p class="text-xs text-gray-500 mt-1">Email cannot be changed</p>
            </div>
            <div>
              <label class="block text-sm text-gray-400 mb-2">Phone</label>
              <input type="tel" id="phone" value="${broker.phone || ''}"
                     class="w-full px-4 py-3 rounded-lg input-dark text-white" placeholder="(555) 123-4567">
            </div>
          </div>

          <div>
            <label class="block text-sm text-gray-400 mb-2">Bio</label>
            <textarea id="bio" rows="4"
                      class="w-full px-4 py-3 rounded-lg input-dark text-white resize-none"
                      placeholder="Tell other brokers about yourself and your experience...">${broker.bio || ''}</textarea>
          </div>

          <div class="grid md:grid-cols-2 gap-4">
            <div>
              <label class="block text-sm text-gray-400 mb-2">License Number</label>
              <input type="text" id="license_number" value="${broker.license_number || ''}"
                     class="w-full px-4 py-3 rounded-lg input-dark text-white">
            </div>
            <div>
              <label class="block text-sm text-gray-400 mb-2">Years of Experience</label>
              <input type="number" id="years_experience" value="${broker.years_experience || ''}"
                     class="w-full px-4 py-3 rounded-lg input-dark text-white" min="0" max="50">
            </div>
          </div>

          <div>
            <label class="block text-sm text-gray-400 mb-2">Specialties</label>
            <input type="text" id="specialties" value="${broker.specialties ? broker.specialties.join(', ') : ''}"
                   class="w-full px-4 py-3 rounded-lg input-dark text-white"
                   placeholder="e.g., Office, Retail, Industrial (comma-separated)">
            <p class="text-xs text-gray-500 mt-1">Separate multiple specialties with commas</p>
          </div>
        </div>

        <div id="profile-error" class="text-red-400 text-sm hidden"></div>
        <div id="profile-success" class="text-green-400 text-sm hidden"></div>

        <div class="flex gap-4">
          <button type="submit" class="btn-primary px-6 py-3 rounded-lg font-semibold">
            Save Changes
          </button>
          <button type="button" onclick="viewBrokerProfile(${broker.id})" class="glass px-6 py-3 rounded-lg font-medium hover:bg-white/5 transition">
            Cancel
          </button>
        </div>
      </form>
    `;
  } catch (error) {
    console.error('Failed to load profile:', error);
    document.getElementById('profile-content').innerHTML = `
      <div class="glass rounded-xl p-8 text-center">
        <p class="text-red-400">Failed to load profile. Please try again.</p>
      </div>
    `;
  }
}

function previewPhoto(event) {
  const file = event.target.files[0];
  if (file) {
    const reader = new FileReader();
    reader.onload = function(e) {
      const preview = document.getElementById('preview-photo');
      if (preview.tagName === 'IMG') {
        preview.src = e.target.result;
      } else {
        preview.outerHTML = `<img id="preview-photo" src="${e.target.result}" class="w-24 h-24 rounded-full object-cover">`;
      }
    };
    reader.readAsDataURL(file);
  }
}

async function handleUpdateProfile(event) {
  event.preventDefault();

  const errorDiv = document.getElementById('profile-error');
  const successDiv = document.getElementById('profile-success');
  errorDiv.classList.add('hidden');
  successDiv.classList.add('hidden');

  const formData = new FormData();
  formData.append('name', document.getElementById('name').value);
  formData.append('company', document.getElementById('company').value);
  formData.append('phone', document.getElementById('phone').value);
  formData.append('bio', document.getElementById('bio').value);
  formData.append('license_number', document.getElementById('license_number').value);
  formData.append('years_experience', document.getElementById('years_experience').value);
  formData.append('specialties', document.getElementById('specialties').value);

  const photoInput = document.getElementById('photo-input');
  if (photoInput.files[0]) {
    formData.append('photo', photoInput.files[0]);
  }

  try {
    const res = await fetch('/api/brokers/profile/me', {
      method: 'PATCH',
      body: formData
    });

    const data = await res.json();

    if (!res.ok) {
      throw new Error(data.error || 'Failed to update profile');
    }

    successDiv.textContent = 'Profile updated successfully!';
    successDiv.classList.remove('hidden');

    // Update current user
    currentUser = { ...currentUser, ...data.broker };

    // Redirect to profile after 1 second
    setTimeout(() => {
      viewBrokerProfile(currentUser.id);
    }, 1000);
  } catch (error) {
    console.error('Update profile error:', error);
    errorDiv.textContent = error.message;
    errorDiv.classList.remove('hidden');
  }
}

// Contact broker modal/form
function contactBroker(brokerId, listingId = null) {
  const modal = document.createElement('div');
  modal.className = 'fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-6';
  modal.onclick = (e) => {
    if (e.target === modal) modal.remove();
  };

  modal.innerHTML = `
    <div class="glass rounded-2xl p-8 max-w-lg w-full" onclick="event.stopPropagation()">
      <h2 class="font-display text-2xl font-bold mb-6">Contact Broker</h2>
      <form onsubmit="handleSendMessage(event, ${brokerId}, ${listingId}, this.closest('.fixed'))" class="space-y-4">
        <div>
          <label class="block text-sm text-gray-400 mb-2">Subject</label>
          <input type="text" id="message-subject" class="w-full px-4 py-3 rounded-lg input-dark text-white"
                 placeholder="Property inquiry">
        </div>
        <div>
          <label class="block text-sm text-gray-400 mb-2">Message *</label>
          <textarea id="message-text" rows="6" required
                    class="w-full px-4 py-3 rounded-lg input-dark text-white resize-none"
                    placeholder="I'm interested in this property..."></textarea>
        </div>
        <div id="send-error" class="text-red-400 text-sm hidden"></div>
        <div class="flex gap-3">
          <button type="submit" class="btn-primary px-6 py-3 rounded-lg font-semibold flex-1">
            Send Message
          </button>
          <button type="button" onclick="this.closest('.fixed').remove()"
                  class="glass px-6 py-3 rounded-lg font-medium hover:bg-white/5 transition">
            Cancel
          </button>
        </div>
      </form>
    </div>
  `;

  document.body.appendChild(modal);
}

async function handleSendMessage(event, toBrokerId, listingId, modalElement) {
  event.preventDefault();

  const errorDiv = document.getElementById('send-error');
  errorDiv.classList.add('hidden');

  const subject = document.getElementById('message-subject').value;
  const message = document.getElementById('message-text').value;

  try {
    const res = await fetch('/api/messages', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        to_user_id: toBrokerId,
        listing_id: listingId,
        subject,
        message
      })
    });

    const data = await res.json();

    if (!res.ok) {
      throw new Error(data.error || 'Failed to send message');
    }

    modalElement.remove();
    alert('Message sent successfully!');
  } catch (error) {
    console.error('Send message error:', error);
    errorDiv.textContent = error.message;
    errorDiv.classList.remove('hidden');
  }
}

// Render messages inbox
async function renderMessages() {
  const app = document.getElementById('app');

  app.innerHTML = `
    ${renderNav()}
    <div class="max-w-7xl mx-auto px-6 py-8">
      <div class="mb-8">
        <h1 class="font-display text-4xl font-bold mb-2">Messages</h1>
        <p class="text-gray-400">Broker-to-broker communications</p>
      </div>

      <!-- Tabs -->
      <div class="flex gap-4 mb-6 border-b border-white/10">
        <button onclick="switchMessageTab('inbox')" id="tab-inbox" class="px-4 py-2 font-medium border-b-2 border-brand-500 text-brand-500">
          Inbox
        </button>
        <button onclick="switchMessageTab('sent')" id="tab-sent" class="px-4 py-2 font-medium border-b-2 border-transparent text-gray-400 hover:text-white">
          Sent
        </button>
      </div>

      <div id="messages-content">Loading...</div>
    </div>
  `;

  window.currentMessageTab = 'inbox';
  loadMessages('inbox');
}

async function switchMessageTab(tab) {
  window.currentMessageTab = tab;

  // Update tab styles
  document.getElementById('tab-inbox').className = tab === 'inbox'
    ? 'px-4 py-2 font-medium border-b-2 border-brand-500 text-brand-500'
    : 'px-4 py-2 font-medium border-b-2 border-transparent text-gray-400 hover:text-white';
  document.getElementById('tab-sent').className = tab === 'sent'
    ? 'px-4 py-2 font-medium border-b-2 border-brand-500 text-brand-500'
    : 'px-4 py-2 font-medium border-b-2 border-transparent text-gray-400 hover:text-white';

  loadMessages(tab);
}

async function loadMessages(tab) {
  const content = document.getElementById('messages-content');
  content.innerHTML = '<div class="text-center text-gray-400 py-8">Loading...</div>';

  try {
    const endpoint = tab === 'inbox' ? '/api/messages/inbox' : '/api/messages/sent';
    const res = await fetch(endpoint);
    const data = await res.json();

    if (data.messages.length === 0) {
      content.innerHTML = `
        <div class="glass rounded-2xl p-12 text-center">
          <div class="w-20 h-20 rounded-2xl bg-brand-500/20 flex items-center justify-center mx-auto mb-6">
            <svg class="w-10 h-10 text-brand-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"/>
            </svg>
          </div>
          <h3 class="font-display text-2xl font-semibold mb-3">No messages yet</h3>
          <p class="text-gray-400">When brokers contact you, messages will appear here</p>
        </div>
      `;
      return;
    }

    content.innerHTML = `
      <div class="space-y-3">
        ${data.messages.map(msg => renderMessageCard(msg, tab)).join('')}
      </div>
    `;
  } catch (error) {
    console.error('Failed to load messages:', error);
    content.innerHTML = `
      <div class="glass rounded-xl p-8 text-center">
        <p class="text-red-400">Failed to load messages. Please try again.</p>
      </div>
    `;
  }
}

function renderMessageCard(msg, tab) {
  const isInbox = tab === 'inbox';
  const otherUser = isInbox
    ? { name: msg.sender_name, email: msg.sender_email, company: msg.sender_company, photo: msg.sender_photo }
    : { name: msg.recipient_name, email: msg.recipient_email, company: msg.recipient_company };

  return `
    <div class="glass rounded-xl p-6 hover:border-brand-500/30 transition cursor-pointer ${!msg.read && isInbox ? 'border-brand-500/50' : ''}"
         onclick="goToConversation(${isInbox ? msg.from_user_id : msg.to_user_id})">
      <div class="flex gap-4">
        ${otherUser.photo
          ? `<img src="${otherUser.photo}" class="w-12 h-12 rounded-full object-cover">`
          : `<div class="w-12 h-12 rounded-full bg-brand-500/20 flex items-center justify-center flex-shrink-0">
               <svg class="w-6 h-6 text-brand-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                 <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/>
               </svg>
             </div>`
        }
        <div class="flex-1 min-w-0">
          <div class="flex items-start justify-between mb-2">
            <div class="flex items-center gap-2">
              <span class="font-semibold">${otherUser.name}</span>
              ${!msg.read && isInbox ? '<span class="w-2 h-2 rounded-full bg-brand-500"></span>' : ''}
            </div>
            <span class="text-sm text-gray-500">${formatDate(msg.created_at)}</span>
          </div>
          ${otherUser.company ? `<p class="text-sm text-gray-400">${otherUser.company}</p>` : ''}
          ${msg.subject ? `<p class="text-sm font-medium text-gray-300 mt-2">${msg.subject}</p>` : ''}
          <p class="text-sm text-gray-400 mt-1 truncate">${msg.message}</p>
          ${msg.listing_address ? `
            <div class="flex items-center gap-2 mt-2 text-xs text-brand-500">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"/>
              </svg>
              Re: ${msg.listing_address}
            </div>
          ` : ''}
        </div>
      </div>
    </div>
  `;
}
