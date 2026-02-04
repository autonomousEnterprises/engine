// CREma de la CRE Frontend App
let currentUser = null;
let currentPage = 'landing';
let currentListingId = null;

// ============== ANALYTICS ==============
// Simple analytics tracking - sends events to our backend
async function trackEvent(eventName, eventData = {}) {
  try {
    const payload = {
      event: eventName,
      data: eventData,
      page: currentPage,
      url: window.location.href,
      referrer: document.referrer,
      timestamp: new Date().toISOString(),
      user_id: currentUser?.id || null,
      session_id: getSessionId()
    };

    // Fire and forget - don't block UI
    fetch('/api/analytics/track', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    }).catch(() => {}); // Silently fail

    // Also log to console for debugging
    console.log('[Analytics]', eventName, eventData);
  } catch (e) {
    // Analytics should never break the app
  }
}

function getSessionId() {
  let sessionId = sessionStorage.getItem('propertip_session');
  if (!sessionId) {
    sessionId = 'ses_' + Math.random().toString(36).substr(2, 9) + Date.now().toString(36);
    sessionStorage.setItem('propertip_session', sessionId);
  }
  return sessionId;
}

function trackPageView(pageName) {
  trackEvent('page_view', { page_name: pageName });
}

function trackButtonClick(buttonName, context = {}) {
  trackEvent('button_click', { button: buttonName, ...context });
}

// Initialize app
async function init() {
  // Handle /r/:code redirects first
  if (typeof handleReferralRedirect === 'function') {
    handleReferralRedirect();
  }

  await checkAuth();
  render();
  trackPageView(currentPage);
}

// Check authentication status
async function checkAuth() {
  try {
    const res = await fetch('/api/auth/me');
    const data = await res.json();
    currentUser = data.user;
    if (currentUser) {
      currentPage = 'dashboard';
    }
  } catch (error) {
    console.error('Auth check failed:', error);
  }
}

// Main render function
function render() {
  const app = document.getElementById('app');
  
  if (!currentUser) {
    if (currentPage === 'signup') {
      app.innerHTML = renderSignup();
    } else if (currentPage === 'login') {
      app.innerHTML = renderLogin();
    } else if (currentPage === 'pricing') {
      app.innerHTML = renderPricing();
    } else {
      app.innerHTML = renderLanding();
    }
  } else {
    switch (currentPage) {
      case 'property':
        renderPropertyDetail();
        break;
      case 'alerts':
        renderAlerts();
        break;
      case 'search':
        renderSearch();
        break;
      case 'create-listing':
        renderCreateListing();
        break;
      case 'listing-success':
        renderListingSuccess();
        break;
      case 'marketplace':
        renderMarketplace();
        break;
      case 'listing-detail':
        renderListingDetail();
        break;
      case 'my-listings':
        renderMyListings();
        break;
      case 'my-leads':
        renderMyLeads();
        break;
      case 'saved-searches':
        renderSavedSearches();
        break;
      case 'broker-profile':
        renderBrokerProfile();
        break;
      case 'edit-profile':
        renderEditProfile();
        break;
      case 'messages':
        renderMessages();
        break;
      default:
        renderDashboard();
    }
  }
}

// Landing page
function renderLanding() {
  return `
    <div class="min-h-screen">
      <!-- Nav -->
      <nav class="border-b border-white/5 px-6 py-4">
        <div class="max-w-7xl mx-auto flex justify-between items-center">
          <div class="flex items-center gap-2">
            <div class="w-8 h-8 rounded-lg bg-[#1a1a2e] flex items-center justify-center">
              <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none">
                <path d="M12 4L12 16M12 4L8 8M12 4L16 8" stroke="#3b82f6" stroke-width="2.5" stroke-linecap="square"/>
                <rect x="10" y="18" width="4" height="2" fill="#3b82f6"/>
              </svg>
            </div>
            <span class="font-display font-bold text-xl text-brand-500">CREma de la CRE</span>
          </div>
          <div class="flex gap-4 items-center">
            <button onclick="navigate('pricing')" class="px-4 py-2 text-gray-300 hover:text-white transition font-medium">Pricing</button>
            <button onclick="navigate('login')" class="px-4 py-2 text-gray-400 hover:text-white transition">Sign In</button>
            <button onclick="navigate('signup')" class="btn-primary px-5 py-2 rounded-lg font-medium">Get Started</button>
          </div>
        </div>
      </nav>

      <!-- Hero -->
      <div class="max-w-7xl mx-auto px-6 pt-20 pb-32">
        <div class="text-center max-w-3xl mx-auto">
          <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full glass text-sm text-brand-500 mb-6">
            <span class="w-2 h-2 rounded-full bg-brand-500 pulse-dot"></span>
            YOUR $99/MONTH CRE EMPIRE
          </div>
          <h1 class="font-display text-5xl md:text-6xl font-bold mb-6 leading-tight">
            Why Pay CoStar <span class="text-accent-500">$500+/month</span><br/>
            <span class="text-brand-500">When We're $99?</span>
          </h1>
          <p class="text-xl text-gray-400 mb-10 leading-relaxed">
            Real-time property tracking, ownership alerts, and AI-powered CRE intelligence.
            Everything brokers need at a fraction of the cost. <span class="text-brand-500 font-semibold">Join 500+ brokers saving $5,000/year.</span>
          </p>
          <div class="flex flex-col md:flex-row gap-4 justify-center items-center">
            <button onclick="navigate('pricing')" class="btn-primary px-8 py-3 rounded-lg font-semibold text-lg">START 14-DAY FREE TRIAL</button>
            <button onclick="showDemoModal(); trackButtonClick('demo_button', {location: 'hero'})" class="px-8 py-3 rounded-lg font-medium glass hover:bg-white/5 transition flex items-center gap-2 group">
              <svg class="w-5 h-5 group-hover:scale-110 transition" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z"/>
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
              </svg>
              Watch Demo
            </button>
          </div>
          <p class="text-center text-sm text-gray-500 mt-4">👉 <span class="text-gray-400">See real competitor intel in the demo</span></p>
        </div>

        <!-- Features -->
        <div class="grid md:grid-cols-3 gap-6 mt-24">
          <div class="glass rounded-2xl p-6 hover:border-brand-500/30 transition">
            <div class="w-12 h-12 rounded-xl bg-brand-500/10 flex items-center justify-center mb-4">
              <svg class="w-6 h-6 text-brand-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
              </svg>
            </div>
            <h3 class="font-display font-semibold text-lg mb-2">Deep Property Research</h3>
            <p class="text-gray-400">AI scours county records, SEC filings, news, and public data to build comprehensive property profiles.</p>
          </div>
          <div class="glass rounded-2xl p-6 hover:border-brand-500/30 transition">
            <div class="w-12 h-12 rounded-xl bg-brand-500/10 flex items-center justify-center mb-4">
              <svg class="w-6 h-6 text-brand-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"/>
              </svg>
            </div>
            <h3 class="font-display font-semibold text-lg mb-2">Real-Time Alerts</h3>
            <p class="text-gray-400">Get notified the moment tracked properties change - sales, refinancing, tenant moves, ownership transfers.</p>
          </div>
          <div class="glass rounded-2xl p-6 hover:border-brand-500/30 transition">
            <div class="w-12 h-12 rounded-xl bg-brand-500/10 flex items-center justify-center mb-4">
              <svg class="w-6 h-6 text-brand-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"/>
              </svg>
            </div>
            <h3 class="font-display font-semibold text-lg mb-2">Market Intelligence</h3>
            <p class="text-gray-400">Compare cap rates, track ownership patterns, and identify opportunities before they hit the market.</p>
          </div>
        </div>

        <!-- 24/7 AI Assistant Callout -->
        <div class="mt-12 glass rounded-2xl p-8 border border-brand-500/20">
          <div class="flex items-center gap-4 mb-4">
            <div class="w-16 h-16 rounded-2xl bg-brand-500/20 flex items-center justify-center flex-shrink-0">
              <svg class="w-8 h-8 text-brand-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"/>
              </svg>
            </div>
            <div>
              <h3 class="font-display font-semibold text-xl mb-1">24/7 AI Assistance Included</h3>
              <p class="text-gray-400">Like having a research analyst on speed dial</p>
            </div>
          </div>
          <p class="text-gray-300">
            Every founding member gets instant access to our AI assistant. Ask questions about properties,
            interpret data, understand CRE metrics, or get help using CREma de la CRE features — anytime, anywhere.
            No extra cost, no limits.
          </p>
        </div>
      </div>
    </div>
  `;
}

// Login page
function renderLogin() {
  return `
    <div class="min-h-screen flex items-center justify-center p-6">
      <div class="w-full max-w-md">
        <div class="text-center mb-8">
          <div class="inline-flex items-center gap-2 mb-4">
            <div class="w-10 h-10 rounded-xl bg-[#1a1a2e] flex items-center justify-center">
              <svg class="w-6 h-6" viewBox="0 0 24 24" fill="none">
                <path d="M12 4L12 16M12 4L8 8M12 4L16 8" stroke="#3b82f6" stroke-width="2.5" stroke-linecap="square"/>
                <rect x="10" y="18" width="4" height="2" fill="#3b82f6"/>
              </svg>
            </div>
            <span class="font-display font-bold text-2xl text-brand-500">Propertip</span>
          </div>
          <h1 class="font-display text-3xl font-bold mb-2">Welcome back</h1>
          <p class="text-gray-400">Sign in to your account</p>
        </div>

        <form onsubmit="handleLogin(event)" class="glass rounded-2xl p-6 space-y-4">
          <div>
            <label class="block text-sm text-gray-400 mb-2">Email</label>
            <input type="email" id="login-email" required 
                   class="w-full px-4 py-3 rounded-lg input-dark text-white" 
                   placeholder="you@company.com">
          </div>
          <div>
            <label class="block text-sm text-gray-400 mb-2">Password</label>
            <input type="password" id="login-password" required 
                   class="w-full px-4 py-3 rounded-lg input-dark text-white" 
                   placeholder="••••••••">
          </div>
          <div id="login-error" class="text-red-400 text-sm hidden"></div>
          <button type="submit" class="w-full btn-primary py-3 rounded-lg font-semibold">Sign In</button>
        </form>

        <p class="text-center text-gray-400 mt-6">
          Don't have an account? 
          <button onclick="navigate('signup')" class="text-brand-500 hover:underline">Sign up</button>
        </p>
        <p class="text-center mt-2">
          <button onclick="navigate('landing')" class="text-gray-500 hover:text-gray-400">← Back to home</button>
        </p>
      </div>
    </div>
  `;
}

// Pricing page
function renderPricing() {
  const spotsRemaining = 7; // Track manually for now

  return `
    <div class="min-h-screen">
      <!-- Nav -->
      <nav class="border-b border-white/5 px-6 py-4">
        <div class="max-w-7xl mx-auto flex justify-between items-center">
          <div class="flex items-center gap-2">
            <div class="w-8 h-8 rounded-lg bg-[#1a1a2e] flex items-center justify-center">
              <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none">
                <path d="M12 4L12 16M12 4L8 8M12 4L16 8" stroke="#3b82f6" stroke-width="2.5" stroke-linecap="square"/>
                <rect x="10" y="18" width="4" height="2" fill="#3b82f6"/>
              </svg>
            </div>
            <span class="font-display font-bold text-xl text-brand-500">CREma de la CRE</span>
          </div>
          <div class="flex gap-4">
            <button onclick="navigate('landing')" class="px-4 py-2 text-gray-400 hover:text-white transition">← Back</button>
          </div>
        </div>
      </nav>

      <!-- Pricing Content -->
      <div class="max-w-4xl mx-auto px-6 py-16">
        <!-- VIP Founder Badge -->
        <div class="text-center mb-8">
          <div class="inline-flex items-center gap-2 px-4 py-2 rounded-full glass text-sm text-yellow-400 mb-4">
            <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
              <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/>
            </svg>
            VIP Founder Offer
          </div>
          <h1 class="font-display text-5xl font-bold mb-4">
            Build Your <span class="text-brand-500">$99/Month CRE Empire</span>
          </h1>
          <p class="text-xl text-gray-400 mb-2">
            <span class="text-brand-500 font-semibold">14-day free trial</span> · Then just $99/month · Cancel anytime
          </p>
          <div class="inline-flex items-center gap-2 text-yellow-400 font-medium">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/>
            </svg>
            Only ${spotsRemaining} of 10 spots remaining
          </div>
        </div>

        <!-- Main Pricing Card -->
        <div class="glass rounded-3xl p-8 md:p-12 mb-12 glow">
          <div class="flex flex-col md:flex-row justify-between items-center gap-8">
            <!-- Price -->
            <div class="text-center md:text-left">
              <div class="text-gray-400 text-sm mb-2">VIP Founder Plan</div>
              <div class="flex items-baseline gap-2 mb-4">
                <span class="text-5xl font-bold text-brand-500">$99</span>
                <span class="text-gray-400 text-xl">/month</span>
              </div>
              <div class="space-y-3 text-left">
                <div class="flex items-center gap-3">
                  <svg class="w-5 h-5 text-green-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/>
                  </svg>
                  <span class="text-gray-300">Unlimited property tracking</span>
                </div>
                <div class="flex items-center gap-3">
                  <svg class="w-5 h-5 text-green-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/>
                  </svg>
                  <span class="text-gray-300">Real-time ownership change alerts</span>
                </div>
                <div class="flex items-center gap-3">
                  <svg class="w-5 h-5 text-green-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/>
                  </svg>
                  <span class="text-gray-300">AI-powered market research</span>
                </div>
                <div class="flex items-center gap-3">
                  <svg class="w-5 h-5 text-green-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/>
                  </svg>
                  <span class="text-gray-300">24/7 CRE intelligence assistant</span>
                </div>
                <div class="flex items-center gap-3">
                  <svg class="w-5 h-5 text-yellow-400 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/>
                  </svg>
                  <span class="text-yellow-400 font-semibold">FREE AI tech service for life</span>
                </div>
              </div>
            </div>

            <!-- CTA -->
            <div class="flex-shrink-0">
              <a
                href="https://buy.stripe.com/aFadR95zM5e06883COdjR0e"
                onclick="trackButtonClick('join_now_pricing', {plan: 'vip_founder'})"
                class="btn-primary px-10 py-4 rounded-xl font-bold text-lg inline-block hover:scale-105 transition-transform"
              >
                START 14-DAY FREE TRIAL
              </a>
              <div class="text-center text-sm text-gray-500 mt-3">
                No credit card required · Cancel anytime
              </div>
            </div>
          </div>
        </div>

        <!-- Comparison Table -->
        <div class="glass rounded-2xl p-8 mb-8">
          <h3 class="font-display text-2xl font-bold mb-6 text-center">How We Compare</h3>
          <div class="grid md:grid-cols-2 gap-6">
            <!-- CoStar -->
            <div class="bg-white/5 rounded-xl p-6 border border-white/10">
              <div class="text-gray-400 text-sm mb-2">Traditional Platforms</div>
              <div class="text-2xl font-bold text-gray-300 mb-4">CoStar / LoopNet</div>
              <div class="text-3xl font-bold text-red-400 mb-4">$500-2,000/mo</div>
              <div class="space-y-2 text-sm">
                <div class="flex items-center gap-2 text-gray-400">
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/>
                  </svg>
                  <span>Expensive annual contracts</span>
                </div>
                <div class="flex items-center gap-2 text-gray-400">
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/>
                  </svg>
                  <span>Outdated data (updated quarterly)</span>
                </div>
                <div class="flex items-center gap-2 text-gray-400">
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/>
                  </svg>
                  <span>No AI analysis or insights</span>
                </div>
                <div class="flex items-center gap-2 text-gray-400">
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/>
                  </svg>
                  <span>Complex interface, steep learning curve</span>
                </div>
              </div>
            </div>

            <!-- Propertip -->
            <div class="bg-gradient-to-br from-brand-500/20 to-brand-700/20 rounded-xl p-6 border border-brand-500/50 relative overflow-hidden">
              <div class="absolute top-2 right-2">
                <div class="bg-green-500 text-white text-xs font-bold px-2 py-1 rounded-full">YOU SAVE 80%+</div>
              </div>
              <div class="text-brand-400 text-sm mb-2">Modern AI Platform</div>
              <div class="text-2xl font-bold mb-4">CREma de la CRE</div>
              <div class="text-3xl font-bold text-brand-500 mb-4">$99/mo</div>
              <div class="space-y-2 text-sm">
                <div class="flex items-center gap-2">
                  <svg class="w-4 h-4 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/>
                  </svg>
                  <span>Cancel anytime, no contracts</span>
                </div>
                <div class="flex items-center gap-2">
                  <svg class="w-4 h-4 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/>
                  </svg>
                  <span>Real-time data & instant alerts</span>
                </div>
                <div class="flex items-center gap-2">
                  <svg class="w-4 h-4 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/>
                  </svg>
                  <span>AI-powered insights & analysis</span>
                </div>
                <div class="flex items-center gap-2">
                  <svg class="w-4 h-4 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/>
                  </svg>
                  <span>Simple, modern interface</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Final CTA -->
        <div class="text-center">
          <a
            href="https://buy.stripe.com/aFadR95zM5e06883COdjR0e"
            onclick="trackButtonClick('join_now_bottom', {plan: 'vip_founder'})"
            class="btn-primary px-12 py-4 rounded-xl font-bold text-xl inline-block hover:scale-105 transition-transform"
          >
            Claim Your Founder Spot →
          </a>
          <p class="text-gray-500 text-sm mt-4">
            Secure payment powered by Stripe • Cancel anytime
          </p>
        </div>
      </div>
    </div>
  `;
}

