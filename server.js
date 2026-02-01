const express = require('express');
const cookieParser = require('cookie-parser');
const path = require('path');
const { pool } = require('./lib/db');
const cron = require('node-cron');

const app = express();
app.use(express.json());
app.use(cookieParser());
app.use(express.static('public'));

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', service: 'Propertip' });
});

// Auth routes
const authRoutes = require('./routes/auth');
app.use('/api/auth', authRoutes);

// Property routes
const propertyRoutes = require('./routes/properties');
app.use('/api/properties', propertyRoutes);

// Alert routes
const alertRoutes = require('./routes/alerts');
app.use('/api/alerts', alertRoutes);

// Research routes
const researchRoutes = require('./routes/research');
app.use('/api/research', researchRoutes);

// Dashboard routes
const dashboardRoutes = require('./routes/dashboard');
app.use('/api/dashboard', dashboardRoutes);

// Analytics routes
const analyticsRoutes = require('./routes/analytics');
app.use('/api/analytics', analyticsRoutes);

// Chat routes
const chatRoutes = require('./routes/chat');
app.use('/api/chat', chatRoutes);

// Listing routes
const listingRoutes = require('./routes/listings');
app.use('/api/listings', listingRoutes);

// Payment routes
const paymentRoutes = require('./routes/payments');
app.use('/api/payments', paymentRoutes);

// Saved search routes
const savedSearchRoutes = require('./routes/saved-searches');
app.use('/api/saved-searches', savedSearchRoutes);

// Broker routes
const brokerRoutes = require('./routes/brokers');
app.use('/api/brokers', brokerRoutes);

// Message routes
const messageRoutes = require('./routes/messages');
app.use('/api/messages', messageRoutes);

// Scraper routes
const scraperRoutes = require('./routes/scraper');
app.use('/api/scraper', scraperRoutes);

// Referral routes
const referralRoutes = require('./routes/referrals');
app.use('/api/referrals', referralRoutes);

// Schedule daily property research at 6 AM
cron.schedule('0 6 * * *', async () => {
  console.log('[Propertip] Running scheduled property research...');
  const { runScheduledResearch } = require('./services/scheduler');
  await runScheduledResearch();
});

// Schedule daily saved search alerts at 8 AM
cron.schedule('0 8 * * *', async () => {
  console.log('[PropPulse] Running daily saved search alerts...');
  const { sendSavedSearchAlerts } = require('./services/alert-emails');
  await sendSavedSearchAlerts('daily');
});

// Schedule weekly saved search alerts on Monday at 9 AM
cron.schedule('0 9 * * 1', async () => {
  console.log('[PropPulse] Running weekly saved search alerts...');
  const { sendSavedSearchAlerts } = require('./services/alert-emails');
  await sendSavedSearchAlerts('weekly');
});

// Serve frontend
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Propertip running on port ${PORT}`);
});
