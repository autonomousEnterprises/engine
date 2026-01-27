// Propertip Frontend App
let currentUser = null;
let currentPage = 'landing';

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
            <span class="font-display font-bold text-xl text-brand-500">Propertip</span>
          </div>
          <div class="flex gap-4">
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
            AI-Powered CRE Intelligence
          </div>
          <h1 class="font-display text-5xl md:text-6xl font-bold mb-6 leading-tight">
            Track Commercial Properties<br/>
            <span class="text-brand-500">Before Everyone Else</span>
          </h1>
          <p class="text-xl text-gray-400 mb-10 leading-relaxed">
            Propertip uses AI to monitor commercial real estate deals, ownership changes, 
            and market movements. Get alerts when tracked properties change hands, secure new financing, or sign major tenants.
          </p>
          <div class="flex gap-4 justify-center">
            <button onclick="navigate('signup')" class="btn-primary px-8 py-3 rounded-lg font-semibold text-lg">Start Tracking Free</button>
            <button onclick="showDemoModal()" class="px-8 py-3 rounded-lg font-medium glass hover:bg-white/5 transition">See Demo</button>
          </div>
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

// Signup page
function renderSignup() {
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
  app.innerHTML = `
    ${renderNav()}
    <div class="max-w-7xl mx-auto px-6 py-8">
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

      <div class="grid lg:grid-cols-2 gap-6">
        <!-- Recent Alerts -->
        <div class="glass rounded-2xl p-6">
          <div class="flex justify-between items-center mb-4">
            <h2 class="font-display font-semibold text-lg">Recent Alerts</h2>
            <button onclick="navigate('alerts')" class="text-brand-500 text-sm hover:underline">View all</button>
          </div>
          ${data.recent_alerts.length === 0 
            ? '<p class="text-gray-500">No alerts yet. Track a property to get started.</p>'
            : data.recent_alerts.map(alert => `
              <div class="border-b border-white/5 py-3 last:border-0">
                <div class="flex items-start gap-3">
                  <div class="w-8 h-8 rounded-lg ${getAlertColor(alert.alert_type)} flex items-center justify-center flex-shrink-0 mt-0.5">
                    ${getAlertIcon(alert.alert_type)}
                  </div>
                  <div class="flex-1 min-w-0">
                    <div class="font-medium">${alert.title}</div>
                    <div class="text-sm text-gray-400 truncate">${alert.address}, ${alert.city}</div>
                    <div class="text-xs text-gray-500 mt-1">${formatDate(alert.created_at)}</div>
                  </div>
                </div>
              </div>
            `).join('')
          }
        </div>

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
  } catch (error) {
    document.getElementById('dashboard-content').innerHTML = `
      <div class="glass rounded-xl p-8 text-center">
        <p class="text-red-400">Failed to load dashboard. Please try again.</p>
      </div>
    `;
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
            <span class="font-display font-bold text-xl text-brand-500">Propertip</span>
          </div>
          <div class="flex gap-6">
            <button onclick="navigate('dashboard')" class="text-sm ${currentPage === 'dashboard' ? 'text-white' : 'text-gray-400 hover:text-white'} transition">Dashboard</button>
            <button onclick="navigate('alerts')" class="text-sm ${currentPage === 'alerts' ? 'text-white' : 'text-gray-400 hover:text-white'} transition">Alerts</button>
            <button onclick="navigate('search')" class="text-sm ${currentPage === 'search' ? 'text-white' : 'text-gray-400 hover:text-white'} transition">Search</button>
          </div>
        </div>
        <div class="flex items-center gap-4">
          <span class="text-sm text-gray-400">${currentUser.email}</span>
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
            <select id="track-type" class="w-full px-4 py-3 rounded-lg input-dark text-white">
              <option value="">Select type...</option>
              <option value="Office">Office</option>
              <option value="Retail">Retail</option>
              <option value="Industrial">Industrial</option>
              <option value="Multifamily">Multifamily</option>
              <option value="Mixed Use">Mixed Use</option>
              <option value="Hotel">Hotel</option>
              <option value="Land">Land</option>
              <option value="Other">Other</option>
            </select>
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

// Demo modal for landing page
function showDemoModal() {
  trackEvent('demo_viewed');

  // Create modal container if it doesn't exist (for landing page)
  let modalContainer = document.getElementById('modal');
  if (!modalContainer) {
    modalContainer = document.createElement('div');
    modalContainer.id = 'modal';
    document.body.appendChild(modalContainer);
  }

  modalContainer.innerHTML = `
    <div class="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-6" onclick="closeModal(event)">
      <div class="glass rounded-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto" onclick="event.stopPropagation()">
        <div class="p-6">
          <div class="flex justify-between items-center mb-6">
            <h2 class="font-display text-2xl font-bold">How Propertip Works</h2>
            <button onclick="closeModal()" class="text-gray-400 hover:text-white">
              <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/>
              </svg>
            </button>
          </div>

          <!-- Demo steps -->
          <div class="space-y-6">
            <div class="flex gap-4 items-start">
              <div class="w-10 h-10 rounded-xl bg-brand-500/20 flex items-center justify-center flex-shrink-0">
                <span class="font-display font-bold text-brand-500">1</span>
              </div>
              <div>
                <h3 class="font-semibold text-lg mb-1">Track Any Commercial Property</h3>
                <p class="text-gray-400">Enter an address and we'll start monitoring it. Track office buildings, retail centers, industrial, multifamily - any CRE asset.</p>
                <div class="mt-3 glass rounded-xl p-4 border-l-2 border-brand-500/50">
                  <div class="text-sm text-gray-300">Example: "350 Park Avenue, New York, NY"</div>
                </div>
              </div>
            </div>

            <div class="flex gap-4 items-start">
              <div class="w-10 h-10 rounded-xl bg-brand-500/20 flex items-center justify-center flex-shrink-0">
                <span class="font-display font-bold text-brand-500">2</span>
              </div>
              <div>
                <h3 class="font-semibold text-lg mb-1">AI Researches Automatically</h3>
                <p class="text-gray-400">Our AI scours county records, SEC filings, news articles, and public data sources to build a comprehensive profile.</p>
                <div class="mt-3 grid grid-cols-2 gap-2 text-sm">
                  <div class="glass rounded-lg p-2 text-center">Ownership history</div>
                  <div class="glass rounded-lg p-2 text-center">Transaction data</div>
                  <div class="glass rounded-lg p-2 text-center">Tenant info</div>
                  <div class="glass rounded-lg p-2 text-center">Market comps</div>
                </div>
              </div>
            </div>

            <div class="flex gap-4 items-start">
              <div class="w-10 h-10 rounded-xl bg-brand-500/20 flex items-center justify-center flex-shrink-0">
                <span class="font-display font-bold text-brand-500">3</span>
              </div>
              <div>
                <h3 class="font-semibold text-lg mb-1">Get Alerts on Changes</h3>
                <p class="text-gray-400">When something changes - a sale, refinancing, new tenant, ownership transfer - you'll know immediately.</p>
                <div class="mt-3 glass rounded-xl p-3 border-l-2 border-green-500/50">
                  <div class="flex items-center gap-2">
                    <div class="w-6 h-6 rounded bg-green-500/20 flex items-center justify-center">
                      <svg class="w-3 h-3 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8V7m0 1v8m0 0v1"/></svg>
                    </div>
                    <span class="text-sm">New transaction recorded: $42M sale</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div class="mt-8 pt-6 border-t border-white/10">
            <div class="flex gap-4 justify-center">
              <button onclick="closeModal(); navigate('signup');" class="btn-primary px-8 py-3 rounded-lg font-semibold">Start Tracking Free</button>
              <button onclick="closeModal()" class="px-6 py-3 rounded-lg glass hover:bg-white/5 transition">Close</button>
            </div>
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
  const errorEl = document.getElementById('signup-error');

  try {
    const res = await fetch('/api/auth/signup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, company, email, password })
    });
    const data = await res.json();

    if (!res.ok) {
      errorEl.textContent = data.error;
      errorEl.classList.remove('hidden');
      trackEvent('signup_failed', { error: data.error });
      return;
    }

    currentUser = data.user;
    trackEvent('signup_success', { user_id: data.user.id });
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

// Property actions
async function handleTrackProperty(e) {
  e.preventDefault();
  const errorEl = document.getElementById('track-error');

  const body = {
    address: document.getElementById('track-address').value,
    city: document.getElementById('track-city').value,
    state: document.getElementById('track-state').value,
    zip: document.getElementById('track-zip').value,
    property_type: document.getElementById('track-type').value,
    notes: document.getElementById('track-notes').value
  };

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

// Initialize
init();