// Signup page
function renderSignup() {
  const urlParams = new URLSearchParams(window.location.search);
  const refCode = urlParams.get('ref') || sessionStorage.getItem('referral_code') || '';

  return `
    <div class="min-h-screen flex items-center justify-center p-6">
      <div class="w-full max-w-md">
        <div class="text-center mb-8">
          <div class="inline-flex items-center gap-2 mb-4">
            <div class="w-10 h-10 rounded-xl bg-[#1a1a2e] flex items-center justify-center">
              <svg class="w-6 h-6" viewBox="0 0 24 24" fill="none">
                <path d="M12 4L12 16M12 4L8 8M12 4L16 8" stroke="#3b82f6" stroke-width="2.5" stroke-linecap="square"/>
                <rect x="10" y="18" width="4" height="2" fill="#3b82f6"/>
              </svg>
            </div>
            <span class="font-display font-bold text-2xl text-brand-500">Propertip</span>
          </div>
          <h1 class="font-display text-3xl font-bold mb-2">Start tracking properties</h1>
          <p class="text-gray-400">Create your free account</p>
        </div>

        ${refCode ? `
          <div class="mb-4 glass rounded-xl p-4 border-2 border-green-500/50 bg-green-500/10">
            <div class="flex items-center gap-2">
              <svg class="w-5 h-5 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/>
              </svg>
              <span class="text-green-400 font-medium">Referral applied! Get 10% off first 3 months</span>
            </div>
          </div>
        ` : ''}

        <form onsubmit="handleSignup(event)" class="glass rounded-2xl p-6 space-y-4">
          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="block text-sm text-gray-400 mb-2">Name</label>
              <input type="text" id="signup-name" required
                     class="w-full px-4 py-3 rounded-lg input-dark text-white"
                     placeholder="Your name">
            </div>
            <div>
              <label class="block text-sm text-gray-400 mb-2">Company</label>
              <input type="text" id="signup-company"
                     class="w-full px-4 py-3 rounded-lg input-dark text-white"
                     placeholder="Company name">
            </div>
          </div>
          <div>
            <label class="block text-sm text-gray-400 mb-2">Email</label>
            <input type="email" id="signup-email" required
                   class="w-full px-4 py-3 rounded-lg input-dark text-white"
                   placeholder="you@company.com">
          </div>
          <div>
            <label class="block text-sm text-gray-400 mb-2">Password</label>
            <input type="password" id="signup-password" required minlength="8"
                   class="w-full px-4 py-3 rounded-lg input-dark text-white"
                   placeholder="Min. 8 characters">
          </div>
          <input type="hidden" id="signup-referral-code" value="${refCode}">
          <div id="signup-error" class="text-red-400 text-sm hidden"></div>
          <button type="submit" class="w-full btn-primary py-3 rounded-lg font-semibold">Create Account</button>
        </form>

        <p class="text-center text-gray-400 mt-6">
          Already have an account?
          <button onclick="navigate('login')" class="text-brand-500 hover:underline">Sign in</button>
        </p>
        <p class="text-center mt-2">
          <button onclick="navigate('landing')" class="text-gray-500 hover:text-gray-400">← Back to home</button>
        </p>
      </div>
    </div>
  `;
}

// Dashboard
async function renderDashboard() {
  const app = document.getElementById('app');

  // Check for payment success in URL
  const urlParams = new URLSearchParams(window.location.search);
  const paymentSuccess = urlParams.get('payment_success');
  const foundingMember = urlParams.get('founding_member');

  app.innerHTML = `
    ${renderNav()}
    <div class="max-w-7xl mx-auto px-6 py-8">
      ${paymentSuccess ? `
        <div class="mb-6 glass rounded-2xl p-6 border-2 border-green-500/50 bg-green-500/10">
          <div class="flex items-start gap-4">
            <div class="flex-shrink-0">
              <svg class="w-8 h-8 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
              </svg>
            </div>
            <div class="flex-1">
              <h3 class="font-display text-xl font-bold text-green-400 mb-2">
                ${foundingMember ? '🎉 Welcome, Founding Member!' : 'Payment Successful!'}
              </h3>
              <p class="text-gray-300 mb-3">
                ${foundingMember
                  ? 'Your VIP Founder subscription is now active. You have unlimited access to all features plus FREE AI tech service for life!'
                  : 'Your subscription is now active. You have full access to all features.'}
              </p>
              <button onclick="window.history.replaceState({}, '', '/dashboard'); this.closest('.glass').remove();"
                      class="text-sm text-green-400 hover:text-green-300 underline">
                Dismiss
              </button>
            </div>
          </div>
        </div>
      ` : ''}
      <div class="flex justify-between items-center mb-8">
        <div>
          <h1 class="font-display text-3xl font-bold">Dashboard</h1>
          <p class="text-gray-400">Welcome back, ${currentUser.name || 'there'}</p>
        </div>
        <button onclick="showTrackModal()" class="btn-primary px-5 py-2.5 rounded-lg font-medium flex items-center gap-2">
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/>
          </svg>
          Track Property
        </button>
      </div>

      <div id="dashboard-content">Loading...</div>
    </div>
    <div id="modal"></div>
  `;

  // Load dashboard data
  try {
    const res = await fetch('/api/dashboard/summary');
    const data = await res.json();
    
    document.getElementById('dashboard-content').innerHTML = `
      <!-- Stats -->
      <div class="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <div class="glass rounded-xl p-5 stat-card transition-all">
          <div class="text-gray-400 text-sm mb-1">Tracked Properties</div>
          <div class="font-display text-3xl font-bold text-brand-500">${data.stats.tracked_properties}</div>
        </div>
        <div class="glass rounded-xl p-5 stat-card transition-all">
          <div class="text-gray-400 text-sm mb-1">Unread Alerts</div>
          <div class="font-display text-3xl font-bold ${data.stats.unread_alerts > 0 ? 'text-amber-500' : ''}">${ data.stats.unread_alerts}</div>
        </div>
        <div class="glass rounded-xl p-5 stat-card transition-all">
          <div class="text-gray-400 text-sm mb-1">Recent Transactions</div>
          <div class="font-display text-3xl font-bold">${data.stats.recent_transactions}</div>
        </div>
        <div class="glass rounded-xl p-5 stat-card transition-all">
          <div class="text-gray-400 text-sm mb-1">Pending Research</div>
          <div class="font-display text-3xl font-bold">${data.stats.pending_research}</div>
        </div>
      </div>

      <div class="grid lg:grid-cols-3 gap-6 mb-6">
        <!-- My Listings Summary -->
        <div class="glass rounded-2xl p-6">
          <div class="flex justify-between items-center mb-4">
            <h2 class="font-display font-semibold text-lg">My Listings</h2>
            <button onclick="navigate('my-listings')" class="text-brand-500 text-sm hover:underline">View all</button>
          </div>
          <div id="dashboard-listings">Loading...</div>
        </div>

        <!-- My Leads Summary -->
        <div class="glass rounded-2xl p-6">
          <div class="flex justify-between items-center mb-4">
            <h2 class="font-display font-semibold text-lg">My Leads</h2>
            <button onclick="navigate('my-leads')" class="text-brand-500 text-sm hover:underline">View all</button>
          </div>
          <div id="dashboard-leads">Loading...</div>
        </div>

        <!-- Recent Alerts -->
        <div class="glass rounded-2xl p-6">
          <div class="flex justify-between items-center mb-4">
            <h2 class="font-display font-semibold text-lg">Recent Alerts</h2>
            <button onclick="navigate('alerts')" class="text-brand-500 text-sm hover:underline">View all</button>
          </div>
          ${data.recent_alerts.length === 0
            ? '<p class="text-gray-500 text-sm">No alerts yet. Track a property to get started.</p>'
            : data.recent_alerts.slice(0, 3).map(alert => `
              <div class="border-b border-white/5 py-3 last:border-0">
                <div class="flex items-start gap-3">
                  <div class="w-8 h-8 rounded-lg ${getAlertColor(alert.alert_type)} flex items-center justify-center flex-shrink-0 mt-0.5">
                    ${getAlertIcon(alert.alert_type)}
                  </div>
                  <div class="flex-1 min-w-0">
                    <div class="font-medium text-sm">${alert.title}</div>
                    <div class="text-xs text-gray-400 truncate">${alert.address}, ${alert.city}</div>
                    <div class="text-xs text-gray-500 mt-1">${formatDate(alert.created_at)}</div>
                  </div>
                </div>
              </div>
            `).join('')
          }
        </div>
      </div>

      <div class="grid lg:grid-cols-2 gap-6 mb-6">
        <!-- Referral Card -->
        <div id="referral-card-container">Loading referral info...</div>

        <!-- Quick Actions -->
        <div class="glass rounded-2xl p-6">
          <h2 class="font-display font-semibold text-lg mb-4">Quick Actions</h2>
          <div class="space-y-3">
            <button onclick="navigate('create-listing')" class="w-full btn-primary py-3 rounded-lg font-medium flex items-center justify-center gap-2">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/>
              </svg>
              Create New Listing
            </button>
            <button onclick="showTrackModal()" class="w-full glass py-3 rounded-lg font-medium hover:bg-white/5 transition flex items-center justify-center gap-2">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/>
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/>
              </svg>
              Track Property
            </button>
            <button onclick="navigate('marketplace')" class="w-full glass py-3 rounded-lg font-medium hover:bg-white/5 transition flex items-center justify-center gap-2">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
              </svg>
              Browse Marketplace
            </button>
          </div>
        </div>
      </div>

      <div class="grid lg:grid-cols-2 gap-6">
        <!-- Recent Transactions -->
        <div class="glass rounded-2xl p-6">
          <h2 class="font-display font-semibold text-lg mb-4">Recent Transactions</h2>
          ${data.recent_transactions.length === 0
            ? '<p class="text-gray-500">No transactions found on tracked properties.</p>'
            : data.recent_transactions.map(tx => `
              <div class="border-b border-white/5 py-3 last:border-0">
                <div class="flex justify-between items-start">
                  <div>
                    <div class="font-medium">${tx.address}</div>
                    <div class="text-sm text-gray-400">${tx.city}, ${tx.state}</div>
                  </div>
                  <div class="text-right">
                    <div class="font-display font-semibold text-brand-500">$${formatNumber(tx.price)}</div>
                    <div class="text-xs text-gray-500">${tx.transaction_type} • ${formatDate(tx.transaction_date)}</div>
                  </div>
                </div>
              </div>
            `).join('')
          }
        </div>
      </div>
    `;

    // Load listings and leads summaries
    loadDashboardListingsAndLeads();

    // Load referral card
    loadReferralCard().then(html => {
      const container = document.getElementById('referral-card-container');
      if (container) container.innerHTML = html;
    });

    // Check if user should see onboarding
    checkOnboardingStatus();
  } catch (error) {
    document.getElementById('dashboard-content').innerHTML = `
      <div class="glass rounded-xl p-8 text-center">
        <p class="text-red-400">Failed to load dashboard. Please try again.</p>
      </div>
    `;
  }
}

// Load listings and leads for dashboard
async function loadDashboardListingsAndLeads() {
  // Load listings
  try {
    const res = await fetch('/api/listings/user/mine');
    const data = await res.json();
    const listingsContainer = document.getElementById('dashboard-listings');

    if (data.listings.length === 0) {
      listingsContainer.innerHTML = '<p class="text-gray-500 text-sm">No listings yet. <button onclick="navigate(\'create-listing\')" class="text-brand-500 hover:underline">Create one</button></p>';
    } else {
      listingsContainer.innerHTML = `
        <div class="space-y-3">
          ${data.listings.slice(0, 3).map(listing => `
            <div class="border-b border-white/5 py-2 last:border-0">
              <div class="flex justify-between items-start">
                <div class="flex-1 min-w-0">
                  <div class="font-medium text-sm truncate">${listing.address}</div>
                  <div class="text-xs text-gray-400">${listing.city || ''}</div>
                </div>
                <span class="text-xs px-2 py-1 rounded ${listing.status === 'active' ? 'bg-green-500/20 text-green-400' : 'bg-gray-500/20 text-gray-400'} ml-2 flex-shrink-0">${listing.status}</span>
              </div>
            </div>
          `).join('')}
          ${data.listings.length > 3 ? `<div class="text-xs text-gray-500 text-center pt-2">+${data.listings.length - 3} more</div>` : ''}
        </div>
      `;
    }
  } catch (error) {
    document.getElementById('dashboard-listings').innerHTML = '<p class="text-red-400 text-sm">Failed to load listings</p>';
  }

  // Load leads
  try {
    const res = await fetch('/api/listings/leads/mine');
    const data = await res.json();
    const leadsContainer = document.getElementById('dashboard-leads');

    if (data.leads.length === 0) {
      leadsContainer.innerHTML = '<p class="text-gray-500 text-sm">No leads yet. Create listings to start receiving inquiries.</p>';
    } else {
      const newLeads = data.leads.filter(l => l.status === 'new').length;
      leadsContainer.innerHTML = `
        <div class="space-y-3">
          <div class="flex items-center justify-between p-3 rounded-lg bg-brand-500/10 border border-brand-500/20">
            <div>
              <div class="text-2xl font-display font-bold text-brand-500">${newLeads}</div>
              <div class="text-xs text-gray-400">New Inquiries</div>
            </div>
            <svg class="w-8 h-8 text-brand-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/>
            </svg>
          </div>
          ${data.leads.slice(0, 2).map(lead => `
            <div class="border-b border-white/5 py-2 last:border-0">
              <div class="font-medium text-sm">${lead.name}</div>
              <div class="text-xs text-gray-400 truncate">${lead.address}</div>
              <div class="text-xs text-gray-500 mt-1">${formatDate(lead.created_at)}</div>
            </div>
          `).join('')}
          ${data.leads.length > 2 ? `<div class="text-xs text-gray-500 text-center pt-2">+${data.leads.length - 2} more</div>` : ''}
        </div>
      `;
    }
  } catch (error) {
    document.getElementById('dashboard-leads').innerHTML = '<p class="text-red-400 text-sm">Failed to load leads</p>';
  }
}

// Navigation
function renderNav() {
  return `
    <nav class="border-b border-white/5 px-6 py-4 sticky top-0 bg-surface/80 backdrop-blur-md z-50">
      <div class="max-w-7xl mx-auto flex justify-between items-center">
        <div class="flex items-center gap-8">
          <div class="flex items-center gap-2">
            <div class="w-8 h-8 rounded-lg bg-[#1a1a2e] flex items-center justify-center">
              <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none">
                <path d="M12 4L12 16M12 4L8 8M12 4L16 8" stroke="#3b82f6" stroke-width="2.5" stroke-linecap="square"/>
                <rect x="10" y="18" width="4" height="2" fill="#3b82f6"/>
              </svg>
            </div>
            <span class="font-display font-bold text-xl text-brand-500">CREma de la CRE</span>
          </div>
          <div class="flex gap-6">
            <button onclick="navigate('dashboard')" class="text-sm ${currentPage === 'dashboard' ? 'text-white' : 'text-gray-400 hover:text-white'} transition">Dashboard</button>
            <button onclick="navigate('marketplace')" class="text-sm ${currentPage === 'marketplace' || currentPage === 'listing-detail' ? 'text-white' : 'text-gray-400 hover:text-white'} transition">Marketplace</button>
            <button onclick="navigate('my-listings')" class="text-sm ${currentPage === 'my-listings' ? 'text-white' : 'text-gray-400 hover:text-white'} transition">My Listings</button>
            <button onclick="navigate('my-leads')" class="text-sm ${currentPage === 'my-leads' ? 'text-white' : 'text-gray-400 hover:text-white'} transition">My Leads</button>
            <button onclick="navigate('messages')" class="text-sm ${currentPage === 'messages' ? 'text-white' : 'text-gray-400 hover:text-white'} transition flex items-center gap-1">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"/>
              </svg>
              Messages
            </button>
            <button onclick="navigate('saved-searches')" class="text-sm ${currentPage === 'saved-searches' ? 'text-white' : 'text-gray-400 hover:text-white'} transition">Saved Searches</button>
            <button onclick="navigate('search')" class="text-sm ${currentPage === 'search' ? 'text-white' : 'text-gray-400 hover:text-white'} transition">Search</button>
          </div>
        </div>
        <div class="flex items-center gap-4">
          <button onclick="navigate('create-listing')" class="btn-primary px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/>
            </svg>
            Create Listing
          </button>
          <button onclick="viewBrokerProfile(${currentUser.id})" class="text-sm text-gray-400 hover:text-white transition flex items-center gap-2">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/>
            </svg>
            My Profile
          </button>
          <button onclick="handleLogout()" class="text-sm text-gray-400 hover:text-white transition">Sign Out</button>
        </div>
      </div>
    </nav>
  `;
}

