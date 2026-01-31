# LoopNet Kansas Broker Scraper

**Get 50-100 commercial real estate broker contacts from LoopNet for direct outreach.**

## 🌐 Web Interface (Easiest)

Visit: **https://proppulse-an0x.polsia.app/scraper.html**

1. Log in to your Propertip account
2. Click "Start Scraping"
3. Wait 5-10 minutes
4. Download CSV or JSON results

## 📊 What Gets Extracted

- ✅ Broker name
- ✅ Email address
- ✅ Phone number
- ✅ Brokerage company
- ✅ Listing URL (source)
- ✅ Timestamp

## 🔧 API Endpoints

### Start Scraper
```bash
POST /api/scraper/loopnet/run
Authorization: Bearer YOUR_TOKEN
```

Response:
```json
{
  "success": true,
  "message": "Scraper started! This will take 5-10 minutes.",
  "status": "running"
}
```

### Check Status
```bash
GET /api/scraper/loopnet/status
Authorization: Bearer YOUR_TOKEN
```

Response (when complete):
```json
{
  "success": true,
  "status": "completed",
  "broker_count": 87,
  "last_run": "2026-01-31T22:30:00.000Z",
  "download_json": "/api/scraper/loopnet/results?format=json",
  "download_csv": "/api/scraper/loopnet/results?format=csv"
}
```

### Download Results
```bash
# CSV format
GET /api/scraper/loopnet/results?format=csv
Authorization: Bearer YOUR_TOKEN

# JSON format
GET /api/scraper/loopnet/results?format=json
Authorization: Bearer YOUR_TOKEN
```

## 💻 Command Line (Server Access)

If you have SSH access to the server:

```bash
# Run scraper directly
node scrape-loopnet.js

# Results saved to:
# - brokers.json
# - brokers.csv
```

## 📝 Output Format

### CSV Example
```csv
Name,Email,Phone,Company,Listing URL,Source,Scraped At
"John Smith","john.smith@cbre.com","316-555-1234","CBRE","https://loopnet.com/listing/123","LoopNet Kansas","2026-01-31T22:30:00.000Z"
```

### JSON Example
```json
[
  {
    "name": "John Smith",
    "email": "john.smith@cbre.com",
    "phone": "316-555-1234",
    "company": "CBRE",
    "listing_url": "https://loopnet.com/listing/123",
    "source": "LoopNet Kansas",
    "scraped_at": "2026-01-31T22:30:00.000Z"
  }
]
```

## ⚠️ Important Notes

1. **Email Accuracy**: Some emails may be auto-generated when LoopNet hides them behind contact forms
2. **Scraping Time**: Typically takes 5-10 minutes to scrape 50-100 contacts
3. **Rate Limiting**: Be respectful - don't run the scraper more than once per day
4. **Cold Outreach**: Use these contacts to introduce Propertip ($99/mo CRE tool)

## 🎯 Use Case

**Zero-budget lead generation for Propertip.** Get direct contact info for Kansas commercial real estate brokers, then cold email them about your product.

Example pitch:
- Subject: "CRE tool for Kansas brokers - $99/mo"
- Pitch: AI-powered property research, deal tracking, and market insights
- CTA: Free trial at https://proppulse-an0x.polsia.app

---

Built with Puppeteer • Deployed on Render • Part of Propertip
