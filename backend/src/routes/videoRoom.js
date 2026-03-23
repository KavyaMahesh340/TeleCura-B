const express = require('express');
const { v4: uuidv4 } = require('uuid');
const { PrismaClient } = require('@prisma/client');
const { authenticate } = require('../middleware/auth');

const router = express.Router();
const prisma = new PrismaClient();

// Create video room for an appointment
router.post('/create-room', authenticate, async (req, res) => {
  try {
    const { appointmentId } = req.body;
    if (!appointmentId) {
      return res.status(400).json({ success: false, message: 'appointmentId required' });
    }

    const appt = await prisma.appointment.findUnique({ where: { id: appointmentId } });
    if (!appt) return res.status(404).json({ success: false, message: 'Appointment not found' });

    // Only patient or doctor can create room
    if (appt.patientId !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorized for this appointment' });
    }

    // Check if session exists
    let session = await prisma.videoSession.findUnique({ where: { appointmentId } });
    if (!session) {
      session = await prisma.videoSession.create({
        data: { appointmentId, roomId: uuidv4(), status: 'WAITING' }
      });
    }

    res.json({ success: true, session });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to create video room' });
  }
});

// Get room by roomId
router.get('/room/:roomId', authenticate, async (req, res) => {
  try {
    const session = await prisma.videoSession.findUnique({
      where: { roomId: req.params.roomId },
      include: {
        appointment: {
          include: {
            patient: { select: { name: true, avatar: true } },
            doctor: { include: { user: { select: { name: true, avatar: true } } } }
          }
        }
      }
    });
    if (!session) return res.status(404).json({ success: false, message: 'Room not found' });
    res.json({ success: true, session });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to get room' });
  }
});

// Update session status
router.put('/room/:roomId/status', authenticate, async (req, res) => {
  try {
    const { status } = req.body;
    const session = await prisma.videoSession.update({
      where: { roomId: req.params.roomId },
      data: {
        status,
        startTime: status === 'ACTIVE' ? new Date() : undefined,
        endTime: status === 'ENDED' ? new Date() : undefined
      }
    });
    res.json({ success: true, session });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update session' });
  }
});

module.exports = router;