// Track property modal
function showTrackModal() {
  document.getElementById('modal').innerHTML = `
    <div class="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-6" onclick="closeModal(event)">
      <div class="glass rounded-2xl p-6 w-full max-w-lg" onclick="event.stopPropagation()">
        <h2 class="font-display text-xl font-bold mb-4">Track a Property</h2>
        <form onsubmit="handleTrackProperty(event)" class="space-y-4">
          <div>
            <label class="block text-sm text-gray-400 mb-2">Property Address *</label>
            <input type="text" id="track-address" required 
                   class="w-full px-4 py-3 rounded-lg input-dark text-white" 
                   placeholder="123 Main Street">
          </div>
          <div class="grid grid-cols-3 gap-4">
            <div class="col-span-1">
              <label class="block text-sm text-gray-400 mb-2">City</label>
              <input type="text" id="track-city" 
                     class="w-full px-4 py-3 rounded-lg input-dark text-white" 
                     placeholder="New York">
            </div>
            <div>
              <label class="block text-sm text-gray-400 mb-2">State</label>
              <input type="text" id="track-state" 
                     class="w-full px-4 py-3 rounded-lg input-dark text-white" 
                     placeholder="NY">
            </div>
            <div>
              <label class="block text-sm text-gray-400 mb-2">ZIP</label>
              <input type="text" id="track-zip" 
                     class="w-full px-4 py-3 rounded-lg input-dark text-white" 
                     placeholder="10001">
            </div>
          </div>
          <div>
            <label class="block text-sm text-gray-400 mb-2">Property Type</label>
            <select id="track-type" class="w-full px-4 py-3 rounded-lg input-dark text-white" onchange="toggleLandFields()">
              <option value="">Select type...</option>
              <option value="Office">Office</option>
              <option value="Retail">Retail</option>
              <option value="Industrial">Industrial</option>
              <option value="Multifamily">Multifamily</option>
              <option value="Mixed Use">Mixed Use</option>
              <option value="Hotel">Hotel</option>
              <option value="Commercial Land">Commercial Land</option>
              <option value="Vacant Land">Vacant Land</option>
              <option value="Development Site">Development Site</option>
              <option value="Other">Other</option>
            </select>
          </div>

          <!-- Land-specific fields (shown when land type selected) -->
          <div id="land-fields" style="display: none;" class="space-y-4 p-4 glass rounded-lg">
            <div class="text-sm text-brand-500 font-medium mb-2">Land Details</div>
            <div class="grid grid-cols-2 gap-4">
              <div>
                <label class="block text-xs text-gray-400 mb-1">Acreage</label>
                <input type="number" id="track-acreage" step="0.01"
                       class="w-full px-3 py-2 rounded-lg input-dark text-white text-sm"
                       placeholder="10.5">
              </div>
              <div>
                <label class="block text-xs text-gray-400 mb-1">Zoning</label>
                <input type="text" id="track-zoning"
                       class="w-full px-3 py-2 rounded-lg input-dark text-white text-sm"
                       placeholder="C-2, Commercial">
              </div>
            </div>
            <div>
              <label class="block text-xs text-gray-400 mb-1">Utilities Available</label>
              <input type="text" id="track-utilities"
                     class="w-full px-3 py-2 rounded-lg input-dark text-white text-sm"
                     placeholder="Water, Sewer, Electric, Gas">
            </div>
            <div>
              <label class="block text-xs text-gray-400 mb-1">Development Potential</label>
              <textarea id="track-dev-potential" rows="2"
                        class="w-full px-3 py-2 rounded-lg input-dark text-white text-sm resize-none"
                        placeholder="Approved for 50,000 SF retail center"></textarea>
            </div>
          </div>

          <div>
            <label class="block text-sm text-gray-400 mb-2">Notes (optional)</label>
            <textarea id="track-notes" rows="2"
                      class="w-full px-4 py-3 rounded-lg input-dark text-white resize-none"
                      placeholder="Why you're tracking this property..."></textarea>
          </div>
          <div id="track-error" class="text-red-400 text-sm hidden"></div>
          <div class="flex gap-3 pt-2">
            <button type="button" onclick="closeModal()" class="flex-1 px-4 py-3 rounded-lg glass hover:bg-white/5 transition font-medium">Cancel</button>
            <button type="submit" class="flex-1 btn-primary py-3 rounded-lg font-semibold">Track Property</button>
          </div>
        </form>
      </div>
    </div>
  `;
}

function closeModal(event) {
  if (!event || event.target === event.currentTarget) {
    document.getElementById('modal').innerHTML = '';
  }
}

// Check and show onboarding modal for new users
async function checkOnboardingStatus() {
  try {
    const res = await fetch('/api/dashboard/onboarding-status');
    const data = await res.json();

    if (data.show_onboarding) {
      showOnboardingModal();
    }
  } catch (error) {
    console.error('Failed to check onboarding status:', error);
  }
}

// Show onboarding modal
function showOnboardingModal() {
  document.getElementById('modal').innerHTML = `
    <div class="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-6" onclick="dismissOnboarding(event)">
      <div class="glass rounded-2xl p-8 w-full max-w-2xl" onclick="event.stopPropagation()">
        <div class="text-center mb-6">
          <h2 class="font-display text-2xl font-bold mb-2">🚀 Welcome to PropPulse!</h2>
          <p class="text-gray-400">Let's get you started with these quick steps</p>
        </div>

        <div class="space-y-6 mb-8">
          <!-- Step 1 -->
          <div class="glass rounded-xl p-6 hover:bg-white/5 transition group">
            <div class="flex items-start gap-4">
              <div class="w-12 h-12 rounded-full bg-brand-500/20 flex items-center justify-center flex-shrink-0 group-hover:bg-brand-500/30 transition">
                <span class="text-brand-500 font-display font-bold text-lg">1</span>
              </div>
              <div class="flex-1">
                <h3 class="font-display font-semibold text-lg mb-2">Add Your First Listing</h3>
                <p class="text-gray-400 text-sm mb-3">Showcase your properties to thousands of brokers nationwide</p>
                <button onclick="dismissOnboarding(); navigate('create-listing');" class="text-brand-500 text-sm font-medium hover:underline flex items-center gap-1">
                  Create Listing
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"/>
                  </svg>
                </button>
              </div>
            </div>
          </div>

          <!-- Step 2 -->
          <div class="glass rounded-xl p-6 hover:bg-white/5 transition group">
            <div class="flex items-start gap-4">
              <div class="w-12 h-12 rounded-full bg-brand-500/20 flex items-center justify-center flex-shrink-0 group-hover:bg-brand-500/30 transition">
                <span class="text-brand-500 font-display font-bold text-lg">2</span>
              </div>
              <div class="flex-1">
                <h3 class="font-display font-semibold text-lg mb-2">Set Up a Saved Search</h3>
                <p class="text-gray-400 text-sm mb-3">Get instant alerts when properties matching your criteria hit the market</p>
                <button onclick="dismissOnboarding(); navigate('saved-searches');" class="text-brand-500 text-sm font-medium hover:underline flex items-center gap-1">
                  Create Saved Search
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"/>
                  </svg>
                </button>
              </div>
            </div>
          </div>

          <!-- Step 3 -->
          <div class="glass rounded-xl p-6 hover:bg-white/5 transition group">
            <div class="flex items-start gap-4">
              <div class="w-12 h-12 rounded-full bg-brand-500/20 flex items-center justify-center flex-shrink-0 group-hover:bg-brand-500/30 transition">
                <span class="text-brand-500 font-display font-bold text-lg">3</span>
              </div>
              <div class="flex-1">
                <h3 class="font-display font-semibold text-lg mb-2">Explore the Marketplace</h3>
                <p class="text-gray-400 text-sm mb-3">Browse thousands of commercial properties nationwide</p>
                <button onclick="dismissOnboarding(); navigate('marketplace');" class="text-brand-500 text-sm font-medium hover:underline flex items-center gap-1">
                  Browse Marketplace
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"/>
                  </svg>
                </button>
              </div>
            </div>
          </div>
        </div>

        <div class="flex justify-center">
          <button onclick="dismissOnboarding()" class="btn-primary px-8 py-3 rounded-lg font-medium">
            Got it, let's go!
          </button>
        </div>
      </div>
    </div>
  `;
}

// Dismiss onboarding modal
async function dismissOnboarding(event) {
  if (event && event.target !== event.currentTarget) return;

  try {
    await fetch('/api/dashboard/dismiss-onboarding', { method: 'POST' });
    document.getElementById('modal').innerHTML = '';
  } catch (error) {
    console.error('Failed to dismiss onboarding:', error);
    document.getElementById('modal').innerHTML = '';
  }
}

// Demo modal for landing page - Interactive walkthrough
let demoStep = 0;

function showDemoModal() {
  trackEvent('demo_viewed');
  demoStep = 0;

  // Create modal container if it doesn't exist (for landing page)
  let modalContainer = document.getElementById('modal');
  if (!modalContainer) {
    modalContainer = document.createElement('div');
    modalContainer.id = 'modal';
    document.body.appendChild(modalContainer);
  }

  renderDemoStep();
}

function renderDemoStep() {
  const modalContainer = document.getElementById('modal') || document.createElement('div');
  modalContainer.id = 'modal';
  if (!modalContainer.parentElement) document.body.appendChild(modalContainer);

  const steps = [
    renderDemoPropertyView(),
    renderDemoCompetitorView(),
    renderDemoSearchView(),
    renderDemoDashboardView(),
    renderDemoAlertsView(),
    renderDemoSellerView()
  ];

  modalContainer.innerHTML = `
    <div class="fixed inset-0 bg-black/90 flex items-center justify-center z-50 p-4 md:p-6" onclick="closeModal(event)">
      <div class="glass rounded-2xl w-full max-w-5xl max-h-[95vh] overflow-y-auto relative" onclick="event.stopPropagation()">
        <!-- Close button -->
        <button onclick="closeModal()" class="absolute top-4 right-4 text-gray-400 hover:text-white z-10">
          <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/>
          </svg>
        </button>

        <!-- Demo content -->
        <div class="p-6 md:p-8">
          ${steps[demoStep]}

          <!-- Navigation -->
          <div class="mt-6 pt-6 border-t border-white/10 flex justify-between items-center">
            <div class="flex gap-2">
              ${[0, 1, 2, 3, 4, 5].map(i => `
                <div class="w-2 h-2 rounded-full ${i === demoStep ? 'bg-brand-500' : 'bg-gray-600'}"></div>
              `).join('')}
            </div>
            <div class="flex gap-3">
              ${demoStep > 0 ? '<button onclick="prevDemoStep()" class="px-4 py-2 rounded-lg glass hover:bg-white/5 transition">← Back</button>' : ''}
              ${demoStep < 5
                ? '<button onclick="nextDemoStep()" class="btn-primary px-6 py-2 rounded-lg font-medium">Next →</button>'
                : '<button onclick="closeModal(); navigate(\'signup\');" class="btn-primary px-6 py-2 rounded-lg font-medium">Start Free Trial</button>'
              }
            </div>
          </div>
        </div>
      </div>
    </div>
  `;
}

function nextDemoStep() {
  if (demoStep < 5) {
    demoStep++;
    trackEvent('demo_step_viewed', { step: demoStep + 1 });
    renderDemoStep();
  }
}

function prevDemoStep() {
  if (demoStep > 0) {
    demoStep--;
    renderDemoStep();
  }
}

