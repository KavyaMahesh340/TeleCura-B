const express = require('express');
const { PrismaClient } = require('@prisma/client');
const { authenticate } = require('../middleware/auth');

const router = express.Router();
const prisma = new PrismaClient();

// Book appointment
router.post('/', authenticate, async (req, res) => {
  try {
    const { doctorId, hospitalId, date, time, type, reason } = req.body;
    if (!doctorId || !hospitalId || !date || !time) {
      return res.status(400).json({ success: false, message: 'Missing required fields' });
    }

    // Check slot availability
    const conflict = await prisma.appointment.findFirst({
      where: { doctorId, date, time, status: { not: 'CANCELLED' } }
    });
    if (conflict) {
      return res.status(400).json({ success: false, message: 'This slot is already booked' });
    }

    // Generate Google Meet link for VIDEO appointments
    const meetLink = (type === 'VIDEO')
      ? `https://meet.google.com/${generateMeetCode()}`
      : null;

    const appointment = await prisma.appointment.create({
      data: {
        patientId: req.user.id,
        doctorId,
        hospitalId,
        date,
        time,
        type: type || 'IN_PERSON',
        reason,
        status: 'CONFIRMED',
        notes: meetLink ? `MEET_LINK:${meetLink}` : null
      },
      include: {
        doctor: { include: { user: { select: { name: true } } } },
        hospital: { select: { name: true, phone: true } }
      }
    });

    // Create notification
    await prisma.notification.create({
      data: {
        userId: req.user.id,
        title: 'Appointment Confirmed',
        message: `Your appointment with Dr. ${appointment.doctor.user.name} on ${date} at ${time} is confirmed.${meetLink ? ` Join via Google Meet: ${meetLink}` : ''}`,
        type: 'APPOINTMENT'
      }
    });

    // If video type, also create video session
    if (type === 'VIDEO') {
      const { v4: uuidv4 } = require('uuid');
      await prisma.videoSession.create({
        data: { appointmentId: appointment.id, roomId: `telecura-${uuidv4()}` }
      });
    }

    res.status(201).json({
      success: true,
      message: 'Appointment booked successfully',
      appointment: { ...appointment, meetLink }
    });
  } catch (error) {
    console.error('Appointment error:', error);
    res.status(500).json({ success: false, message: 'Failed to book appointment' });
  }
});

// Helper: generate a random Google Meet-style code (abc-defg-hij)
function generateMeetCode() {
  const chars = 'abcdefghijklmnopqrstuvwxyz';
  const rand = (n) => Array.from({ length: n }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
  return `${rand(3)}-${rand(4)}-${rand(3)}`;
}

// Get all appointments for current user
router.get('/', authenticate, async (req, res) => {
  try {
    const { status } = req.query;
    const where = { patientId: req.user.id };
    if (status) where.status = status;

    const appointments = await prisma.appointment.findMany({
      where,
      include: {
        doctor: { include: { user: { select: { name: true, avatar: true } } } },
        hospital: { select: { name: true, address: true, phone: true, city: true } },
        videoSession: true
      },
      orderBy: { createdAt: 'desc' }
    });

    // Parse meetLink from notes field
    const enriched = appointments.map(a => {
      let meetLink = null;
      if (a.notes && a.notes.startsWith('MEET_LINK:')) {
        meetLink = a.notes.replace('MEET_LINK:', '');
      }
      return { ...a, meetLink };
    });

    res.json({ success: true, appointments: enriched });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to get appointments' });
  }
});

// Calculate refund percentage based on time to appointment
function calculateRefund(apptDate, apptTime) {
  const apptDateTime = new Date(`${apptDate}T${apptTime}:00`);
  const now = new Date();
  const diffMs = apptDateTime - now;
  const diffMinutes = diffMs / (1000 * 60);

  if (diffMinutes > 60) return { percentage: 100, label: 'Full Refund' };
  if (diffMinutes >= 30) return { percentage: 80, label: '80% Refund' };
  if (diffMinutes > 0) return { percentage: 50, label: '50% Refund' };
  return { percentage: 0, label: 'No Refund (past appointment)' };
}

// Cancel appointment
router.put('/:id/cancel', authenticate, async (req, res) => {
  try {
    const appointment = await prisma.appointment.findFirst({
      where: { id: req.params.id, patientId: req.user.id }
    });
    if (!appointment) return res.status(404).json({ success: false, message: 'Appointment not found' });
    if (appointment.status === 'CANCELLED') return res.status(400).json({ success: false, message: 'Already cancelled' });

    const refund = calculateRefund(appointment.date, appointment.time);

    await prisma.appointment.update({ where: { id: req.params.id }, data: { status: 'CANCELLED' } });

    // Create refund notification
    await prisma.notification.create({
      data: {
        userId: req.user.id,
        title: 'Appointment Cancelled',
        message: `Your appointment has been cancelled. ${refund.label} has been initiated and will be processed within 3-5 business days.`,
        type: 'INFO'
      }
    });

    res.json({
      success: true,
      message: 'Appointment cancelled',
      refund: {
        percentage: refund.percentage,
        label: refund.label
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to cancel appointment' });
  }
});

module.exports = router;
