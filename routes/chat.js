const express = require('express');
const router = express.Router();
const { anthropic } = require('../lib/polsia-ai');

// Chat endpoint - multi-turn conversation with AI assistant
router.post('/', async (req, res) => {
  try {
    const { messages } = req.body;

    if (!messages || !Array.isArray(messages)) {
      return res.status(400).json({ error: 'Messages array required' });
    }

    // System prompt that teaches the AI about Propertip
    const systemPrompt = `You are the Propertip AI assistant, available 24/7 to help users with commercial real estate research.

About Propertip:
- AI-powered CRE intelligence platform that monitors commercial properties
- Tracks ownership changes, transactions, refinancing, tenant moves, and market movements
- Users can track properties and get real-time alerts when changes happen
- Deep property research: ownership history, transaction records, tenant data, market comparables
- Competitive intelligence: compare properties in the same building/neighborhood

Key Features:
1. Property Tracking - Monitor any commercial property for changes
2. Real-Time Alerts - Get notified of sales, refinancing, lease changes, ownership transfers
3. Deep Research - AI scours county records, SEC filings, news, public data
4. Market Intelligence - Cap rates, vacancy rates, comparable sales
5. Ownership Intelligence - Entity structures, ownership percentages, contact info

How to help users:
- Explain how to use Propertip features (tracking, alerts, research)
- Answer CRE questions (cap rates, property types, valuations, market trends)
- Help interpret property data and metrics
- Suggest strategies for using Propertip effectively

Tone: Professional, knowledgeable, helpful. You're like having a CRE analyst on speed dial.

If users ask about pricing, you're included in their subscription - no extra cost.`;

    // Call Polsia AI with conversation history
    const response = await anthropic.messages.create({
      max_tokens: 4096,
      messages: messages,
      system: systemPrompt,
    });

    res.json({
      message: response.content[0].text,
      id: response.id
    });

  } catch (error) {
    console.error('[Chat API] Error:', error);
    res.status(500).json({ error: 'Chat failed. Please try again.' });
  }
});

module.exports = router;