// Step 1: Sample property with full data - ENHANCED
function renderDemoPropertyView() {
  return `
    <div>
      <div class="mb-6">
        <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full glass text-sm text-brand-500 mb-3">
          <span class="w-2 h-2 rounded-full bg-brand-500 pulse-dot"></span>
          Step 1 of 5
        </div>
        <h2 class="font-display text-2xl md:text-3xl font-bold mb-2">Deep Property Intelligence</h2>
        <p class="text-gray-400 text-lg">Every property gets a full dossier: ownership structure, transaction history, tenant roster, financing details. What used to take analysts days to compile.</p>
      </div>

      <div class="glass rounded-2xl p-4 md:p-6 mb-4">
        <div class="flex justify-between items-start mb-4">
          <div>
            <h3 class="font-display text-xl font-bold">The Paramount Building</h3>
            <p class="text-gray-400">1501 Broadway, New York, NY 10036</p>
          </div>
          <div class="text-right">
            <div class="text-sm text-gray-500">Est. Value</div>
            <div class="font-display text-2xl font-bold text-brand-500">$287M</div>
          </div>
        </div>

        <div class="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
          <div class="glass rounded-lg p-3">
            <div class="text-xs text-gray-500">Type</div>
            <div class="font-medium">Office</div>
          </div>
          <div class="glass rounded-lg p-3">
            <div class="text-xs text-gray-500">Size</div>
            <div class="font-medium">320,000 SF</div>
          </div>
          <div class="glass rounded-lg p-3">
            <div class="text-xs text-gray-500">Year Built</div>
            <div class="font-medium">1927</div>
          </div>
          <div class="glass rounded-lg p-3">
            <div class="text-xs text-gray-500">Cap Rate</div>
            <div class="font-medium text-green-400">5.8%</div>
          </div>
        </div>

        <!-- Ownership -->
        <div class="mb-4">
          <h4 class="font-semibold mb-2 flex items-center gap-2">
            <svg class="w-4 h-4 text-brand-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"/>
            </svg>
            Current Owner
          </h4>
          <div class="glass rounded-lg p-3">
            <div class="font-medium">Paramount Properties LLC</div>
            <div class="text-sm text-gray-400">100% ownership • Acquired Jan 2018 for $245M</div>
          </div>
        </div>

        <!-- Transaction History -->
        <div class="mb-4">
          <h4 class="font-semibold mb-2 flex items-center gap-2">
            <svg class="w-4 h-4 text-brand-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1"/>
            </svg>
            Recent Transactions
          </h4>
          <div class="space-y-2">
            <div class="glass rounded-lg p-3 flex justify-between items-start">
              <div>
                <div class="font-medium text-sm">Sale</div>
                <div class="text-xs text-gray-400">Paramount Properties LLC ← Midtown Investors</div>
              </div>
              <div class="text-right">
                <div class="font-display font-semibold text-brand-500">$245M</div>
                <div class="text-xs text-gray-500">Jan 2018</div>
              </div>
            </div>
            <div class="glass rounded-lg p-3 flex justify-between items-start">
              <div>
                <div class="font-medium text-sm">Refinancing</div>
                <div class="text-xs text-gray-400">JPMorgan Chase • 10yr fixed @ 4.2%</div>
              </div>
              <div class="text-right">
                <div class="font-display font-semibold text-brand-500">$180M</div>
                <div class="text-xs text-gray-500">Mar 2023</div>
              </div>
            </div>
          </div>
        </div>

        <!-- Tenants -->
        <div>
          <h4 class="font-semibold mb-2 flex items-center gap-2">
            <svg class="w-4 h-4 text-brand-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"/>
            </svg>
            Major Tenants
          </h4>
          <div class="grid md:grid-cols-2 gap-2">
            <div class="glass rounded-lg p-3">
              <div class="font-medium text-sm">TechCorp HQ</div>
              <div class="text-xs text-gray-400">Tech • 85,000 SF • Exp: Dec 2028</div>
            </div>
            <div class="glass rounded-lg p-3">
              <div class="font-medium text-sm">Morgan & Partners</div>
              <div class="text-xs text-gray-400">Finance • 45,000 SF • Exp: Jun 2027</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;
}

// Step 2: Competitor comparison - ENHANCED
function renderDemoCompetitorView() {
  return `
    <div>
      <div class="mb-6">
        <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full glass text-sm text-amber-500 mb-3">
          <span class="w-2 h-2 rounded-full bg-amber-500 pulse-dot"></span>
          🔥 Competitive Intel
        </div>
        <h2 class="font-display text-2xl md:text-3xl font-bold mb-2">Spy on Your Competition (Legally)</h2>
        <p class="text-gray-400">See exactly what your competitors are paying, when their leases expire, and how their revenue compares to yours. Real intel that gives you negotiating power.</p>
      </div>

      <div class="glass rounded-2xl p-4 md:p-6">
        <div class="text-center mb-4">
          <div class="text-sm text-gray-500 mb-1">📍 Restaurant Row, Hell's Kitchen, NYC</div>
          <h3 class="font-display text-xl font-bold">Your Restaurant vs. Pizza Palace Next Door</h3>
        </div>

        <div class="grid md:grid-cols-2 gap-4">
          <!-- Your business -->
          <div class="glass rounded-xl p-4 border-2 border-brand-500/50">
            <div class="flex items-center gap-2 mb-3">
              <div class="w-10 h-10 rounded-lg bg-brand-500/20 flex items-center justify-center">
                <svg class="w-5 h-5 text-brand-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"/>
                </svg>
              </div>
              <div>
                <div class="font-semibold">Your Restaurant</div>
                <div class="text-xs text-gray-400">684 9th Avenue</div>
              </div>
            </div>

            <div class="space-y-3">
              <div class="flex justify-between items-center">
                <span class="text-sm text-gray-400">Square Footage</span>
                <span class="font-display font-semibold">2,800 SF</span>
              </div>
              <div class="flex justify-between items-center">
                <span class="text-sm text-gray-400">Monthly Rent</span>
                <span class="font-display font-semibold">$18,500</span>
              </div>
              <div class="flex justify-between items-center">
                <span class="text-sm text-gray-400">Rent per SF</span>
                <span class="font-display font-semibold text-brand-500">$79/SF</span>
              </div>
              <div class="flex justify-between items-center">
                <span class="text-sm text-gray-400">Lease Expires</span>
                <span class="font-display font-semibold">Dec 2026</span>
              </div>
              <div class="flex justify-between items-center">
                <span class="text-sm text-gray-400">Est. Annual Revenue</span>
                <span class="font-display font-semibold">$2.1M</span>
              </div>
              <div class="flex justify-between items-center">
                <span class="text-sm text-gray-400">Foot Traffic Score</span>
                <span class="font-display font-semibold text-green-400">8.2/10</span>
              </div>
            </div>
          </div>

          <!-- Competitor -->
          <div class="glass rounded-xl p-4 border border-white/10">
            <div class="flex items-center gap-2 mb-3">
              <div class="w-10 h-10 rounded-lg bg-amber-500/20 flex items-center justify-center">
                <svg class="w-5 h-5 text-amber-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v13m0-13V6a2 2 0 112 2h-2zm0 0V5.5A2.5 2.5 0 109.5 8H12zm-7 4h14M5 12a2 2 0 110-4h14a2 2 0 110 4M5 12v7a2 2 0 002 2h10a2 2 0 002-2v-7"/>
                </svg>
              </div>
              <div>
                <div class="font-semibold">Pizza Palace</div>
                <div class="text-xs text-gray-400">686 9th Avenue</div>
              </div>
            </div>

            <div class="space-y-3">
              <div class="flex justify-between items-center">
                <span class="text-sm text-gray-400">Square Footage</span>
                <span class="font-display font-semibold">3,200 SF</span>
              </div>
              <div class="flex justify-between items-center">
                <span class="text-sm text-gray-400">Monthly Rent</span>
                <span class="font-display font-semibold">$22,400</span>
              </div>
              <div class="flex justify-between items-center">
                <span class="text-sm text-gray-400">Rent per SF</span>
                <span class="font-display font-semibold">$84/SF</span>
              </div>
              <div class="flex justify-between items-center">
                <span class="text-sm text-gray-400">Lease Expires</span>
                <span class="font-display font-semibold">Mar 2025</span>
              </div>
              <div class="flex justify-between items-center">
                <span class="text-sm text-gray-400">Est. Annual Revenue</span>
                <span class="font-display font-semibold">$2.4M</span>
              </div>
              <div class="flex justify-between items-center">
                <span class="text-sm text-gray-400">Foot Traffic Score</span>
                <span class="font-display font-semibold">7.8/10</span>
              </div>
            </div>
          </div>
        </div>

        <div class="mt-4 glass rounded-lg p-4 border-l-4 border-amber-500 bg-amber-500/5">
          <div class="flex items-start gap-3">
            <div class="w-10 h-10 rounded-lg bg-amber-500/20 flex items-center justify-center flex-shrink-0">
              <svg class="w-5 h-5 text-amber-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/>
              </svg>
            </div>
            <div class="flex-1">
              <div class="font-semibold text-amber-400 mb-1">💡 Actionable Opportunity</div>
              <div class="text-sm text-gray-300 mb-2">Pizza Palace's lease expires in <span class="font-semibold text-white">4 months</span>. They're paying <span class="font-semibold text-white">$5/SF more</span> than you (that's $16,000/month more!).</div>
              <div class="text-sm text-gray-400">
                <strong class="text-white">Your move:</strong> Negotiate your renewal now while you have leverage. If they don't renew, you could expand into their 3,200 SF space. If they do renew, use their rate as proof your rent is below market.
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;
}

// Step 3: Property Search
function renderDemoSearchView() {
  return `
    <div>
      <div class="mb-6">
        <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full glass text-sm text-brand-500 mb-3">
          <span class="w-2 h-2 rounded-full bg-brand-500 pulse-dot"></span>
          AI-Powered Search
        </div>
        <h2 class="font-display text-2xl md:text-3xl font-bold mb-2">Find Any Property Instantly</h2>
        <p class="text-gray-400">Search commercial properties and open land across major metros and emerging markets like Kansas. AI fills in the blanks with public records, SEC filings, and market data.</p>
      </div>

      <div class="glass rounded-2xl p-4 md:p-6">
        <!-- Search bar -->
        <div class="mb-6">
          <div class="flex gap-3 mb-2">
            <div class="flex-1 relative">
              <input type="text" value="office buildings owned by Blackstone in Manhattan" readonly
                     class="w-full px-4 py-3 rounded-lg input-dark text-white pr-10">
              <svg class="w-5 h-5 text-brand-500 absolute right-3 top-1/2 -translate-y-1/2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
              </svg>
            </div>
          </div>
          <div class="text-xs text-gray-500">💡 Try: "retail spaces under $50k/month in Brooklyn" or "who owns 1 World Trade Center"</div>
        </div>

        <!-- Search results -->
        <div class="space-y-3">
          <div class="text-sm text-gray-400 mb-3">Found 23 properties matching your search</div>

          <div class="glass rounded-lg p-4 border-l-2 border-brand-500/50 hover:border-brand-500 transition cursor-pointer">
            <div class="flex justify-between items-start">
              <div>
                <div class="font-semibold">One Bryant Park</div>
                <div class="text-sm text-gray-400">1095 Avenue of the Americas, Manhattan</div>
                <div class="text-xs text-gray-500 mt-1">Office • 2.1M SF • Built 2009 • LEED Platinum</div>
                <div class="flex gap-2 mt-2">
                  <span class="text-xs px-2 py-1 rounded-full bg-green-500/20 text-green-400">Active</span>
                  <span class="text-xs px-2 py-1 rounded-full bg-blue-500/20 text-blue-400">Major Tenants</span>
                </div>
              </div>
              <div class="text-right">
                <div class="font-display font-semibold text-brand-500 text-lg">$2.1B</div>
                <div class="text-xs text-gray-500">Est. Value</div>
              </div>
            </div>
          </div>

          <div class="glass rounded-lg p-4 hover:border-brand-500/30 transition cursor-pointer">
            <div class="flex justify-between items-start">
              <div>
                <div class="font-semibold">Park Avenue Tower</div>
                <div class="text-sm text-gray-400">65 E 55th St, Manhattan</div>
                <div class="text-xs text-gray-500 mt-1">Office • 550,000 SF • Built 1986</div>
                <div class="flex gap-2 mt-2">
                  <span class="text-xs px-2 py-1 rounded-full bg-amber-500/20 text-amber-400">Recently Sold</span>
                </div>
              </div>
              <div class="text-right">
                <div class="font-display font-semibold text-brand-500 text-lg">$650M</div>
                <div class="text-xs text-gray-500">Last Sale (2024)</div>
              </div>
            </div>
          </div>

          <div class="glass rounded-lg p-4 hover:border-brand-500/30 transition cursor-pointer border-l-2 border-green-500/30">
            <div class="flex justify-between items-start">
              <div>
                <div class="font-semibold">Prairie Commerce Park Site</div>
                <div class="text-sm text-gray-400">12500 W 87th St Pkwy, Lenexa, KS 66215</div>
                <div class="text-xs text-gray-500 mt-1">Commercial Land • 18.5 acres • C-2 Zoning</div>
                <div class="text-xs text-gray-400 mt-1">✓ All utilities • Approved for 125K SF retail center</div>
                <div class="flex gap-2 mt-2">
                  <span class="text-xs px-2 py-1 rounded-full bg-green-500/20 text-green-400">🌾 Development Ready</span>
                  <span class="text-xs px-2 py-1 rounded-full bg-purple-500/20 text-purple-400">Kansas Market</span>
                </div>
              </div>
              <div class="text-right">
                <div class="font-display font-semibold text-brand-500 text-lg">$4.2M</div>
                <div class="text-xs text-gray-500">$227K/acre</div>
              </div>
            </div>
          </div>

          <div class="glass rounded-lg p-4 hover:border-brand-500/30 transition cursor-pointer">
            <div class="flex justify-between items-start">
              <div>
                <div class="font-semibold">The Seagram Building</div>
                <div class="text-sm text-gray-400">375 Park Ave, Manhattan</div>
                <div class="text-xs text-gray-500 mt-1">Office • 820,000 SF • Built 1958 • Historic</div>
              </div>
              <div class="text-right">
                <div class="font-display font-semibold text-brand-500 text-lg">$1.4B</div>
                <div class="text-xs text-gray-500">Est. Value</div>
              </div>
            </div>
          </div>
        </div>

        <div class="mt-4 pt-4 border-t border-white/10">
          <div class="flex items-center justify-between text-sm">
            <div class="text-gray-400">
              <span class="font-semibold text-white">AI Research:</span> Automatically pulls ownership, financing, tenant, and transaction data for every result
            </div>
            <button class="text-brand-500 hover:underline flex-shrink-0">View all 23 →</button>
          </div>
        </div>
      </div>
    </div>
  `;
}

// Step 4: Dashboard view
function renderDemoDashboardView() {
  return `
    <div>
      <div class="mb-6">
        <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full glass text-sm text-brand-500 mb-3">
          <span class="w-2 h-2 rounded-full bg-brand-500 pulse-dot"></span>
          Your Dashboard
        </div>
        <h2 class="font-display text-2xl md:text-3xl font-bold mb-2">Monitor Everything in One Place</h2>
        <p class="text-gray-400">Track multiple properties, get instant insights, and never miss an opportunity.</p>
      </div>

      <div class="space-y-4">
        <!-- Stats -->
        <div class="grid grid-cols-2 md:grid-cols-4 gap-3">
          <div class="glass rounded-xl p-4">
            <div class="text-gray-400 text-xs mb-1">Tracked Properties</div>
            <div class="font-display text-2xl font-bold text-brand-500">23</div>
          </div>
          <div class="glass rounded-xl p-4">
            <div class="text-gray-400 text-xs mb-1">New Alerts</div>
            <div class="font-display text-2xl font-bold text-amber-500">5</div>
          </div>
          <div class="glass rounded-xl p-4">
            <div class="text-gray-400 text-xs mb-1">Transactions (30d)</div>
            <div class="font-display text-2xl font-bold">12</div>
          </div>
          <div class="glass rounded-xl p-4">
            <div class="text-gray-400 text-xs mb-1">Total Value</div>
            <div class="font-display text-2xl font-bold">$1.2B</div>
          </div>
        </div>

        <!-- Market trends -->
        <div class="glass rounded-xl p-4">
          <h4 class="font-semibold mb-3 flex items-center gap-2">
            <svg class="w-4 h-4 text-brand-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"/>
            </svg>
            Market Trends
          </h4>
          <div class="grid md:grid-cols-3 gap-3">
            <div class="glass rounded-lg p-3">
              <div class="text-xs text-gray-500 mb-1">Avg Cap Rate (Office)</div>
              <div class="font-display font-semibold text-lg">5.4%</div>
              <div class="text-xs text-green-400">↑ 0.3% vs Q3</div>
            </div>
            <div class="glass rounded-lg p-3">
              <div class="text-xs text-gray-500 mb-1">Vacancy Rate (Retail)</div>
              <div class="font-display font-semibold text-lg">8.2%</div>
              <div class="text-xs text-red-400">↓ 1.1% vs Q3</div>
            </div>
            <div class="glass rounded-lg p-3">
              <div class="text-xs text-gray-500 mb-1">Avg Sale Price/SF</div>
              <div class="font-display font-semibold text-lg">$892</div>
              <div class="text-xs text-green-400">↑ 4.2% vs Q3</div>
            </div>
          </div>
        </div>

        <!-- Watchlist -->
        <div class="glass rounded-xl p-4">
          <h4 class="font-semibold mb-3">Your Watchlist</h4>
          <div class="space-y-2">
            <div class="glass rounded-lg p-3 flex justify-between items-center">
              <div>
                <div class="font-medium text-sm">The Paramount Building</div>
                <div class="text-xs text-gray-400">1501 Broadway, NY • Office</div>
              </div>
              <div class="flex items-center gap-2">
                <span class="text-xs px-2 py-1 rounded-full bg-green-500/20 text-green-400">Active</span>
                <svg class="w-4 h-4 text-brand-500" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
                </svg>
              </div>
            </div>
            <div class="glass rounded-lg p-3 flex justify-between items-center">
              <div>
                <div class="font-medium text-sm">Hudson Yards Complex</div>
                <div class="text-xs text-gray-400">455 W 33rd St, NY • Mixed Use</div>
              </div>
              <div class="flex items-center gap-2">
                <span class="text-xs px-2 py-1 rounded-full bg-amber-500/20 text-amber-400">Watching</span>
                <svg class="w-4 h-4 text-brand-500" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
                </svg>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;
}

// Step 4: Alerts and tracking
function renderDemoAlertsView() {
  return `
    <div>
      <div class="mb-6">
        <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full glass text-sm text-brand-500 mb-3">
          <span class="w-2 h-2 rounded-full bg-brand-500 pulse-dot"></span>
          Real-Time Alerts
        </div>
        <h2 class="font-display text-2xl md:text-3xl font-bold mb-2">Never Miss a Deal</h2>
        <p class="text-gray-400">Get instant notifications when tracked properties change hands, refinance, sign new tenants, or hit the market.</p>
      </div>

      <div class="glass rounded-xl p-4 md:p-6">
        <div class="space-y-3">
          <!-- New transaction alert -->
          <div class="glass rounded-lg p-4 border-l-2 border-green-500/50">
            <div class="flex items-start gap-3">
              <div class="w-10 h-10 rounded-lg bg-green-500/20 flex items-center justify-center flex-shrink-0">
                <svg class="w-5 h-5 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1"/>
                </svg>
              </div>
              <div class="flex-1">
                <div class="font-semibold">New Sale Recorded</div>
                <div class="text-sm text-gray-400">350 Park Avenue, New York, NY</div>
                <div class="text-sm mt-1">
                  <span class="text-gray-300">Sold for </span>
                  <span class="font-display font-semibold text-brand-500">$127M</span>
                  <span class="text-gray-400"> to Blackstone Group</span>
                </div>
                <div class="text-xs text-gray-500 mt-2">2 hours ago</div>
              </div>
              <span class="w-2 h-2 rounded-full bg-green-500 flex-shrink-0"></span>
            </div>
          </div>

          <!-- Lease alert -->
          <div class="glass rounded-lg p-4 border-l-2 border-blue-500/50">
            <div class="flex items-start gap-3">
              <div class="w-10 h-10 rounded-lg bg-blue-500/20 flex items-center justify-center flex-shrink-0">
                <svg class="w-5 h-5 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/>
                </svg>
              </div>
              <div class="flex-1">
                <div class="font-semibold">New Lease Signed</div>
                <div class="text-sm text-gray-400">The Paramount Building, New York, NY</div>
                <div class="text-sm mt-1">
                  <span class="text-gray-300">WeWork signed </span>
                  <span class="font-semibold text-brand-500">62,000 SF</span>
                  <span class="text-gray-400"> • 10-year lease</span>
                </div>
                <div class="text-xs text-gray-500 mt-2">5 hours ago</div>
              </div>
              <span class="w-2 h-2 rounded-full bg-blue-500 flex-shrink-0"></span>
            </div>
          </div>

          <!-- Refinancing alert -->
          <div class="glass rounded-lg p-4">
            <div class="flex items-start gap-3">
              <div class="w-10 h-10 rounded-lg bg-purple-500/20 flex items-center justify-center flex-shrink-0">
                <svg class="w-5 h-5 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z"/>
                </svg>
              </div>
              <div class="flex-1">
                <div class="font-semibold">Refinancing Activity</div>
                <div class="text-sm text-gray-400">Hudson Yards Complex, New York, NY</div>
                <div class="text-sm mt-1">
                  <span class="text-gray-300">Wells Fargo • </span>
                  <span class="font-display font-semibold text-brand-500">$450M</span>
                  <span class="text-gray-400"> • 7yr @ 4.8%</span>
                </div>
                <div class="text-xs text-gray-500 mt-2">1 day ago</div>
              </div>
            </div>
          </div>

          <!-- Ownership change -->
          <div class="glass rounded-lg p-4">
            <div class="flex items-start gap-3">
              <div class="w-10 h-10 rounded-lg bg-amber-500/20 flex items-center justify-center flex-shrink-0">
                <svg class="w-5 h-5 text-amber-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"/>
                </svg>
              </div>
              <div class="flex-1">
                <div class="font-semibold">Ownership Transfer</div>
                <div class="text-sm text-gray-400">432 Park Avenue, New York, NY</div>
                <div class="text-sm mt-1 text-gray-300">CIM Group acquired 40% stake from SL Green</div>
                <div class="text-xs text-gray-500 mt-2">2 days ago</div>
              </div>
            </div>
          </div>
        </div>

        <div class="mt-6 pt-4 border-t border-white/10">
          <div class="flex items-center gap-3">
            <svg class="w-5 h-5 text-brand-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"/>
            </svg>
            <div>
              <div class="font-semibold text-sm">Email & SMS Alerts</div>
              <div class="text-xs text-gray-400">Get notified instantly via email, SMS, or Slack when properties you track change.</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;
}

// Step 6: Seller/Listing Experience
function renderDemoSellerView() {
  return `
    <div>
      <div class="mb-6">
        <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full glass text-sm text-emerald-500 mb-3">
          <span class="w-2 h-2 rounded-full bg-emerald-500 pulse-dot"></span>
          💼 Seller Dashboard
        </div>
        <h2 class="font-display text-2xl md:text-3xl font-bold mb-2">List Your Property, Get Quality Inquiries</h2>
        <p class="text-gray-400">Create professional listings in minutes. Your property gets maximum visibility to qualified buyers and tenants actively searching.</p>
      </div>

      <!-- Live listing preview -->
      <div class="glass rounded-2xl p-4 md:p-6 mb-4">
        <div class="flex items-center gap-2 mb-4 pb-3 border-b border-white/10">
          <div class="w-10 h-10 rounded-lg bg-emerald-500/20 flex items-center justify-center">
            <svg class="w-5 h-5 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/>
            </svg>
          </div>
          <div>
            <div class="font-semibold">Your Live Listing</div>
            <div class="text-xs text-gray-400">Posted 3 days ago • 847 views • 24 inquiries</div>
          </div>
          <div class="ml-auto">
            <span class="px-2 py-1 rounded-full text-xs font-medium bg-emerald-500/20 text-emerald-400">Active</span>
          </div>
        </div>

        <!-- Property images grid -->
        <div class="grid grid-cols-3 gap-2 mb-4">
          <div class="col-span-2 aspect-video bg-gradient-to-br from-brand-500/20 to-purple-500/20 rounded-lg flex items-center justify-center">
            <svg class="w-12 h-12 text-white/30" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"/>
            </svg>
          </div>
          <div class="grid grid-rows-2 gap-2">
            <div class="aspect-video bg-gradient-to-br from-blue-500/20 to-brand-500/20 rounded-lg flex items-center justify-center text-xs text-gray-400">Floor Plan</div>
            <div class="aspect-video bg-gradient-to-br from-purple-500/20 to-pink-500/20 rounded-lg flex items-center justify-center text-xs text-gray-400">Building</div>
          </div>
        </div>

        <!-- Property details -->
        <div>
          <h3 class="font-display text-xl font-bold mb-1">Premium Retail Space - Times Square</h3>
          <p class="text-gray-400 mb-4">1585 Broadway, New York, NY 10036</p>

          <div class="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
            <div class="glass rounded-lg p-3">
              <div class="text-xs text-gray-500">Type</div>
              <div class="font-medium">Retail</div>
            </div>
            <div class="glass rounded-lg p-3">
              <div class="text-xs text-gray-500">Size</div>
              <div class="font-medium">4,200 SF</div>
            </div>
            <div class="glass rounded-lg p-3">
              <div class="text-xs text-gray-500">Available</div>
              <div class="font-medium text-emerald-400">Now</div>
            </div>
            <div class="glass rounded-lg p-3">
              <div class="text-xs text-gray-500">Asking Rent</div>
              <div class="font-display font-semibold text-brand-500">$42K/mo</div>
            </div>
          </div>

          <!-- Lease terms -->
          <div class="glass rounded-lg p-4 mb-4">
            <h4 class="font-semibold mb-3 flex items-center gap-2">
              <svg class="w-4 h-4 text-brand-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/>
              </svg>
              Lease Terms
            </h4>
            <div class="grid md:grid-cols-3 gap-3">
              <div>
                <div class="text-xs text-gray-500">Term Length</div>
                <div class="text-sm font-medium">5-10 years</div>
              </div>
              <div>
                <div class="text-xs text-gray-500">Security Deposit</div>
                <div class="text-sm font-medium">3 months</div>
              </div>
              <div>
                <div class="text-xs text-gray-500">Move-in Date</div>
                <div class="text-sm font-medium">Flexible</div>
              </div>
            </div>
          </div>

          <!-- Highlights -->
          <div class="flex flex-wrap gap-2">
            <span class="px-3 py-1 rounded-full text-xs glass">Corner Unit</span>
            <span class="px-3 py-1 rounded-full text-xs glass">High Foot Traffic</span>
            <span class="px-3 py-1 rounded-full text-xs glass">Recently Renovated</span>
            <span class="px-3 py-1 rounded-full text-xs glass">Loading Dock</span>
          </div>
        </div>
      </div>

      <!-- Incoming inquiries -->
      <div class="glass rounded-xl p-4 md:p-6">
        <h3 class="font-semibold mb-4 flex items-center gap-2">
          <svg class="w-5 h-5 text-brand-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/>
          </svg>
          Recent Inquiries (24)
        </h3>

        <div class="space-y-3">
          <!-- High-quality inquiry -->
          <div class="glass rounded-lg p-4 border-l-2 border-emerald-500/50">
            <div class="flex items-start justify-between mb-2">
              <div class="flex items-start gap-3">
                <div class="w-10 h-10 rounded-lg bg-emerald-500/20 flex items-center justify-center flex-shrink-0">
                  <span class="text-sm font-semibold">JC</span>
                </div>
                <div class="flex-1">
                  <div class="font-semibold">James Chen</div>
                  <div class="text-xs text-gray-400">Restaurant Group Owner • Verified</div>
                  <div class="text-sm text-gray-300 mt-2">
                    "Looking for flagship location in Times Square. Very interested in your space - perfect for our upscale concept. Can we schedule a tour this week?"
                  </div>
                  <div class="flex items-center gap-3 mt-2 text-xs text-gray-400">
                    <span>📞 Provided</span>
                    <span>💰 Budget: $35-50K/mo</span>
                    <span>⏱️ 2 hours ago</span>
                  </div>
                </div>
              </div>
              <button class="btn-primary px-3 py-1 text-xs rounded whitespace-nowrap">Reply</button>
            </div>
          </div>

          <!-- Another inquiry -->
          <div class="glass rounded-lg p-4">
            <div class="flex items-start justify-between mb-2">
              <div class="flex items-start gap-3">
                <div class="w-10 h-10 rounded-lg bg-blue-500/20 flex items-center justify-center flex-shrink-0">
                  <span class="text-sm font-semibold">MR</span>
                </div>
                <div class="flex-1">
                  <div class="font-semibold">Maria Rodriguez</div>
                  <div class="text-xs text-gray-400">Retail Broker • Century 21</div>
                  <div class="text-sm text-gray-300 mt-2">
                    "Representing a national fashion retailer. Client loves the corner exposure and foot traffic. Can you share more details on buildout allowance?"
                  </div>
                  <div class="flex items-center gap-3 mt-2 text-xs text-gray-400">
                    <span>📧 Email only</span>
                    <span>⏱️ 5 hours ago</span>
                  </div>
                </div>
              </div>
              <button class="glass px-3 py-1 text-xs rounded whitespace-nowrap hover:bg-white/5">Reply</button>
            </div>
          </div>

          <!-- Third inquiry -->
          <div class="glass rounded-lg p-4">
            <div class="flex items-start justify-between mb-2">
              <div class="flex items-start gap-3">
                <div class="w-10 h-10 rounded-lg bg-purple-500/20 flex items-center justify-center flex-shrink-0">
                  <span class="text-sm font-semibold">DP</span>
                </div>
                <div class="flex-1">
                  <div class="font-semibold">David Park</div>
                  <div class="text-xs text-gray-400">Tech Startup Founder</div>
                  <div class="text-sm text-gray-300 mt-2">
                    "Opening first flagship store. Timeline is tight - need to move in by Q2. Is early occupancy possible?"
                  </div>
                  <div class="flex items-center gap-3 mt-2 text-xs text-gray-400">
                    <span>📞 Provided</span>
                    <span>⏱️ 1 day ago</span>
                  </div>
                </div>
              </div>
              <button class="glass px-3 py-1 text-xs rounded whitespace-nowrap hover:bg-white/5">Reply</button>
            </div>
          </div>
        </div>

        <div class="mt-4 pt-4 border-t border-white/10">
          <div class="flex items-center justify-between text-sm">
            <div class="text-gray-400">All inquiries pre-qualified based on budget and business type</div>
            <button class="text-brand-500 hover:underline">View All →</button>
          </div>
        </div>
      </div>
    </div>
  `;
}

// Alerts page
async function renderAlerts() {
  const app = document.getElementById('app');
  app.innerHTML = `
    ${renderNav()}
    <div class="max-w-4xl mx-auto px-6 py-8">
      <div class="flex justify-between items-center mb-6">
        <h1 class="font-display text-3xl font-bold">Alerts</h1>
        <button onclick="markAllRead()" class="text-sm text-brand-500 hover:underline">Mark all as read</button>
      </div>
      <div id="alerts-content">Loading...</div>
    </div>
  `;

  try {
    const res = await fetch('/api/alerts');
    const data = await res.json();

    document.getElementById('alerts-content').innerHTML = data.alerts.length === 0
      ? '<div class="glass rounded-xl p-8 text-center"><p class="text-gray-500">No alerts yet.</p></div>'
      : data.alerts.map(alert => `
        <div class="glass rounded-xl p-4 mb-3 ${!alert.read_at ? 'border-l-2 border-brand-500' : ''}" onclick="viewProperty(${alert.property_id})">
          <div class="flex items-start gap-4 cursor-pointer">
            <div class="w-10 h-10 rounded-lg ${getAlertColor(alert.alert_type)} flex items-center justify-center flex-shrink-0">
              ${getAlertIcon(alert.alert_type)}
            </div>
            <div class="flex-1">
              <div class="font-semibold">${alert.title}</div>
              <div class="text-sm text-gray-400">${alert.address}, ${alert.city}, ${alert.state}</div>
              <div class="text-sm text-gray-500 mt-1">${alert.description || ''}</div>
              <div class="text-xs text-gray-600 mt-2">${formatDate(alert.created_at)}</div>
            </div>
            ${!alert.read_at ? '<span class="w-2 h-2 rounded-full bg-brand-500 flex-shrink-0"></span>' : ''}
          </div>
        </div>
      `).join('');
  } catch (error) {
    document.getElementById('alerts-content').innerHTML = '<p class="text-red-400">Failed to load alerts.</p>';
  }
}

// Search page
async function renderSearch() {
  const app = document.getElementById('app');
  app.innerHTML = `
    ${renderNav()}
    <div class="max-w-4xl mx-auto px-6 py-8">
      <h1 class="font-display text-3xl font-bold mb-6">Search Properties</h1>
      <div class="glass rounded-xl p-4 mb-6">
        <form onsubmit="handleSearch(event)" class="flex gap-4">
          <input type="text" id="search-query" 
                 class="flex-1 px-4 py-3 rounded-lg input-dark text-white" 
                 placeholder="Search by address, city, or owner...">
          <button type="submit" class="btn-primary px-6 py-3 rounded-lg font-medium">Search</button>
        </form>
      </div>
      <div id="search-results"></div>
    </div>
  `;
}

async function handleSearch(e) {
  e.preventDefault();
  const query = document.getElementById('search-query').value;
  
  try {
    const res = await fetch(`/api/properties/search/query?q=${encodeURIComponent(query)}`);
    const data = await res.json();

    document.getElementById('search-results').innerHTML = data.properties.length === 0
      ? '<p class="text-gray-500">No properties found.</p>'
      : data.properties.map(p => `
        <div class="glass rounded-xl p-4 mb-3 cursor-pointer hover:border-brand-500/30 transition" onclick="viewProperty(${p.id})">
          <div class="flex justify-between items-start">
            <div>
              <div class="font-semibold">${p.address}</div>
              <div class="text-sm text-gray-400">${p.city || ''}, ${p.state || ''} ${p.zip || ''}</div>
              <div class="text-xs text-gray-500 mt-1">${p.property_type || 'Unknown type'} • ${p.square_feet ? formatNumber(p.square_feet) + ' SF' : 'Size unknown'}</div>
            </div>
            ${p.estimated_value ? `<div class="text-brand-500 font-display font-semibold">$${formatNumber(p.estimated_value)}</div>` : ''}
          </div>
        </div>
      `).join('');
  } catch (error) {
    document.getElementById('search-results').innerHTML = '<p class="text-red-400">Search failed.</p>';
  }
}

// Property detail page
async function renderPropertyDetail() {
  const app = document.getElementById('app');
  const propertyId = window.currentPropertyId;
  
  app.innerHTML = `
    ${renderNav()}
    <div class="max-w-4xl mx-auto px-6 py-8">
      <div id="property-content">Loading...</div>
    </div>
  `;

  try {
    const res = await fetch(`/api/properties/${propertyId}`);
    const data = await res.json();
    const p = data.property;

    document.getElementById('property-content').innerHTML = `
      <button onclick="navigate('dashboard')" class="text-gray-400 hover:text-white mb-4 flex items-center gap-2">
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"/></svg>
        Back to Dashboard
      </button>

      <div class="glass rounded-2xl p-6 mb-6">
        <div class="flex justify-between items-start mb-4">
          <div>
            <h1 class="font-display text-2xl font-bold">${p.address}</h1>
            <p class="text-gray-400">${p.city || ''}, ${p.state || ''} ${p.zip || ''}</p>
          </div>
          <div class="flex gap-2">
            ${data.is_tracking 
              ? `<button onclick="untrackProperty(${p.id})" class="px-4 py-2 rounded-lg glass text-red-400 hover:bg-red-500/10">Untrack</button>`
              : `<button onclick="trackPropertyDirect(${p.id})" class="btn-primary px-4 py-2 rounded-lg">Track</button>`
            }
            <button onclick="triggerResearch(${p.id})" class="px-4 py-2 rounded-lg glass hover:bg-white/5">Run Research</button>
          </div>
        </div>

        <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div>
            <div class="text-xs text-gray-500">Type</div>
            <div class="font-medium">${p.property_type || 'Unknown'}</div>
          </div>
          <div>
            <div class="text-xs text-gray-500">Size</div>
            <div class="font-medium">${p.square_feet ? formatNumber(p.square_feet) + ' SF' : 'Unknown'}</div>
          </div>
          <div>
            <div class="text-xs text-gray-500">Year Built</div>
            <div class="font-medium">${p.year_built || 'Unknown'}</div>
          </div>
          <div>
            <div class="text-xs text-gray-500">Est. Value</div>
            <div class="font-medium text-brand-500">${p.estimated_value ? '$' + formatNumber(p.estimated_value) : 'Unknown'}</div>
          </div>
        </div>
      </div>

      <!-- Owners -->
      <div class="glass rounded-2xl p-6 mb-6">
        <h2 class="font-display font-semibold text-lg mb-4">Ownership</h2>
        ${data.owners.length === 0 
          ? '<p class="text-gray-500">No ownership data available. Run research to find owners.</p>'
          : data.owners.map(o => `
            <div class="border-b border-white/5 py-3 last:border-0">
              <div class="font-medium">${o.name}</div>
              <div class="text-sm text-gray-400">${o.entity_type || ''} • ${o.ownership_percentage || 100}% ownership</div>
            </div>
          `).join('')
        }
      </div>

      <!-- Transactions -->
      <div class="glass rounded-2xl p-6 mb-6">
        <h2 class="font-display font-semibold text-lg mb-4">Transaction History</h2>
        ${data.transactions.length === 0
          ? '<p class="text-gray-500">No transactions recorded.</p>'
          : data.transactions.map(t => `
            <div class="border-b border-white/5 py-3 last:border-0">
              <div class="flex justify-between">
                <div>
                  <div class="font-medium">${t.transaction_type}</div>
                  <div class="text-sm text-gray-400">${t.buyer_name || 'Unknown buyer'} ← ${t.seller_name || 'Unknown seller'}</div>
                </div>
                <div class="text-right">
                  <div class="font-display font-semibold text-brand-500">$${formatNumber(t.price)}</div>
                  <div class="text-xs text-gray-500">${formatDate(t.transaction_date)}</div>
                </div>
              </div>
            </div>
          `).join('')
        }
      </div>

      <!-- Leases -->
      <div class="glass rounded-2xl p-6">
        <h2 class="font-display font-semibold text-lg mb-4">Tenants & Leases</h2>
        ${data.leases.length === 0
          ? '<p class="text-gray-500">No lease data available.</p>'
          : data.leases.map(l => `
            <div class="border-b border-white/5 py-3 last:border-0">
              <div class="flex justify-between">
                <div>
                  <div class="font-medium">${l.tenant_name}</div>
                  <div class="text-sm text-gray-400">${l.tenant_industry || ''} • ${l.square_feet ? formatNumber(l.square_feet) + ' SF' : ''}</div>
                </div>
                <div class="text-right">
                  <div class="text-sm">${l.end_date ? 'Exp: ' + formatDate(l.end_date) : ''}</div>
                </div>
              </div>
            </div>
          `).join('')
        }
      </div>
    `;
  } catch (error) {
    document.getElementById('property-content').innerHTML = '<p class="text-red-400">Failed to load property.</p>';
  }
}

// Auth handlers
async function handleLogin(e) {
  e.preventDefault();
  const email = document.getElementById('login-email').value;
  const password = document.getElementById('login-password').value;
  const errorEl = document.getElementById('login-error');

  try {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    const data = await res.json();

    if (!res.ok) {
      errorEl.textContent = data.error;
      errorEl.classList.remove('hidden');
      trackEvent('login_failed', { error: data.error });
      return;
    }

    currentUser = data.user;
    trackEvent('login_success', { user_id: data.user.id });
    currentPage = 'dashboard';
    render();
  } catch (error) {
    errorEl.textContent = 'Login failed. Please try again.';
    errorEl.classList.remove('hidden');
    trackEvent('login_failed', { error: 'network_error' });
  }
}

async function handleSignup(e) {
  e.preventDefault();
  const name = document.getElementById('signup-name').value;
  const company = document.getElementById('signup-company').value;
  const email = document.getElementById('signup-email').value;
  const password = document.getElementById('signup-password').value;
  const referral_code = document.getElementById('signup-referral-code')?.value || '';
  const errorEl = document.getElementById('signup-error');

  try {
    const res = await fetch('/api/auth/signup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, company, email, password, referral_code })
    });
    const data = await res.json();

    if (!res.ok) {
      errorEl.textContent = data.error;
      errorEl.classList.remove('hidden');
      trackEvent('signup_failed', { error: data.error });
      return;
    }

    currentUser = data.user;
    trackEvent('signup_success', {
      user_id: data.user.id,
      referral_applied: data.referral_applied || false
    });

    // Clear referral code from session
    sessionStorage.removeItem('referral_code');

    currentPage = 'dashboard';
    render();
  } catch (error) {
    errorEl.textContent = 'Signup failed. Please try again.';
    errorEl.classList.remove('hidden');
    trackEvent('signup_failed', { error: 'network_error' });
  }
}

