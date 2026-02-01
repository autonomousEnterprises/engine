const express = require('express');
const { requireAuth } = require('../lib/auth');
const { scrapeLoopNetBrokers } = require('../scrape-loopnet');
const fs = require('fs');
const path = require('path');
const puppeteer = require('puppeteer-core');
const chromium = require('@sparticuz/chromium');

const router = express.Router();

// Test browser launch (for debugging)
router.get('/test-browser', async (req, res) => {
  console.log('[Scraper] Testing browser launch...');
  try {
    const execPath = await chromium.executablePath();
    console.log('[Scraper] Chromium path:', execPath);

    const browser = await puppeteer.launch({
      args: chromium.args,
      defaultViewport: chromium.defaultViewport,
      executablePath: execPath,
      headless: chromium.headless
    });

    console.log('[Scraper] Browser launched successfully!');

    const page = await browser.newPage();
    await page.goto('https://example.com', { waitUntil: 'networkidle2', timeout: 30000 });
    const title = await page.title();

    await browser.close();
    console.log('[Scraper] Browser test passed!');

    res.json({
      success: true,
      message: 'Browser launch test passed!',
      chromiumPath: execPath,
      testPageTitle: title
    });
  } catch (error) {
    console.error('[Scraper] Browser test failed:', error);
    res.status(500).json({
      success: false,
      error: error.message,
      stack: error.stack
    });
  }
});

// Trigger LoopNet scraper
router.post('/loopnet/run', requireAuth, async (req, res) => {
  console.log('[Scraper] Starting LoopNet Kansas broker scrape...');

  try {
    // Run scraper in background
    scrapeLoopNetBrokers()
      .then(brokers => {
        console.log(`[Scraper] Complete! Found ${brokers.length} brokers`);
      })
      .catch(error => {
        console.error('[Scraper] Error:', error);
      });

    // Respond immediately
    res.json({
      success: true,
      message: 'Scraper started! This will take 5-10 minutes. Check back at /api/scraper/loopnet/results',
      status: 'running'
    });
  } catch (error) {
    console.error('[Scraper] Failed to start:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to start scraper',
      details: error.message
    });
  }
});

// Get scraper results
router.get('/loopnet/results', requireAuth, async (req, res) => {
  const format = req.query.format || 'json'; // json or csv

  try {
    if (format === 'csv') {
      const csvPath = path.join(__dirname, '..', 'brokers.csv');
      if (!fs.existsSync(csvPath)) {
        return res.status(404).json({
          success: false,
          error: 'No results found yet. Run the scraper first at POST /api/scraper/loopnet/run'
        });
      }

      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', 'attachment; filename="loopnet-brokers-kansas.csv"');
      fs.createReadStream(csvPath).pipe(res);
    } else {
      const jsonPath = path.join(__dirname, '..', 'brokers.json');
      if (!fs.existsSync(jsonPath)) {
        return res.status(404).json({
          success: false,
          error: 'No results found yet. Run the scraper first at POST /api/scraper/loopnet/run'
        });
      }

      const brokers = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
      res.json({
        success: true,
        count: brokers.length,
        brokers
      });
    }
  } catch (error) {
    console.error('[Scraper] Error fetching results:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch results',
      details: error.message
    });
  }
});

// Check scraper status
router.get('/loopnet/status', requireAuth, async (req, res) => {
  const jsonPath = path.join(__dirname, '..', 'brokers.json');
  const csvPath = path.join(__dirname, '..', 'brokers.csv');

  const hasResults = fs.existsSync(jsonPath) && fs.existsSync(csvPath);

  if (hasResults) {
    const brokers = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
    const stats = fs.statSync(jsonPath);

    res.json({
      success: true,
      status: 'completed',
      broker_count: brokers.length,
      last_run: stats.mtime,
      download_json: '/api/scraper/loopnet/results?format=json',
      download_csv: '/api/scraper/loopnet/results?format=csv'
    });
  } else {
    res.json({
      success: true,
      status: 'not_run',
      message: 'No scraper results found. Run the scraper at POST /api/scraper/loopnet/run'
    });
  }
});

module.exports = router;
