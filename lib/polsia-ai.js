const Anthropic = require('@anthropic-ai/sdk');

const anthropic = new Anthropic({
  baseURL: process.env.POLSIA_API_URL || 'https://polsia.com/api/proxy/ai',
  apiKey: process.env.POLSIA_API_KEY,
});

// Simple chat - Polsia handles model selection
async function chat(message, options = {}) {
  const response = await anthropic.messages.create({
    max_tokens: options.maxTokens || 8192,
    messages: [{ role: 'user', content: message }],
    system: options.system,
  }, {
    headers: options.subscriptionId ? { 'X-Subscription-ID': options.subscriptionId } : {}
  });
  return response.content[0].text;
}

// Agent with tools - Polsia handles model and turn limits
async function runAgent(prompt, options = {}) {
  const headers = {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${process.env.POLSIA_API_KEY}`,
  };
  if (options.subscriptionId) {
    headers['X-Subscription-ID'] = options.subscriptionId;
  }

  const response = await fetch(
    `${process.env.POLSIA_API_URL || 'https://polsia.com/api/proxy/ai'}/agent/run`,
    {
      method: 'POST',
      headers,
      body: JSON.stringify({
        prompt,
        mcpServers: options.mcpServers || [],
      }),
    }
  );
  return response.json();
}

module.exports = { anthropic, chat, runAgent };
