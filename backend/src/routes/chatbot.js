const express = require('express');
const { PrismaClient } = require('@prisma/client');

const router = express.Router();
const prisma = new PrismaClient();

// Keyword-based chatbot message handler
router.post('/message', async (req, res) => {
  try {
    const { message, sessionKey } = req.body;
    if (!message) return res.status(400).json({ success: false, message: 'Message required' });

    const lowerMsg = message.toLowerCase().trim();

    // Get active FAQs sorted by order
    const faqs = await prisma.chatbotFAQ.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: 'asc' }
    });

    // Find best matching FAQ
    let matched = null;
    let bestScore = 0;

    for (const faq of faqs) {
      const keywords = faq.keywords.toLowerCase().split(',').map(k => k.trim());
      let score = 0;
      for (const kw of keywords) {
        if (kw && lowerMsg.includes(kw)) score++;
      }
      if (score > bestScore) {
        bestScore = score;
        matched = faq;
      }
    }

    let response;
    if (matched && bestScore > 0) {
      response = {
        answer: matched.answer,
        question: matched.question,
        quickReplies: matched.quickReplies ? matched.quickReplies.split(',').map(r => r.trim()) : [],
        matched: true
      };
    } else {
      // Fallback response
      response = {
        answer: "I'm sorry, I didn't quite understand that. Let me connect you with our support team, or you can try one of these common topics:",
        quickReplies: ['Book Appointment', 'Order Medicines', 'Video Consultation', 'Lab Tests', 'Payment Help', 'Talk to Support'],
        matched: false
      };
    }

    // Log session if sessionKey provided
    if (sessionKey) {
      const session = await prisma.chatbotSession.findUnique({ where: { sessionKey } });
      const msgs = session ? JSON.parse(session.messagesJson) : [];
      msgs.push({ role: 'user', content: message, timestamp: new Date().toISOString() });
      msgs.push({ role: 'bot', content: response.answer, timestamp: new Date().toISOString() });

      await prisma.chatbotSession.upsert({
        where: { sessionKey },
        update: { messagesJson: JSON.stringify(msgs) },
        create: { sessionKey, messagesJson: JSON.stringify(msgs) }
      });
    }

    res.json({ success: true, response });
  } catch (error) {
    console.error('Chatbot error:', error);
    res.status(500).json({ success: false, message: 'Chatbot error' });
  }
});

// Get all FAQs (public)
router.get('/faqs', async (req, res) => {
  try {
    const faqs = await prisma.chatbotFAQ.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: 'asc' }
    });
    res.json({ success: true, faqs });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to get FAQs' });
  }
});

module.exports = router;