async function handleLogout() {
  await fetch('/api/auth/logout', { method: 'POST' });
  currentUser = null;
  currentPage = 'landing';
  render();
}

// Toggle land-specific fields based on property type
function toggleLandFields() {
  const propertyType = document.getElementById('track-type').value;
  const landFields = document.getElementById('land-fields');
  const isLand = propertyType.toLowerCase().includes('land') || propertyType.toLowerCase().includes('development');
  landFields.style.display = isLand ? 'block' : 'none';
}

// Property actions
async function handleTrackProperty(e) {
  e.preventDefault();
  const errorEl = document.getElementById('track-error');

  const propertyType = document.getElementById('track-type').value;
  const isLand = propertyType.toLowerCase().includes('land') || propertyType.toLowerCase().includes('development');

  const body = {
    address: document.getElementById('track-address').value,
    city: document.getElementById('track-city').value,
    state: document.getElementById('track-state').value,
    zip: document.getElementById('track-zip').value,
    property_type: propertyType,
    notes: document.getElementById('track-notes').value
  };

  // Add land-specific fields if land type selected
  if (isLand) {
    const acreage = document.getElementById('track-acreage')?.value;
    const zoning = document.getElementById('track-zoning')?.value;
    const utilities = document.getElementById('track-utilities')?.value;
    const devPotential = document.getElementById('track-dev-potential')?.value;

    body.lot_size = acreage ? parseFloat(acreage) : null;
    body.zoning = zoning || null;
    body.metadata = {
      utilities_available: utilities || null,
      development_potential: devPotential || null
    };
  }

  try {
    const res = await fetch('/api/properties/track', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });
    const data = await res.json();

    if (!res.ok) {
      errorEl.textContent = data.error;
      errorEl.classList.remove('hidden');
      trackEvent('track_property_failed', { error: data.error });
      return;
    }

    trackEvent('property_tracked', {
      property_id: data.property?.id,
      property_type: body.property_type,
      city: body.city,
      state: body.state
    });
    closeModal();
    renderDashboard();
  } catch (error) {
    errorEl.textContent = 'Failed to track property.';
    errorEl.classList.remove('hidden');
    trackEvent('track_property_failed', { error: 'network_error' });
  }
}

