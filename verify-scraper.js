/**
 * Verify the LoopNet scraper can launch browser
 */
const puppeteer = require('puppeteer-core');
const chromium = require('@sparticuz/chromium');

async function verifyScraper() {
  console.log('🔍 Testing browser launch with @sparticuz/chromium...');

  try {
    const execPath = await chromium.executablePath();
    console.log('✓ Got executable path:', execPath);

    const browser = await puppeteer.launch({
      args: chromium.args,
      defaultViewport: chromium.defaultViewport,
      executablePath: execPath,
      headless: chromium.headless
    });

    console.log('✓ Browser launched successfully!');

    const page = await browser.newPage();
    console.log('✓ New page created');

    await page.goto('https://example.com', { waitUntil: 'networkidle2', timeout: 30000 });
    console.log('✓ Navigated to example.com');

    const title = await page.title();
    console.log('✓ Page title:', title);

    await browser.close();
    console.log('✓ Browser closed');

    console.log('\n✅ SCRAPER VERIFICATION PASSED! Browser works correctly.');
    process.exit(0);
  } catch (error) {
    console.error('❌ SCRAPER VERIFICATION FAILED:', error.message);
    console.error(error.stack);
    process.exit(1);
  }
}

verifyScraper();
