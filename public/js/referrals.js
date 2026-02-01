// Referral system frontend

// Get referral data and render card
async function loadReferralCard() {
  try {
    const res = await fetch('/api/referrals/my-referral');
    if (!res.ok) throw new Error('Failed to load referral data');

    const data = await res.json();
    return renderReferralCard(data);
  } catch (error) {
    console.error('Referral card error:', error);
    return '';
  }
}

// Render referral card
function renderReferralCard(data) {
  const { referral_code, referral_url, stats } = data;

  return `
    <div class="glass rounded-2xl p-6 transition-all stat-card">
      <div class="flex items-start justify-between mb-4">
        <div>
          <h3 class="font-display text-xl font-bold mb-1">Invite Brokers</h3>
          <p class="text-gray-400 text-sm">Share PropPulse and earn rewards</p>
        </div>
        <svg class="w-8 h-8 text-brand-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"/>
        </svg>
      </div>

      <div class="grid grid-cols-3 gap-4 mb-4">
        <div class="bg-white/5 rounded-lg p-3 text-center">
          <div class="text-2xl font-bold text-brand-500">${stats.total_referrals}</div>
          <div class="text-xs text-gray-400 mt-1">Invited</div>
        </div>
        <div class="bg-white/5 rounded-lg p-3 text-center">
          <div class="text-2xl font-bold text-green-400">${stats.active_referrals}</div>
          <div class="text-xs text-gray-400 mt-1">Active</div>
        </div>
        <div class="bg-white/5 rounded-lg p-3 text-center">
          <div class="text-2xl font-bold text-purple-400">${stats.total_credits}</div>
          <div class="text-xs text-gray-400 mt-1">Months Free</div>
        </div>
      </div>

      <div class="space-y-3">
        <div>
          <label class="text-xs text-gray-400 mb-1 block">Your Referral Link</label>
          <div class="flex gap-2">
            <input
              type="text"
              id="referral-link-input"
              value="${referral_url}"
              readonly
              class="flex-1 input-dark px-3 py-2 rounded-lg text-sm"
            />
            <button
              onclick="copyReferralLink('${referral_url}')"
              class="btn-primary px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 whitespace-nowrap"
            >
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"/>
              </svg>
              Copy
            </button>
          </div>
        </div>

        <div class="bg-blue-500/10 border border-blue-500/20 rounded-lg p-3">
          <div class="text-sm font-medium text-blue-300 mb-1">💰 Rewards</div>
          <ul class="text-xs text-gray-300 space-y-1">
            <li>• You get 1 month free per referral</li>
            <li>• They get 10% off first 3 months</li>
          </ul>
        </div>
      </div>
    </div>
  `;
}

// Copy referral link to clipboard
async function copyReferralLink(url) {
  try {
    await navigator.clipboard.writeText(url);

    // Visual feedback
    const btn = event.target.closest('button');
    const originalHTML = btn.innerHTML;
    btn.innerHTML = `
      <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/>
      </svg>
      Copied!
    `;
    btn.classList.add('bg-green-500');

    setTimeout(() => {
      btn.innerHTML = originalHTML;
      btn.classList.remove('bg-green-500');
    }, 2000);

    trackButtonClick('copy_referral_link');
  } catch (error) {
    console.error('Copy failed:', error);
    alert('Failed to copy link. Please copy manually.');
  }
}

// Handle /r/:code redirects on init
function handleReferralRedirect() {
  const path = window.location.pathname;
  const match = path.match(/^\/r\/([A-Z0-9]+)$/i);

  if (match) {
    const code = match[1];

    // Store in sessionStorage for signup
    sessionStorage.setItem('referral_code', code.toUpperCase());

    // Track the click
    fetch(`/api/referrals/track-click/${code}`, { method: 'POST' })
      .then(res => res.json())
      .then(data => {
        console.log('[Referral] Code tracked:', code);
      })
      .catch(err => {
        console.error('[Referral] Track failed:', err);
      });

    // Redirect to signup with indicator
    currentPage = 'signup';
    window.history.replaceState({}, '', '/signup?ref=' + code);
    render();
  }
}