async function triggerResearch(propertyId) {
  try {
    const res = await fetch('/api/research', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ property_id: propertyId })
    });
    const data = await res.json();
    alert(data.message || 'Research started!');
  } catch (error) {
    alert('Failed to start research.');
  }
}

async function untrackProperty(propertyId) {
  if (!confirm('Stop tracking this property?')) return;
  try {
    await fetch(`/api/properties/${propertyId}/untrack`, { method: 'DELETE' });
    navigate('dashboard');
  } catch (error) {
    alert('Failed to untrack property.');
  }
}

async function markAllRead() {
  try {
    await fetch('/api/alerts/read-all', { method: 'POST' });
    renderAlerts();
  } catch (error) {
    console.error('Failed to mark all read:', error);
  }
}

// Navigation
function navigate(page) {
  currentPage = page;
  render();
  trackPageView(page);
}

function viewProperty(id) {
  window.currentPropertyId = id;
  currentPage = 'property';
  render();
}

function viewListing(id) {
  currentListingId = id;
  currentPage = 'listing-detail';
  render();
}

// Helpers
function formatNumber(num) {
  if (!num) return '0';
  return Number(num).toLocaleString();
}

function formatDate(date) {
  if (!date) return '';
  return new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

function getAlertColor(type) {
  const colors = {
    transaction: 'bg-green-500/20',
    lease: 'bg-blue-500/20',
    owner: 'bg-purple-500/20',
    market: 'bg-amber-500/20'
  };
  return colors[type] || 'bg-gray-500/20';
}

function getAlertIcon(type) {
  const icons = {
    transaction: '<svg class="w-4 h-4 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>',
    lease: '<svg class="w-4 h-4 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/></svg>',
    owner: '<svg class="w-4 h-4 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/></svg>',
    market: '<svg class="w-4 h-4 text-amber-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"/></svg>'
  };
  return icons[type] || icons.market;
}

// ============== AI CHAT ASSISTANT ==============
let chatMessages = [];
let chatOpen = false;
let chatLoading = false;

function initChatWidget() {
  const chatContainer = document.createElement('div');
  chatContainer.id = 'chat-widget';
  chatContainer.innerHTML = `
    <!-- Chat button -->
    <button id="chat-button" onclick="toggleChat()" class="fixed bottom-6 right-6 w-14 h-14 rounded-full bg-brand-500 hover:bg-brand-600 shadow-lg flex items-center justify-center transition-all hover:scale-110 z-50">
      <svg class="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"/>
      </svg>
    </button>

    <!-- Chat window -->
    <div id="chat-window" class="fixed bottom-24 right-6 w-96 h-[32rem] glass rounded-2xl shadow-2xl flex flex-col transition-all z-50" style="display: none;">
      <!-- Header -->
      <div class="p-4 border-b border-white/10 flex justify-between items-center">
        <div>
          <h3 class="font-display font-semibold text-lg">AI Assistant</h3>
          <p class="text-xs text-gray-400">24/7 CRE Research Help</p>
        </div>
        <button onclick="toggleChat()" class="text-gray-400 hover:text-white">
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/>
          </svg>
        </button>
      </div>

      <!-- Messages -->
      <div id="chat-messages" class="flex-1 overflow-y-auto p-4 space-y-3">
        <div class="text-sm text-gray-400 text-center">
          👋 Hi! I'm your CRE research assistant. Ask me anything about CREma de la CRE or commercial real estate.
        </div>
      </div>

      <!-- Input -->
      <div class="p-4 border-t border-white/10">
        <form onsubmit="sendChatMessage(event)" class="flex gap-2">
          <input type="text" id="chat-input"
                 class="flex-1 px-4 py-2 rounded-lg input-dark text-white text-sm"
                 placeholder="Ask me anything..."
                 autocomplete="off">
          <button type="submit" id="chat-send-btn" class="btn-primary px-4 py-2 rounded-lg">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"/>
            </svg>
          </button>
        </form>
      </div>
    </div>
  `;
  document.body.appendChild(chatContainer);
}

function toggleChat() {
  chatOpen = !chatOpen;
  const chatWindow = document.getElementById('chat-window');
  const chatButton = document.getElementById('chat-button');

  if (chatOpen) {
    chatWindow.style.display = 'flex';
    chatButton.style.transform = 'rotate(180deg)';
    document.getElementById('chat-input').focus();
    trackEvent('chat_opened');
  } else {
    chatWindow.style.display = 'none';
    chatButton.style.transform = 'rotate(0deg)';
  }
}

async function sendChatMessage(e) {
  e.preventDefault();

  const input = document.getElementById('chat-input');
  const message = input.value.trim();
  if (!message || chatLoading) return;

  // Add user message to UI
  chatMessages.push({ role: 'user', content: message });
  renderChatMessages();
  input.value = '';

  // Show loading
  chatLoading = true;
  addLoadingMessage();

  try {
    // Send to API
    const res = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages: chatMessages })
    });
    const data = await res.json();

    // Remove loading
    removeLoadingMessage();

    if (!res.ok) {
      throw new Error(data.error || 'Chat failed');
    }

    // Add assistant response
    chatMessages.push({ role: 'assistant', content: data.message });
    renderChatMessages();

    trackEvent('chat_message_sent', { message_count: chatMessages.length });

  } catch (error) {
    removeLoadingMessage();
    chatMessages.push({
      role: 'assistant',
      content: 'Sorry, I encountered an error. Please try again.'
    });
    renderChatMessages();
    trackEvent('chat_error', { error: error.message });
  } finally {
    chatLoading = false;
  }
}

function renderChatMessages() {
  const container = document.getElementById('chat-messages');
  const messagesHtml = chatMessages.map(msg => {
    if (msg.role === 'user') {
      return `
        <div class="flex justify-end">
          <div class="bg-brand-500 rounded-lg px-4 py-2 max-w-[80%]">
            <p class="text-sm text-white">${escapeHtml(msg.content)}</p>
          </div>
        </div>
      `;
    } else {
      return `
        <div class="flex justify-start">
          <div class="glass rounded-lg px-4 py-2 max-w-[80%]">
            <p class="text-sm text-gray-100">${formatChatMessage(msg.content)}</p>
          </div>
        </div>
      `;
    }
  }).join('');

  container.innerHTML = `
    <div class="text-sm text-gray-400 text-center">
      👋 Hi! I'm your CRE research assistant. Ask me anything about CREma de la CRE or commercial real estate.
    </div>
    ${messagesHtml}
  `;

  // Scroll to bottom
  container.scrollTop = container.scrollHeight;
}

function addLoadingMessage() {
  const container = document.getElementById('chat-messages');
  const loadingDiv = document.createElement('div');
  loadingDiv.id = 'chat-loading';
  loadingDiv.className = 'flex justify-start';
  loadingDiv.innerHTML = `
    <div class="glass rounded-lg px-4 py-2">
      <div class="flex gap-1">
        <span class="w-2 h-2 rounded-full bg-brand-500 animate-bounce" style="animation-delay: 0ms"></span>
        <span class="w-2 h-2 rounded-full bg-brand-500 animate-bounce" style="animation-delay: 150ms"></span>
        <span class="w-2 h-2 rounded-full bg-brand-500 animate-bounce" style="animation-delay: 300ms"></span>
      </div>
    </div>
  `;
  container.appendChild(loadingDiv);
  container.scrollTop = container.scrollHeight;
}

function removeLoadingMessage() {
  const loading = document.getElementById('chat-loading');
  if (loading) loading.remove();
}

function formatChatMessage(text) {
  // Basic markdown-like formatting
  text = escapeHtml(text);
  // Bold
  text = text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
  // Line breaks
  text = text.replace(/\n/g, '<br>');
  return text;
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

// ============== CREATE LISTING ==============
function renderCreateListing() {
  const app = document.getElementById('app');
  app.innerHTML = `
    <div class="min-h-screen">
      ${renderNav()}
      <div class="max-w-4xl mx-auto px-6 py-12">
        <div class="mb-8">
          <button onclick="navigate('dashboard')" class="text-gray-400 hover:text-white flex items-center gap-2 mb-4">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"/>
            </svg>
            Back to Dashboard
          </button>
          <h1 class="font-display text-4xl font-bold mb-2">Create Listing</h1>
          <p class="text-gray-400">List your commercial property for sale or lease</p>
        </div>

        <form id="listing-form" onsubmit="handleCreateListing(event)" class="space-y-8">
          <!-- Property Details -->
          <div class="glass rounded-2xl p-6">
            <h2 class="font-display text-xl font-semibold mb-4">Property Details</h2>
            <div class="grid md:grid-cols-2 gap-4">
              <div class="md:col-span-2">
                <label class="block text-sm text-gray-400 mb-2">Address *</label>
                <input type="text" name="address" required
                       class="w-full px-4 py-3 rounded-lg input-dark text-white"
                       placeholder="123 Main St">
              </div>
              <div>
                <label class="block text-sm text-gray-400 mb-2">City</label>
                <input type="text" name="city"
                       class="w-full px-4 py-3 rounded-lg input-dark text-white"
                       placeholder="San Francisco">
              </div>
              <div>
                <label class="block text-sm text-gray-400 mb-2">State</label>
                <input type="text" name="state"
                       class="w-full px-4 py-3 rounded-lg input-dark text-white"
                       placeholder="CA">
              </div>
              <div>
                <label class="block text-sm text-gray-400 mb-2">ZIP Code</label>
                <input type="text" name="zip"
                       class="w-full px-4 py-3 rounded-lg input-dark text-white"
                       placeholder="94105">
              </div>
              <div>
                <label class="block text-sm text-gray-400 mb-2">Square Feet</label>
                <input type="number" name="square_feet"
                       class="w-full px-4 py-3 rounded-lg input-dark text-white"
                       placeholder="5000">
              </div>
              <div>
                <label class="block text-sm text-gray-400 mb-2">Lot Size (acres)</label>
                <input type="number" step="0.01" name="lot_size"
                       class="w-full px-4 py-3 rounded-lg input-dark text-white"
                       placeholder="0.5">
              </div>
              <div>
                <label class="block text-sm text-gray-400 mb-2">Zoning</label>
                <input type="text" name="zoning"
                       class="w-full px-4 py-3 rounded-lg input-dark text-white"
                       placeholder="C-3">
              </div>
              <div>
                <label class="block text-sm text-gray-400 mb-2">Year Built</label>
                <input type="number" name="year_built"
                       class="w-full px-4 py-3 rounded-lg input-dark text-white"
                       placeholder="1995">
              </div>
              <div class="md:col-span-2">
                <label class="block text-sm text-gray-400 mb-2">Description</label>
                <textarea name="description" rows="4"
                          class="w-full px-4 py-3 rounded-lg input-dark text-white"
                          placeholder="Describe the property, key features, amenities..."></textarea>
              </div>
            </div>
          </div>

          <!-- Listing Type & Pricing -->
          <div class="glass rounded-2xl p-6">
            <h2 class="font-display text-xl font-semibold mb-4">Listing Details</h2>
            <div class="grid md:grid-cols-2 gap-4">
              <div>
                <label class="block text-sm text-gray-400 mb-2">Listing Type *</label>
                <select name="listing_type" required onchange="handleListingTypeChange()"
                        class="w-full px-4 py-3 rounded-lg input-dark text-white">
                  <option value="for_sale">For Sale</option>
                  <option value="for_lease">For Lease</option>
                </select>
              </div>
              <div id="price-field">
                <label class="block text-sm text-gray-400 mb-2">Price ($)</label>
                <input type="number" name="price" step="0.01"
                       class="w-full px-4 py-3 rounded-lg input-dark text-white"
                       placeholder="1500000">
              </div>
              <div id="lease-terms-field" style="display: none;" class="md:col-span-2">
                <label class="block text-sm text-gray-400 mb-2">Lease Terms</label>
                <textarea name="lease_terms" rows="3"
                          class="w-full px-4 py-3 rounded-lg input-dark text-white"
                          placeholder="Monthly rent, term length, escalations, etc."></textarea>
              </div>
              <div>
                <label class="block text-sm text-gray-400 mb-2">Availability Date</label>
                <input type="date" name="availability_date"
                       class="w-full px-4 py-3 rounded-lg input-dark text-white">
              </div>
            </div>
          </div>

          <!-- Contact Info -->
          <div class="glass rounded-2xl p-6">
            <h2 class="font-display text-xl font-semibold mb-4">Contact Information</h2>
            <div class="grid md:grid-cols-2 gap-4">
              <div>
                <label class="block text-sm text-gray-400 mb-2">Contact Name</label>
                <input type="text" name="contact_name"
                       class="w-full px-4 py-3 rounded-lg input-dark text-white"
                       placeholder="John Smith">
              </div>
              <div>
                <label class="block text-sm text-gray-400 mb-2">Email</label>
                <input type="email" name="contact_email"
                       class="w-full px-4 py-3 rounded-lg input-dark text-white"
                       placeholder="john@company.com">
              </div>
              <div>
                <label class="block text-sm text-gray-400 mb-2">Phone</label>
                <input type="tel" name="contact_phone"
                       class="w-full px-4 py-3 rounded-lg input-dark text-white"
                       placeholder="(415) 555-0100">
              </div>
            </div>
          </div>

          <!-- Photos Upload -->
          <div class="glass rounded-2xl p-6">
            <h2 class="font-display text-xl font-semibold mb-4">Property Photos</h2>
            <p class="text-sm text-gray-400 mb-4">Upload up to 20 photos (JPEG, PNG, max 20MB each)</p>
            <input type="file" name="photos" multiple accept="image/jpeg,image/png,image/webp"
                   id="photos-input" class="hidden" onchange="handlePhotoPreview(event)">
            <button type="button" onclick="document.getElementById('photos-input').click()"
                    class="w-full px-4 py-8 rounded-lg input-dark hover:border-brand-500 transition flex flex-col items-center justify-center gap-2">
              <svg class="w-12 h-12 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"/>
              </svg>
              <span class="text-gray-400">Click to upload photos</span>
            </button>
            <div id="photo-previews" class="grid grid-cols-3 md:grid-cols-4 gap-4 mt-4"></div>
          </div>

          <!-- Floorplans Upload -->
          <div class="glass rounded-2xl p-6">
            <h2 class="font-display text-xl font-semibold mb-4">Floorplans / Building Layout</h2>
            <p class="text-sm text-gray-400 mb-4">Upload floorplans or building diagrams (up to 10 files)</p>
            <input type="file" name="floorplans" multiple accept="image/*,application/pdf"
                   id="floorplans-input" class="hidden" onchange="handleFloorplanPreview(event)">
            <button type="button" onclick="document.getElementById('floorplans-input').click()"
                    class="w-full px-4 py-8 rounded-lg input-dark hover:border-brand-500 transition flex flex-col items-center justify-center gap-2">
              <svg class="w-12 h-12 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/>
              </svg>
              <span class="text-gray-400">Click to upload floorplans</span>
            </button>
            <div id="floorplan-previews" class="grid grid-cols-2 md:grid-cols-3 gap-4 mt-4"></div>
          </div>

          <!-- Submit -->
          <div class="flex gap-4">
            <button type="button" onclick="navigate('dashboard')"
                    class="px-6 py-3 rounded-lg glass hover:bg-white/5 transition">
              Cancel
            </button>
            <button type="submit"
                    class="flex-1 btn-primary py-3 rounded-lg font-semibold flex items-center justify-center gap-2">
              <span id="submit-text">Create Listing</span>
              <svg id="submit-spinner" class="hidden animate-spin w-5 h-5" fill="none" viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
            </button>
          </div>

          <div id="listing-error" class="text-red-400 text-sm hidden"></div>
        </form>
      </div>
    </div>
  `;
}

function handleListingTypeChange() {
  const listingType = document.querySelector('[name="listing_type"]').value;
  const leaseTermsField = document.getElementById('lease-terms-field');

  if (listingType === 'for_lease') {
    leaseTermsField.style.display = 'block';
  } else {
    leaseTermsField.style.display = 'none';
  }
}

function handlePhotoPreview(event) {
  const files = Array.from(event.target.files);
  const container = document.getElementById('photo-previews');
  container.innerHTML = '';

  files.forEach((file, index) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const div = document.createElement('div');
      div.className = 'relative group';
      div.innerHTML = `
        <img src="${e.target.result}" class="w-full h-24 object-cover rounded-lg">
        <div class="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition flex items-center justify-center rounded-lg">
          <span class="text-xs text-white">${file.name}</span>
        </div>
      `;
      container.appendChild(div);
    };
    reader.readAsDataURL(file);
  });
}

