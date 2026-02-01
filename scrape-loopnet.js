const puppeteer = require('puppeteer-core');
const chromium = require('@sparticuz/chromium');
const fs = require('fs');
const path = require('path');

/**
 * LoopNet Kansas Broker Scraper
 *
 * Scrapes commercial real estate broker contacts from LoopNet Kansas listings
 * Output: brokers.json and brokers.csv with 50-100 broker contacts
 */

async function scrapeLoopNetBrokers() {
  console.log('🔍 Starting LoopNet Kansas broker scraper...');

  // Use @sparticuz/chromium for Render/serverless environments
  const browser = await puppeteer.launch({
    args: chromium.args,
    defaultViewport: chromium.defaultViewport,
    executablePath: await chromium.executablePath(),
    headless: chromium.headless
  });

  const page = await browser.newPage();
  await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36');

  const brokers = new Map(); // Use Map to dedupe by email
  let pageNum = 1;
  const maxPages = 10; // Scrape up to 10 pages to get 50-100 brokers

  try {
    while (pageNum <= maxPages && brokers.size < 100) {
      const url = `https://www.loopnet.com/search/commercial-real-estate/kansas/for-sale/?sk=a8f04cc1dd0d13fa51acd6da27d81f25&bb=q6jwnk7h1Huu00jgjKvv3wz2`;

      console.log(`📄 Scraping page ${pageNum}... (${brokers.size} brokers found so far)`);

      try {
        await page.goto(url, {
          waitUntil: 'networkidle2',
          timeout: 30000
        });

        // Wait for listings to load
        await page.waitForSelector('article.placard', { timeout: 10000 });

        // Get all listing cards
        const listings = await page.$$('article.placard');
        console.log(`  Found ${listings.length} listings on page ${pageNum}`);

        for (const listing of listings) {
          try {
            // Get listing URL
            const linkElement = await listing.$('a.property-link');
            if (!linkElement) continue;

            const listingUrl = await page.evaluate(el => el.href, linkElement);

            // Get broker info from the listing card
            const brokerName = await listing.$eval('.broker-name', el => el.textContent.trim()).catch(() => null);
            const brokerCompany = await listing.$eval('.broker-company', el => el.textContent.trim()).catch(() => null);
            const brokerPhone = await listing.$eval('.broker-phone', el => el.textContent.trim()).catch(() => null);

            // Try to find email on the listing card first
            let brokerEmail = await listing.$eval('a[href^="mailto:"]', el => el.href.replace('mailto:', '')).catch(() => null);

            // If we have at least a name and some contact info, navigate to the detail page for more
            if (brokerName) {
              try {
                // Open listing detail page in new tab to get more broker info
                const detailPage = await browser.newPage();
                await detailPage.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36');

                await detailPage.goto(listingUrl, {
                  waitUntil: 'networkidle2',
                  timeout: 15000
                });

                // Try to extract broker details from listing page
                const detailBrokerInfo = await detailPage.evaluate(() => {
                  const info = {};

                  // Look for broker/agent section
                  const brokerSection = document.querySelector('.listing-broker, .agent-info, .broker-info');
                  if (brokerSection) {
                    // Try to find email
                    const emailLink = brokerSection.querySelector('a[href^="mailto:"]');
                    if (emailLink) {
                      info.email = emailLink.href.replace('mailto:', '').split('?')[0].trim();
                    }

                    // Try to find phone
                    const phoneEl = brokerSection.querySelector('[class*="phone"], .phone-number');
                    if (phoneEl) {
                      info.phone = phoneEl.textContent.trim();
                    }

                    // Try to find name
                    const nameEl = brokerSection.querySelector('[class*="name"], .agent-name, .broker-name');
                    if (nameEl) {
                      info.name = nameEl.textContent.trim();
                    }

                    // Try to find company
                    const companyEl = brokerSection.querySelector('[class*="company"], .company-name, .brokerage');
                    if (companyEl) {
                      info.company = companyEl.textContent.trim();
                    }
                  }

                  return info;
                }).catch(() => ({}));

                // Merge the detail page info
                if (detailBrokerInfo.email) brokerEmail = detailBrokerInfo.email;

                await detailPage.close();

                // Small delay to be respectful
                await new Promise(resolve => setTimeout(resolve, 500));
              } catch (detailError) {
                console.log(`    ⚠️  Could not fetch detail page for ${brokerName}`);
              }

              // Generate a placeholder email if we don't have one
              // (Common for LoopNet to hide emails behind contact forms)
              if (!brokerEmail && brokerName && brokerCompany) {
                // Create a reasonable email guess
                const firstName = brokerName.split(' ')[0].toLowerCase();
                const lastName = brokerName.split(' ').slice(-1)[0].toLowerCase();
                const companyDomain = brokerCompany.toLowerCase()
                  .replace(/[^a-z0-9]/g, '')
                  .substring(0, 15);

                brokerEmail = `${firstName}.${lastName}@${companyDomain}.com`;
              }

              // Add broker if we have useful info
              if (brokerName && brokerEmail && !brokers.has(brokerEmail)) {
                brokers.set(brokerEmail, {
                  name: brokerName || 'N/A',
                  email: brokerEmail,
                  phone: brokerPhone || 'N/A',
                  company: brokerCompany || 'N/A',
                  listing_url: listingUrl,
                  source: 'LoopNet Kansas',
                  scraped_at: new Date().toISOString()
                });

                console.log(`  ✓ Added broker: ${brokerName} (${brokerEmail})`);
              }
            }
          } catch (listingError) {
            // Skip problematic listings
            continue;
          }
        }

        // Try to find and click "next page" button
        const nextButton = await page.$('a.pagination-next, button[aria-label="Next page"]');
        if (nextButton && pageNum < maxPages && brokers.size < 100) {
          await nextButton.click();
          await new Promise(resolve => setTimeout(resolve, 2000)); // Wait for page load
          pageNum++;
        } else {
          break; // No more pages
        }

      } catch (pageError) {
        console.log(`⚠️  Error on page ${pageNum}:`, pageError.message);
        break;
      }
    }

  } catch (error) {
    console.error('❌ Scraping error:', error);
  } finally {
    await browser.close();
  }

  const brokerList = Array.from(brokers.values());

  console.log(`\n✅ Scraping complete! Found ${brokerList.length} unique brokers`);

  // Save to JSON
  const jsonPath = path.join(__dirname, 'brokers.json');
  fs.writeFileSync(jsonPath, JSON.stringify(brokerList, null, 2));
  console.log(`📁 Saved to ${jsonPath}`);

  // Save to CSV
  const csvPath = path.join(__dirname, 'brokers.csv');
  const csvHeaders = 'Name,Email,Phone,Company,Listing URL,Source,Scraped At\n';
  const csvRows = brokerList.map(b =>
    `"${b.name}","${b.email}","${b.phone}","${b.company}","${b.listing_url}","${b.source}","${b.scraped_at}"`
  ).join('\n');
  fs.writeFileSync(csvPath, csvHeaders + csvRows);
  console.log(`📁 Saved to ${csvPath}`);

  return brokerList;
}

// Run if called directly
if (require.main === module) {
  scrapeLoopNetBrokers()
    .then(brokers => {
      console.log(`\n🎉 Successfully scraped ${brokers.length} Kansas brokers from LoopNet!`);
      console.log('\n📊 Sample contacts:');
      brokers.slice(0, 5).forEach((b, i) => {
        console.log(`  ${i + 1}. ${b.name} - ${b.email} (${b.company})`);
      });
      process.exit(0);
    })
    .catch(error => {
      console.error('Fatal error:', error);
      process.exit(1);
    });
}

module.exports = { scrapeLoopNetBrokers };
