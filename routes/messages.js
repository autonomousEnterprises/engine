const express = require('express');
const fetch = require('node-fetch');
const { pool } = require('../lib/db');
const { requireAuth } = require('../lib/auth');

const router = express.Router();

// Send a message to another broker
router.post('/', requireAuth, async (req, res) => {
  const fromUserId = req.user.id;
  const { to_user_id, listing_id, subject, message } = req.body;

  // Validate required fields
  if (!to_user_id || !message) {
    return res.status(400).json({
      error: 'Recipient and message are required'
    });
  }

  // Can't message yourself
  if (parseInt(to_user_id) === fromUserId) {
    return res.status(400).json({
      error: 'Cannot send message to yourself'
    });
  }

  try {
    // Get recipient info
    const recipientResult = await pool.query(
      `SELECT id, name, email FROM users WHERE id = $1`,
      [to_user_id]
    );

    if (recipientResult.rows.length === 0) {
      return res.status(404).json({ error: 'Recipient not found' });
    }

    const recipient = recipientResult.rows[0];

    // Get sender info
    const senderResult = await pool.query(
      `SELECT name, email, company FROM users WHERE id = $1`,
      [fromUserId]
    );
    const sender = senderResult.rows[0];

    // Insert message into database
    const insertResult = await pool.query(`
      INSERT INTO messages (
        from_user_id,
        to_user_id,
        listing_id,
        subject,
        message,
        read
      ) VALUES ($1, $2, $3, $4, $5, FALSE)
      RETURNING *
    `, [fromUserId, to_user_id, listing_id, subject, message]);

    const savedMessage = insertResult.rows[0];

    // Send email notification to recipient
    try {
      let listingContext = '';
      if (listing_id) {
        const listingResult = await pool.query(
          `SELECT address, city, state FROM listings WHERE id = $1`,
          [listing_id]
        );
        if (listingResult.rows.length > 0) {
          const listing = listingResult.rows[0];
          listingContext = `\n\nRegarding: ${listing.address}${listing.city ? `, ${listing.city}, ${listing.state}` : ''}`;
        }
      }

      const emailSubject = subject || 'New message from PropPulse broker';
      const emailBody = `You have a new message from ${sender.name}${sender.company ? ` (${sender.company})` : ''}${listingContext}\n\n${message}\n\n---\nView and reply: https://proppulse-an0x.polsia.app`;

      const emailHtml = `
        <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #3b82f6;">New Message from PropPulse Broker</h2>
          <div style="background: #f3f4f6; padding: 16px; border-radius: 8px; margin: 16px 0;">
            <p style="margin: 0; color: #6b7280; font-size: 14px;">From</p>
            <p style="margin: 4px 0 0 0; font-weight: 600;">${sender.name}${sender.company ? ` • ${sender.company}` : ''}</p>
            <p style="margin: 4px 0 0 0; color: #6b7280; font-size: 14px;">${sender.email}</p>
          </div>
          ${listingContext ? `
            <div style="background: #eff6ff; padding: 12px; border-radius: 8px; margin: 16px 0; border-left: 3px solid #3b82f6;">
              <p style="margin: 0; font-weight: 600; color: #1e40af;">Property Context</p>
              <p style="margin: 4px 0 0 0; color: #374151;">${listingContext.replace('\\n\\nRegarding: ', '')}</p>
            </div>
          ` : ''}
          ${subject ? `<h3 style="color: #374151; margin: 24px 0 8px 0;">${subject}</h3>` : ''}
          <div style="margin: 16px 0; padding: 16px; background: #f9fafb; border-left: 3px solid #3b82f6; border-radius: 4px;">
            <p style="margin: 0; white-space: pre-wrap; color: #374151;">${message}</p>
          </div>
          <div style="margin: 24px 0; padding: 16px; background: #eff6ff; border-radius: 8px; text-align: center;">
            <a href="https://proppulse-an0x.polsia.app" style="display: inline-block; padding: 12px 24px; background: #3b82f6; color: white; text-decoration: none; border-radius: 6px; font-weight: 600;">View & Reply on PropPulse</a>
          </div>
        </div>
      `;

      await fetch('https://polsia.com/api/proxy/email/send', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${process.env.POLSIA_API_KEY}`
        },
        body: JSON.stringify({
          to: recipient.email,
          subject: emailSubject,
          body: emailBody,
          html: emailHtml,
          transactional: true
        })
      });
    } catch (emailError) {
      console.error('Failed to send email notification:', emailError);
      // Don't fail the message send if email fails
    }

    res.json({
      success: true,
      message: savedMessage,
      message_text: 'Message sent successfully'
    });
  } catch (error) {
    console.error('Send message error:', error);
    res.status(500).json({
      error: 'Failed to send message',
      details: error.message
    });
  }
});

// Get inbox (received messages)
router.get('/inbox', requireAuth, async (req, res) => {
  const userId = req.user.id;

  try {
    const result = await pool.query(`
      SELECT
        m.*,
        u.name as sender_name,
        u.email as sender_email,
        u.company as sender_company,
        u.photo_url as sender_photo,
        l.address as listing_address,
        l.city as listing_city,
        l.state as listing_state
      FROM messages m
      JOIN users u ON m.from_user_id = u.id
      LEFT JOIN listings l ON m.listing_id = l.id
      WHERE m.to_user_id = $1
      ORDER BY m.created_at DESC
    `, [userId]);

    res.json({ messages: result.rows });
  } catch (error) {
    console.error('Get inbox error:', error);
    res.status(500).json({ error: 'Failed to fetch messages' });
  }
});

// Get sent messages
router.get('/sent', requireAuth, async (req, res) => {
  const userId = req.user.id;

  try {
    const result = await pool.query(`
      SELECT
        m.*,
        u.name as recipient_name,
        u.email as recipient_email,
        u.company as recipient_company,
        l.address as listing_address,
        l.city as listing_city,
        l.state as listing_state
      FROM messages m
      JOIN users u ON m.to_user_id = u.id
      LEFT JOIN listings l ON m.listing_id = l.id
      WHERE m.from_user_id = $1
      ORDER BY m.created_at DESC
    `, [userId]);

    res.json({ messages: result.rows });
  } catch (error) {
    console.error('Get sent messages error:', error);
    res.status(500).json({ error: 'Failed to fetch sent messages' });
  }
});

// Get conversation between two users
router.get('/conversation/:otherUserId', requireAuth, async (req, res) => {
  const userId = req.user.id;
  const otherUserId = req.params.otherUserId;

  try {
    const result = await pool.query(`
      SELECT
        m.*,
        sender.name as sender_name,
        sender.email as sender_email,
        sender.photo_url as sender_photo,
        recipient.name as recipient_name,
        l.address as listing_address
      FROM messages m
      JOIN users sender ON m.from_user_id = sender.id
      JOIN users recipient ON m.to_user_id = recipient.id
      LEFT JOIN listings l ON m.listing_id = l.id
      WHERE (m.from_user_id = $1 AND m.to_user_id = $2)
         OR (m.from_user_id = $2 AND m.to_user_id = $1)
      ORDER BY m.created_at ASC
    `, [userId, otherUserId]);

    // Mark messages as read
    await pool.query(`
      UPDATE messages
      SET read = TRUE
      WHERE to_user_id = $1 AND from_user_id = $2 AND read = FALSE
    `, [userId, otherUserId]);

    res.json({ messages: result.rows });
  } catch (error) {
    console.error('Get conversation error:', error);
    res.status(500).json({ error: 'Failed to fetch conversation' });
  }
});

// Mark message as read
router.patch('/:messageId/read', requireAuth, async (req, res) => {
  const userId = req.user.id;
  const messageId = req.params.messageId;

  try {
    // Verify ownership (can only mark your own received messages as read)
    const result = await pool.query(
      `UPDATE messages
       SET read = TRUE
       WHERE id = $1 AND to_user_id = $2
       RETURNING *`,
      [messageId, userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Message not found or unauthorized' });
    }

    res.json({
      success: true,
      message: result.rows[0]
    });
  } catch (error) {
    console.error('Mark message read error:', error);
    res.status(500).json({ error: 'Failed to mark message as read' });
  }
});

// Get unread count
router.get('/unread/count', requireAuth, async (req, res) => {
  const userId = req.user.id;

  try {
    const result = await pool.query(
      `SELECT COUNT(*) as count FROM messages WHERE to_user_id = $1 AND read = FALSE`,
      [userId]
    );

    res.json({ unread_count: parseInt(result.rows[0].count) });
  } catch (error) {
    console.error('Get unread count error:', error);
    res.status(500).json({ error: 'Failed to fetch unread count' });
  }
});

module.exports = router;
