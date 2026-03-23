const express = require('express');
const { PrismaClient } = require('@prisma/client');
const { authenticate } = require('../middleware/auth');
const { v4: uuidv4 } = require('uuid');

const router = express.Router();
const prisma = new PrismaClient();

// Create video session
router.post('/session', authenticate, async (req, res) => {
  try {
    const { appointmentId } = req.body;
    if (!appointmentId) return res.status(400).json({ success: false, message: 'Appointment ID required' });

    const existing = await prisma.videoSession.findUnique({ where: { appointmentId } });
    if (existing) return res.json({ success: true, session: existing });

    const session = await prisma.videoSession.create({
      data: { appointmentId, roomId: `telecura-${uuidv4()}`, status: 'WAITING' },
      include: { appointment: { include: { doctor: { include: { user: { select: { name: true } } } } } } }
    });
    res.status(201).json({ success: true, session });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to create session' });
  }
});

// Get session by ID
router.get('/session/:id', authenticate, async (req, res) => {
  try {
    const session = await prisma.videoSession.findUnique({
      where: { id: req.params.id },
      include: { appointment: { include: { doctor: { include: { user: { select: { name: true, avatar: true } } } }, patient: { select: { name: true, avatar: true } } } } }
    });
    if (!session) return res.status(404).json({ success: false, message: 'Session not found' });
    res.json({ success: true, session });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to get session' });
  }
});

// Get session by appointment ID
router.get('/by-appointment/:appointmentId', authenticate, async (req, res) => {
  try {
    const session = await prisma.videoSession.findUnique({ where: { appointmentId: req.params.appointmentId } });
    if (!session) return res.status(404).json({ success: false, message: 'No video session for this appointment' });
    res.json({ success: true, session });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to get session' });
  }
});

module.exports = router;