function handleFloorplanPreview(event) {
  const files = Array.from(event.target.files);
  const container = document.getElementById('floorplan-previews');
  container.innerHTML = '';

  files.forEach((file) => {
    const div = document.createElement('div');
    div.className = 'glass rounded-lg p-4 flex items-center gap-3';
    div.innerHTML = `
      <svg class="w-8 h-8 text-brand-500 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/>
      </svg>
      <div class="flex-1 min-w-0">
        <p class="text-sm text-white truncate">${file.name}</p>
        <p class="text-xs text-gray-500">${(file.size / 1024 / 1024).toFixed(2)} MB</p>
      </div>
    `;
    container.appendChild(div);
  });
}

async function handleCreateListing(event) {
  event.preventDefault();

  const submitBtn = event.target.querySelector('[type="submit"]');
  const submitText = document.getElementById('submit-text');
  const submitSpinner = document.getElementById('submit-spinner');
  const errorDiv = document.getElementById('listing-error');

  // Show loading state
  submitBtn.disabled = true;
  submitText.classList.add('hidden');
  submitSpinner.classList.remove('hidden');
  errorDiv.classList.add('hidden');

  try {
    const formData = new FormData(event.target);

    // Add photo files
    const photoInput = document.getElementById('photos-input');
    if (photoInput.files.length > 0) {
      Array.from(photoInput.files).forEach(file => {
        formData.append('photos', file);
      });
    }

    // Add floorplan files
    const floorplanInput = document.getElementById('floorplans-input');
    if (floorplanInput.files.length > 0) {
      Array.from(floorplanInput.files).forEach(file => {
        formData.append('floorplans', file);
      });
    }

    const response = await fetch('/api/listings', {
      method: 'POST',
      body: formData
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || 'Failed to create listing');
    }

    // Store listing ID and navigate to success page
    window.currentListingId = data.listing.id;
    navigate('listing-success');

  } catch (error) {
    console.error('Create listing error:', error);
    errorDiv.textContent = error.message;
    errorDiv.classList.remove('hidden');

    // Reset button state
    submitBtn.disabled = false;
    submitText.classList.remove('hidden');
    submitSpinner.classList.add('hidden');
  }
}

function renderListingSuccess() {
  const listingId = window.currentListingId;
  const app = document.getElementById('app');
  app.innerHTML = `
    <div class="min-h-screen flex items-center justify-center p-6">
      <div class="max-w-2xl w-full text-center">
        <div class="glass rounded-3xl p-12">
          <div class="w-20 h-20 rounded-full bg-green-500/20 flex items-center justify-center mx-auto mb-6">
            <svg class="w-10 h-10 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/>
            </svg>
          </div>
          <h1 class="font-display text-4xl font-bold mb-4">Listing Created!</h1>
          <p class="text-xl text-gray-400 mb-8">
            Your property listing has been published successfully.
          </p>
          <div class="flex flex-col sm:flex-row gap-4 justify-center">
            <button onclick="window.open('https://proppulse-an0x.polsia.app/listings/${listingId}', '_blank')"
                    class="btn-primary px-6 py-3 rounded-lg font-semibold flex items-center justify-center gap-2">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/>
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/>
              </svg>
              View Listing
            </button>
            <button onclick="navigate('dashboard')"
                    class="px-6 py-3 rounded-lg glass hover:bg-white/5 transition font-semibold">
              Back to Dashboard
            </button>
          </div>
        </div>
      </div>
    </div>
  `;
}

// ============== MARKETPLACE ==============
async function renderMarketplace() {
  const app = document.getElementById('app');
  app.innerHTML = `
    ${renderNav()}
    <div class="max-w-7xl mx-auto px-6 py-8">
      <div class="flex justify-between items-center mb-8">
        <div>
          <h1 class="font-display text-4xl font-bold">Marketplace</h1>
          <p class="text-gray-400 mt-2">Browse commercial properties for sale and lease</p>
        </div>
      </div>

      <!-- Filters -->
      <div class="glass rounded-xl p-6 mb-6">
        <div class="grid md:grid-cols-4 gap-4">
          <div>
            <label class="block text-sm text-gray-400 mb-2">Type</label>
            <select id="filter-type" class="w-full px-4 py-2 rounded-lg input-dark text-white text-sm" onchange="filterMarketplace()">
              <option value="">All Types</option>
              <option value="for_sale">For Sale</option>
              <option value="for_lease">For Lease</option>
            </select>
          </div>
          <div>
            <label class="block text-sm text-gray-400 mb-2">City</label>
            <input type="text" id="filter-city" placeholder="Any city"
                   class="w-full px-4 py-2 rounded-lg input-dark text-white text-sm"
                   onkeyup="filterMarketplace()">
          </div>
          <div>
            <label class="block text-sm text-gray-400 mb-2">State</label>
            <input type="text" id="filter-state" placeholder="Any state"
                   class="w-full px-4 py-2 rounded-lg input-dark text-white text-sm"
                   onkeyup="filterMarketplace()">
          </div>
          <div>
            <label class="block text-sm text-gray-400 mb-2">Max Price</label>
            <input type="number" id="filter-max-price" placeholder="No limit"
                   class="w-full px-4 py-2 rounded-lg input-dark text-white text-sm"
                   onkeyup="filterMarketplace()">
          </div>
        </div>
      </div>

      <!-- Save Search Button -->
      <div class="flex justify-end mb-6">
        <button onclick="saveCurrentSearch()" class="flex items-center gap-2 px-4 py-2 rounded-lg bg-brand-500/10 text-brand-500 hover:bg-brand-500/20 transition font-medium">
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z"/>
          </svg>
          Save This Search
        </button>
      </div>

      <div id="marketplace-content">Loading...</div>
    </div>
  `;

  loadMarketplaceListings();
}

async function loadMarketplaceListings() {
  try {
    const type = document.getElementById('filter-type')?.value || '';
    const city = document.getElementById('filter-city')?.value || '';
    const state = document.getElementById('filter-state')?.value || '';
    const maxPrice = document.getElementById('filter-max-price')?.value || '';

    const params = new URLSearchParams();
    if (type) params.append('type', type);
    if (city) params.append('city', city);
    if (state) params.append('state', state);
    if (maxPrice) params.append('max_price', maxPrice);

    const res = await fetch('/api/listings?' + params.toString());
    const data = await res.json();

    const content = document.getElementById('marketplace-content');

    if (data.listings.length === 0) {
      content.innerHTML = `
        <div class="glass rounded-xl p-12 text-center">
          <div class="w-16 h-16 rounded-2xl bg-gray-500/10 flex items-center justify-center mx-auto mb-4">
            <svg class="w-8 h-8 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"/>
            </svg>
          </div>
          <h3 class="font-display text-lg font-semibold mb-2">No listings found</h3>
          <p class="text-gray-400">Try adjusting your filters or check back later for new properties.</p>
        </div>
      `;
      return;
    }

    content.innerHTML = `
      <div class="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        ${data.listings.map(listing => renderListingCard(listing)).join('')}
      </div>
    `;
  } catch (error) {
    console.error('Failed to load listings:', error);
    document.getElementById('marketplace-content').innerHTML = `
      <div class="glass rounded-xl p-8 text-center">
        <p class="text-red-400">Failed to load listings. Please try again.</p>
      </div>
    `;
  }
}

function filterMarketplace() {
  loadMarketplaceListings();
}

function renderListingCard(listing) {
  const photos = typeof listing.photos === 'string' ? JSON.parse(listing.photos) : listing.photos;
  const primaryPhoto = photos && photos.length > 0 ? photos[0] : null;

  const badge = listing.listing_type === 'for_sale'
    ? '<span class="text-xs px-2 py-1 rounded bg-green-500/20 text-green-400">For Sale</span>'
    : '<span class="text-xs px-2 py-1 rounded bg-blue-500/20 text-blue-400">For Lease</span>';

  return `
    <div class="glass rounded-xl overflow-hidden hover:border-brand-500/30 transition cursor-pointer" onclick="viewListing(${listing.id})">
      ${primaryPhoto
        ? `<div class="h-48 bg-surface-100 bg-cover bg-center" style="background-image: url('${primaryPhoto}')"></div>`
        : `<div class="h-48 bg-surface-100 flex items-center justify-center">
             <svg class="w-12 h-12 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
               <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"/>
             </svg>
           </div>`
      }
      <div class="p-5">
        <div class="flex items-start justify-between mb-2">
          <div class="font-display font-semibold text-lg">${listing.address}</div>
          ${badge}
        </div>
        <div class="text-sm text-gray-400 mb-3">${listing.city || ''}, ${listing.state || ''} ${listing.zip || ''}</div>

        <div class="flex items-center justify-between mb-3">
          <div class="font-display text-2xl font-bold text-brand-500">
            ${listing.price ? '$' + formatNumber(listing.price) : 'Price TBD'}
          </div>
          ${listing.square_feet ? `<div class="text-sm text-gray-400">${formatNumber(listing.square_feet)} SF</div>` : ''}
        </div>

        ${listing.description
          ? `<p class="text-sm text-gray-400 line-clamp-2">${listing.description}</p>`
          : ''
        }
      </div>
    </div>
  `;
}

