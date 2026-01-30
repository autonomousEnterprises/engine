const fetch = require('node-fetch');

/**
 * Send welcome email to new founding member
 */
async function sendWelcomeEmail(user) {
  console.log(`[Welcome Email] Sending to ${user.email} (${user.name})`);

  const emailHtml = `
    <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; background: #f9fafb; padding: 24px;">
      <div style="background: white; border-radius: 12px; padding: 32px; box-shadow: 0 1px 3px rgba(0,0,0,0.1);">
        <h1 style="margin: 0 0 16px 0; color: #111827; font-size: 28px;">🎉 Welcome to PropPulse, ${user.name}!</h1>
        <p style="margin: 0 0 20px 0; color: #374151; font-size: 16px; line-height: 1.6;">
          Congratulations on becoming a <strong>Founding Member</strong>! You're part of an exclusive group of CRE brokers shaping the future of commercial real estate.
        </p>

        <div style="background: #eff6ff; padding: 20px; border-radius: 8px; margin-bottom: 24px; border-left: 4px solid #3b82f6;">
          <p style="margin: 0 0 8px 0; color: #1e40af; font-weight: 600;">🌟 Your VIP Founder Benefits:</p>
          <ul style="margin: 0; padding-left: 20px; color: #1e3a8a;">
            <li style="margin-bottom: 6px;">Unlimited listings & searches</li>
            <li style="margin-bottom: 6px;">Priority support from Jeremy</li>
            <li style="margin-bottom: 6px;">Early access to new features</li>
            <li>FREE AI tech service for life</li>
          </ul>
        </div>

        <h2 style="margin: 28px 0 12px 0; color: #111827; font-size: 20px;">🚀 Quick Start Guide</h2>
        <div style="margin-bottom: 20px;">
          <div style="border-left: 3px solid #3b82f6; padding-left: 16px; margin-bottom: 16px;">
            <h3 style="margin: 0 0 4px 0; color: #3b82f6; font-size: 16px;">Step 1: Add Your First Listing</h3>
            <p style="margin: 0; color: #6b7280; font-size: 14px;">Showcase your properties to thousands of brokers nationwide</p>
          </div>
          <div style="border-left: 3px solid #3b82f6; padding-left: 16px; margin-bottom: 16px;">
            <h3 style="margin: 0 0 4px 0; color: #3b82f6; font-size: 16px;">Step 2: Set Up Saved Searches</h3>
            <p style="margin: 0; color: #6b7280; font-size: 14px;">Get instant alerts when properties matching your criteria hit the market</p>
          </div>
          <div style="border-left: 3px solid #3b82f6; padding-left: 16px;">
            <h3 style="margin: 0 0 4px 0; color: #3b82f6; font-size: 16px;">Step 3: Explore the AI Assistant</h3>
            <p style="margin: 0; color: #6b7280; font-size: 14px;">Get market insights, property analysis, and research in seconds</p>
          </div>
        </div>

        <div style="margin: 32px 0; text-align: center;">
          <a href="https://proppulse-an0x.polsia.app" style="display: inline-block; padding: 14px 32px; background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%); color: white; text-decoration: none; border-radius: 8px; font-weight: 600; font-size: 16px;">
            Go to Dashboard →
          </a>
        </div>

        <div style="margin-top: 32px; padding-top: 24px; border-top: 1px solid #e5e7eb;">
          <p style="margin: 0 0 12px 0; color: #374151; font-size: 14px;">
            <strong>Need help getting started?</strong>
          </p>
          <p style="margin: 0; color: #6b7280; font-size: 14px; line-height: 1.6;">
            Jeremy is here to help! Reply to this email or reach out directly with any questions. As a founding member, you have direct access to our founder.
          </p>
        </div>

        <div style="margin-top: 24px; padding-top: 24px; border-top: 1px solid #e5e7eb;">
          <p style="margin: 0; color: #9ca3af; font-size: 12px; line-height: 1.5;">
            Welcome to the PropPulse founding team. Let's revolutionize commercial real estate together.
          </p>
        </div>
      </div>
    </div>
  `;

  const emailText = `
Welcome to PropPulse, ${user.name}!

🎉 Congratulations on becoming a Founding Member!

You're part of an exclusive group of CRE brokers shaping the future of commercial real estate.

🌟 YOUR VIP FOUNDER BENEFITS:
• Unlimited listings & searches
• Priority support from Jeremy
• Early access to new features
• FREE AI tech service for life

🚀 QUICK START GUIDE:

Step 1: Add Your First Listing
Showcase your properties to thousands of brokers nationwide

Step 2: Set Up Saved Searches
Get instant alerts when properties matching your criteria hit the market

Step 3: Explore the AI Assistant
Get market insights, property analysis, and research in seconds

→ Go to Dashboard: https://proppulse-an0x.polsia.app

NEED HELP GETTING STARTED?
Jeremy is here to help! Reply to this email or reach out directly with any questions. As a founding member, you have direct access to our founder.

Welcome to the PropPulse founding team. Let's revolutionize commercial real estate together.
  `.trim();

  // Send via email proxy
  const response = await fetch('https://polsia.com/api/proxy/email/send', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${process.env.POLSIA_API_KEY}`
    },
    body: JSON.stringify({
      to: user.email,
      subject: '🎉 Welcome to PropPulse - You\'re a Founding Member!',
      body: emailText,
      html: emailHtml,
      transactional: true
    })
  });

  const result = await response.json();
  if (!result.success) {
    throw new Error(result.error?.message || 'Email send failed');
  }

  console.log(`[Welcome Email] Successfully sent to ${user.email}`);
  return result;
}

module.exports = {
  sendWelcomeEmail
};