// ============== LISTING DETAIL ==============
async function renderListingDetail() {
  const app = document.getElementById('app');
  const listingId = currentListingId;

  app.innerHTML = `
    ${renderNav()}
    <div class="max-w-6xl mx-auto px-6 py-8">
      <div id="listing-content">Loading...</div>
    </div>
  `;

  try {
    const res = await fetch(`/api/listings/${listingId}`);
    const data = await res.json();
    const listing = data.listing;

    const photos = typeof listing.photos === 'string' ? JSON.parse(listing.photos) : (listing.photos || []);
    const floorplans = typeof listing.floorplans === 'string' ? JSON.parse(listing.floorplans) : (listing.floorplans || []);

    document.getElementById('listing-content').innerHTML = `
      <!-- Back button -->
      <button onclick="navigate('marketplace')" class="text-gray-400 hover:text-white flex items-center gap-2 mb-6">
        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"/>
        </svg>
        Back to Marketplace
      </button>

      <!-- Header -->
      <div class="mb-8">
        <div class="flex items-start justify-between mb-2">
          <div>
            <h1 class="font-display text-4xl font-bold mb-2">${listing.address}</h1>
            <p class="text-xl text-gray-400">${listing.city || ''}, ${listing.state || ''} ${listing.zip || ''}</p>
          </div>
          <div class="text-right">
            ${listing.listing_type === 'for_sale'
              ? '<span class="inline-block px-3 py-1 rounded-lg bg-green-500/20 text-green-400 font-medium">For Sale</span>'
              : '<span class="inline-block px-3 py-1 rounded-lg bg-blue-500/20 text-blue-400 font-medium">For Lease</span>'
            }
          </div>
        </div>
        <div class="font-display text-4xl font-bold text-brand-500 mt-4">
          ${listing.price ? '$' + formatNumber(listing.price) : 'Price Available Upon Request'}
        </div>
      </div>

      <div class="grid lg:grid-cols-3 gap-8">
        <!-- Main Content -->
        <div class="lg:col-span-2 space-y-6">
          <!-- Photo Gallery -->
          ${photos.length > 0 ? `
            <div class="glass rounded-2xl overflow-hidden">
              <div id="photo-gallery" class="relative">
                <img id="main-photo" src="${photos[0]}" alt="Property photo" class="w-full h-96 object-cover">
                ${photos.length > 1 ? `
                  <button onclick="previousPhoto()" class="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full glass backdrop-blur-xl flex items-center justify-center hover:bg-white/20 transition">
                    <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"/>
                    </svg>
                  </button>
                  <button onclick="nextPhoto()" class="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full glass backdrop-blur-xl flex items-center justify-center hover:bg-white/20 transition">
                    <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"/>
                    </svg>
                  </button>
                  <div class="absolute bottom-4 right-4 px-3 py-1 rounded-lg glass backdrop-blur-xl text-sm">
                    <span id="photo-counter">1</span> / ${photos.length}
                  </div>
                ` : ''}
              </div>
              ${photos.length > 1 ? `
                <div class="p-4 flex gap-2 overflow-x-auto">
                  ${photos.map((photo, i) => `
                    <img src="${photo}" onclick="showPhoto(${i})"
                         class="w-20 h-20 object-cover rounded-lg cursor-pointer hover:opacity-75 transition ${i === 0 ? 'ring-2 ring-brand-500' : ''}"
                         data-thumb-index="${i}">
                  `).join('')}
                </div>
              ` : ''}
            </div>
          ` : ''}

          <!-- Property Details -->
          <div class="glass rounded-2xl p-6">
            <h2 class="font-display text-2xl font-semibold mb-6">Property Details</h2>
            <div class="grid grid-cols-2 gap-6">
              ${listing.square_feet ? `
                <div>
                  <div class="text-sm text-gray-400 mb-1">Square Feet</div>
                  <div class="font-semibold text-lg">${formatNumber(listing.square_feet)} SF</div>
                </div>
              ` : ''}
              ${listing.lot_size ? `
                <div>
                  <div class="text-sm text-gray-400 mb-1">Lot Size</div>
                  <div class="font-semibold text-lg">${listing.lot_size} acres</div>
                </div>
              ` : ''}
              ${listing.year_built ? `
                <div>
                  <div class="text-sm text-gray-400 mb-1">Year Built</div>
                  <div class="font-semibold text-lg">${listing.year_built}</div>
                </div>
              ` : ''}
              ${listing.zoning ? `
                <div>
                  <div class="text-sm text-gray-400 mb-1">Zoning</div>
                  <div class="font-semibold text-lg">${listing.zoning}</div>
                </div>
              ` : ''}
              ${listing.listing_type === 'for_lease' && listing.lease_terms ? `
                <div>
                  <div class="text-sm text-gray-400 mb-1">Lease Terms</div>
                  <div class="font-semibold text-lg">${listing.lease_terms}</div>
                </div>
              ` : ''}
              ${listing.availability_date ? `
                <div>
                  <div class="text-sm text-gray-400 mb-1">Available</div>
                  <div class="font-semibold text-lg">${formatDate(listing.availability_date)}</div>
                </div>
              ` : ''}
            </div>
          </div>

          <!-- Description -->
          ${listing.description ? `
            <div class="glass rounded-2xl p-6">
              <h2 class="font-display text-2xl font-semibold mb-4">Description</h2>
              <p class="text-gray-300 leading-relaxed">${listing.description}</p>
            </div>
          ` : ''}

          <!-- Floorplans -->
          ${floorplans.length > 0 ? `
            <div class="glass rounded-2xl p-6">
              <h2 class="font-display text-2xl font-semibold mb-4">Floorplans</h2>
              <div class="grid grid-cols-2 gap-4">
                ${floorplans.map(fp => `
                  <a href="${fp}" target="_blank" class="group">
                    <img src="${fp}" alt="Floorplan" class="w-full h-48 object-cover rounded-lg group-hover:opacity-75 transition">
                  </a>
                `).join('')}
              </div>
            </div>
          ` : ''}
        </div>

        <!-- Sidebar -->
        <div class="lg:col-span-1 space-y-6">
          <!-- Broker Card -->
          <div class="glass rounded-2xl p-6 sticky top-8">
            <h3 class="font-display text-xl font-semibold mb-4">Listing Broker</h3>

            <div class="mb-6">
              <div class="flex items-center gap-4 mb-4">
                ${listing.broker_photo
                  ? `<img src="${listing.broker_photo}" class="w-16 h-16 rounded-full object-cover cursor-pointer" onclick="viewBrokerProfile(${listing.user_id})">`
                  : `<div class="w-16 h-16 rounded-full bg-brand-500/20 flex items-center justify-center cursor-pointer" onclick="viewBrokerProfile(${listing.user_id})">
                       <svg class="w-8 h-8 text-brand-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                         <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/>
                       </svg>
                     </div>`
                }
                <div class="flex-1">
                  <button onclick="viewBrokerProfile(${listing.user_id})" class="font-semibold hover:text-brand-500 transition text-left">${listing.broker_name || 'Broker'}</button>
                  ${listing.broker_company ? `<p class="text-sm text-gray-400">${listing.broker_company}</p>` : ''}
                  ${listing.broker_license ? `<p class="text-xs text-gray-500">Lic: ${listing.broker_license}</p>` : ''}
                </div>
              </div>

              ${listing.broker_bio ? `<p class="text-sm text-gray-400 mb-4">${listing.broker_bio.substring(0, 150)}${listing.broker_bio.length > 150 ? '...' : ''}</p>` : ''}

              <div class="space-y-3">
                ${listing.broker_email ? `
                  <a href="mailto:${listing.broker_email}" class="flex items-center gap-3 text-sm text-gray-400 hover:text-brand-500 transition">
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/>
                    </svg>
                    ${listing.broker_email}
                  </a>
                ` : ''}
                ${listing.broker_phone ? `
                  <a href="tel:${listing.broker_phone}" class="flex items-center gap-3 text-sm text-gray-400 hover:text-brand-500 transition">
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"/>
                    </svg>
                    ${listing.broker_phone}
                  </a>
                ` : ''}
              </div>
            </div>

            <div class="border-t border-white/10 pt-4 mb-4"></div>

            <!-- Contact Buttons -->
            ${currentUser && currentUser.id !== listing.user_id ? `
              <button onclick="contactBroker(${listing.user_id}, ${listing.id})" class="w-full btn-primary py-3 rounded-lg font-semibold flex items-center justify-center gap-2 mb-3">
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"/>
                </svg>
                Message Broker
              </button>
              <button onclick="viewBrokerProfile(${listing.user_id})" class="w-full glass px-4 py-3 rounded-lg hover:bg-white/5 transition flex items-center justify-center gap-2 text-sm">
                View Full Profile
              </button>
            ` : !currentUser ? `
              <form onsubmit="handleContactSeller(event, ${listing.id})" class="space-y-4">
                <p class="text-sm text-gray-400 mb-3">Fill out this form to contact the broker</p>
                <div>
                  <label class="block text-sm text-gray-400 mb-2">Your Name</label>
                  <input type="text" id="contact-name" required
                         class="w-full px-4 py-2 rounded-lg input-dark text-white text-sm"
                         placeholder="John Doe">
                </div>
                <div>
                  <label class="block text-sm text-gray-400 mb-2">Your Email</label>
                  <input type="email" id="contact-email" required
                         class="w-full px-4 py-2 rounded-lg input-dark text-white text-sm"
                         placeholder="you@company.com">
                </div>
                <div>
                  <label class="block text-sm text-gray-400 mb-2">Your Phone</label>
                  <input type="tel" id="contact-phone"
                         class="w-full px-4 py-2 rounded-lg input-dark text-white text-sm"
                         placeholder="(555) 123-4567">
                </div>
                <div>
                  <label class="block text-sm text-gray-400 mb-2">Message</label>
                  <textarea id="contact-message" rows="4" required
                            class="w-full px-4 py-2 rounded-lg input-dark text-white text-sm resize-none"
                            placeholder="I'm interested in this property..."></textarea>
                </div>
                <div id="contact-error" class="text-red-400 text-sm hidden"></div>
                <div id="contact-success" class="text-green-400 text-sm hidden"></div>
                <button type="submit" class="w-full btn-primary py-3 rounded-lg font-semibold flex items-center justify-center gap-2">
                  <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/>
                  </svg>
                  Send Inquiry
                </button>
              </form>
            ` : `
              <div class="text-center text-sm text-gray-400">This is your listing</div>
            `}

            <!-- Share/Save -->
            <div class="mt-6 pt-6 border-t border-white/10">
              <div class="flex gap-2">
                <button onclick="shareListing()" class="flex-1 glass px-4 py-2 rounded-lg hover:bg-white/5 transition flex items-center justify-center gap-2 text-sm">
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z"/>
                  </svg>
                  Share
                </button>
                <button onclick="saveListing(${listing.id})" class="flex-1 glass px-4 py-2 rounded-lg hover:bg-white/5 transition flex items-center justify-center gap-2 text-sm">
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z"/>
                  </svg>
                  Save
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;

    // Set up photo gallery state
    window.listingPhotos = photos;
    window.currentPhotoIndex = 0;

  } catch (error) {
    console.error('Failed to load listing:', error);
    document.getElementById('listing-content').innerHTML = `
      <div class="glass rounded-xl p-8 text-center">
        <p class="text-red-400">Failed to load listing. Please try again.</p>
        <button onclick="navigate('marketplace')" class="mt-4 btn-primary px-6 py-2 rounded-lg">
          Back to Marketplace
        </button>
      </div>
    `;
  }
}

// Photo gallery controls
function showPhoto(index) {
  window.currentPhotoIndex = index;
  document.getElementById('main-photo').src = window.listingPhotos[index];
  document.getElementById('photo-counter').textContent = index + 1;

  // Update thumbnails
  document.querySelectorAll('[data-thumb-index]').forEach(thumb => {
    if (parseInt(thumb.dataset.thumbIndex) === index) {
      thumb.classList.add('ring-2', 'ring-brand-500');
    } else {
      thumb.classList.remove('ring-2', 'ring-brand-500');
    }
  });
}

function nextPhoto() {
  const newIndex = (window.currentPhotoIndex + 1) % window.listingPhotos.length;
  showPhoto(newIndex);
}

function previousPhoto() {
  const newIndex = (window.currentPhotoIndex - 1 + window.listingPhotos.length) % window.listingPhotos.length;
  showPhoto(newIndex);
}

// Contact seller handler
async function handleContactSeller(e, listingId) {
  e.preventDefault();

  const name = document.getElementById('contact-name').value;
  const email = document.getElementById('contact-email').value;
  const phone = document.getElementById('contact-phone').value;
  const message = document.getElementById('contact-message').value;

  const errorDiv = document.getElementById('contact-error');
  const successDiv = document.getElementById('contact-success');
  const submitBtn = e.target.querySelector('[type="submit"]');

  errorDiv.classList.add('hidden');
  successDiv.classList.add('hidden');
  submitBtn.disabled = true;
  submitBtn.innerHTML = '<svg class="animate-spin w-5 h-5 mx-auto" fill="none" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>';

  try {
    const response = await fetch(`/api/listings/${listingId}/inquiries`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, phone, message })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || 'Failed to send inquiry');
    }

    successDiv.textContent = 'Your inquiry has been sent! The broker will contact you soon.';
    successDiv.classList.remove('hidden');
    e.target.reset();

    trackEvent('listing_inquiry_sent', { listing_id: listingId });
  } catch (error) {
    console.error('Inquiry error:', error);
    errorDiv.textContent = error.message || 'Failed to send inquiry. Please try again.';
    errorDiv.classList.remove('hidden');
  } finally {
    submitBtn.disabled = false;
    submitBtn.innerHTML = '<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/></svg> Send Inquiry';
  }
}

// Share listing
function shareListing() {
  if (navigator.share) {
    navigator.share({
      title: document.querySelector('h1').textContent,
      url: window.location.href
    }).catch(() => {});
  } else {
    // Fallback: copy to clipboard
    navigator.clipboard.writeText(window.location.href);
    alert('Link copied to clipboard!');
  }
}

// Save listing (would integrate with user's saved listings)
function saveListing(listingId) {
  trackEvent('listing_saved', { listing_id: listingId });
  alert('Listing saved! (Feature coming soon)');
}

// ============== SAVED SEARCHES ==============
async function renderSavedSearches() {
  const app = document.getElementById('app');
  app.innerHTML = `
    ${renderNav()}
    <div class="max-w-7xl mx-auto px-6 py-8">
      <div class="flex justify-between items-center mb-8">
        <div>
          <h1 class="font-display text-4xl font-bold">Saved Searches</h1>
          <p class="text-gray-400 mt-2">Manage your saved searches and email alerts</p>
        </div>
      </div>

      <div id="saved-searches-content">Loading...</div>
    </div>
  `;

  loadSavedSearches();
}

async function loadSavedSearches() {
  try {
    const res = await fetch('/api/saved-searches');
    const data = await res.json();

    const content = document.getElementById('saved-searches-content');

    if (data.saved_searches.length === 0) {
      content.innerHTML = `
        <div class="glass rounded-xl p-12 text-center">
          <div class="w-16 h-16 rounded-2xl bg-gray-500/10 flex items-center justify-center mx-auto mb-4">
            <svg class="w-8 h-8 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z"/>
            </svg>
          </div>
          <h3 class="font-display text-lg font-semibold mb-2">No saved searches yet</h3>
          <p class="text-gray-400 mb-4">Save a search from the marketplace to get email alerts for new listings</p>
          <button onclick="navigate('marketplace')" class="btn-primary px-6 py-2 rounded-lg font-medium">
            Browse Marketplace
          </button>
        </div>
      `;
      return;
    }

    content.innerHTML = `
      <div class="space-y-4">
        ${data.saved_searches.map(search => renderSavedSearchCard(search)).join('')}
      </div>
    `;
  } catch (error) {
    console.error('Failed to load saved searches:', error);
    document.getElementById('saved-searches-content').innerHTML = `
      <div class="glass rounded-xl p-8 text-center">
        <p class="text-red-400">Failed to load saved searches. Please try again.</p>
      </div>
    `;
  }
}

function renderSavedSearchCard(search) {
  const criteria = search.search_criteria;

  // Build search description
  const parts = [];
  if (criteria.type) {
    parts.push(criteria.type === 'for_sale' ? 'For Sale' : 'For Lease');
  }
  if (criteria.city) parts.push(criteria.city);
  if (criteria.state) parts.push(criteria.state);
  if (criteria.min_price || criteria.max_price) {
    const min = criteria.min_price ? `$${formatNumber(criteria.min_price)}` : '';
    const max = criteria.max_price ? `$${formatNumber(criteria.max_price)}` : '';
    if (min && max) parts.push(`${min} - ${max}`);
    else if (min) parts.push(`${min}+`);
    else if (max) parts.push(`up to ${max}`);
  }

  const searchDesc = parts.join(' • ') || 'All properties';

  const alertBadge = search.alerts_enabled
    ? `<span class="text-xs px-2 py-1 rounded bg-green-500/20 text-green-400 flex items-center gap-1">
         <svg class="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
           <path d="M10 2a6 6 0 00-6 6v3.586l-.707.707A1 1 0 004 14h12a1 1 0 00.707-1.707L16 11.586V8a6 6 0 00-6-6zM10 18a3 3 0 01-3-3h6a3 3 0 01-3 3z"/>
         </svg>
         ${search.alert_frequency} alerts
       </span>`
    : `<span class="text-xs px-2 py-1 rounded bg-gray-500/20 text-gray-400">Alerts off</span>`;

  return `
    <div class="glass rounded-xl p-6">
      <div class="flex items-start justify-between mb-4">
        <div class="flex-1">
          <h3 class="font-display text-xl font-semibold mb-1">${search.name}</h3>
          <p class="text-gray-400 text-sm">${searchDesc}</p>
        </div>
        ${alertBadge}
      </div>

      <div class="flex items-center gap-3 text-sm">
        <button onclick="viewSavedSearch(${search.id})" class="text-brand-500 hover:text-brand-400 font-medium">
          View Matches
        </button>
        <button onclick="toggleAlerts(${search.id}, ${!search.alerts_enabled})" class="text-gray-400 hover:text-white">
          ${search.alerts_enabled ? 'Disable Alerts' : 'Enable Alerts'}
        </button>
        <button onclick="editSavedSearchFrequency(${search.id}, '${search.alert_frequency}')" class="text-gray-400 hover:text-white">
          Change Frequency
        </button>
        <button onclick="deleteSavedSearch(${search.id})" class="text-red-400 hover:text-red-300 ml-auto">
          Delete
        </button>
      </div>
    </div>
  `;
}

async function viewSavedSearch(searchId) {
  try {
    const res = await fetch(`/api/saved-searches/${searchId}/matches`);
    const data = await res.json();

    // Navigate to marketplace with the criteria pre-filled
    const criteria = data.saved_search.search_criteria;
    navigate('marketplace');

    // Wait for marketplace to render, then apply filters
    setTimeout(() => {
      if (criteria.type) document.getElementById('filter-type').value = criteria.type;
      if (criteria.city) document.getElementById('filter-city').value = criteria.city;
      if (criteria.state) document.getElementById('filter-state').value = criteria.state;
      if (criteria.max_price) document.getElementById('filter-max-price').value = criteria.max_price;
      filterMarketplace();
    }, 100);
  } catch (error) {
    console.error('Failed to view saved search:', error);
    alert('Failed to load search. Please try again.');
  }
}

async function toggleAlerts(searchId, enabled) {
  try {
    const res = await fetch(`/api/saved-searches/${searchId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ alerts_enabled: enabled })
    });

    const data = await res.json();
    if (data.success) {
      loadSavedSearches();
    } else {
      alert('Failed to update alerts');
    }
  } catch (error) {
    console.error('Failed to toggle alerts:', error);
    alert('Failed to update alerts. Please try again.');
  }
}

async function editSavedSearchFrequency(searchId, currentFrequency) {
  const frequency = prompt(
    'Email alert frequency:\n\nEnter "daily", "weekly", or "never"',
    currentFrequency
  );

  if (!frequency) return;

  const validFrequencies = ['daily', 'weekly', 'never'];
  if (!validFrequencies.includes(frequency.toLowerCase())) {
    alert('Invalid frequency. Please enter "daily", "weekly", or "never"');
    return;
  }

  try {
    const res = await fetch(`/api/saved-searches/${searchId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ alert_frequency: frequency.toLowerCase() })
    });

    const data = await res.json();
    if (data.success) {
      loadSavedSearches();
    } else {
      alert('Failed to update frequency');
    }
  } catch (error) {
    console.error('Failed to update frequency:', error);
    alert('Failed to update frequency. Please try again.');
  }
}

async function deleteSavedSearch(searchId) {
  if (!confirm('Are you sure you want to delete this saved search?')) {
    return;
  }

  try {
    const res = await fetch(`/api/saved-searches/${searchId}`, {
      method: 'DELETE'
    });

    const data = await res.json();
    if (data.success) {
      loadSavedSearches();
    } else {
      alert('Failed to delete search');
    }
  } catch (error) {
    console.error('Failed to delete search:', error);
    alert('Failed to delete search. Please try again.');
  }
}

async function saveCurrentSearch() {
  const type = document.getElementById('filter-type')?.value || '';
  const city = document.getElementById('filter-city')?.value || '';
  const state = document.getElementById('filter-state')?.value || '';
  const maxPrice = document.getElementById('filter-max-price')?.value || '';

  // Build search name
  const parts = [];
  if (type) parts.push(type === 'for_sale' ? 'For Sale' : 'For Lease');
  if (city) parts.push(city);
  if (state) parts.push(state);

  const defaultName = parts.length > 0 ? parts.join(' in ') : 'All Properties';
  const name = prompt('Name this saved search:', defaultName);

  if (!name) return;

  const criteria = {};
  if (type) criteria.type = type;
  if (city) criteria.city = city;
  if (state) criteria.state = state;
  if (maxPrice) criteria.max_price = maxPrice;

  try {
    const res = await fetch('/api/saved-searches', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name,
        search_criteria: criteria,
        alert_frequency: 'daily',
        alerts_enabled: true
      })
    });

    const data = await res.json();
    if (data.success) {
      alert('Search saved! You\'ll receive daily email alerts for new matching listings.');
      trackEvent('saved_search_created', { name, criteria });
    } else {
      alert('Failed to save search: ' + (data.error || 'Unknown error'));
    }
  } catch (error) {
    console.error('Failed to save search:', error);
    alert('Failed to save search. Please try again.');
  }
}

// Initialize
init();
initChatWidget();
