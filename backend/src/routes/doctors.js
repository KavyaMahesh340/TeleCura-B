const express = require('express');
const { PrismaClient } = require('@prisma/client');
const { authenticate } = require('../middleware/auth');

const router = express.Router();
const prisma = new PrismaClient();

// Get all doctors
router.get('/', async (req, res) => {
  try {
    const { specialty, hospitalId, search } = req.query;
    const where = {};
    if (specialty) where.specialty = { contains: specialty };
    if (hospitalId) where.hospitalId = hospitalId;

    const doctors = await prisma.doctor.findMany({
      where,
      include: {
        user: { select: { name: true, avatar: true, email: true } },
        hospital: { select: { name: true, city: true } }
      },
      orderBy: { rating: 'desc' }
    });
    res.json({ success: true, doctors });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to get doctors' });
  }
});

// Get single doctor
router.get('/:id', async (req, res) => {
  try {
    const doctor = await prisma.doctor.findUnique({
      where: { id: req.params.id },
      include: {
        user: { select: { name: true, avatar: true, email: true } },
        hospital: true
      }
    });
    if (!doctor) return res.status(404).json({ success: false, message: 'Doctor not found' });
    res.json({ success: true, doctor });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to get doctor' });
  }
});

// Get available slots for a doctor on a date
router.get('/:id/slots', async (req, res) => {
  try {
    const { date } = req.query;
    const doctor = await prisma.doctor.findUnique({ where: { id: req.params.id } });
    if (!doctor) return res.status(404).json({ success: false, message: 'Doctor not found' });

    const bookedSlots = await prisma.appointment.findMany({
      where: { doctorId: req.params.id, date, status: { not: 'CANCELLED' } },
      select: { time: true }
    });
    const bookedTimes = bookedSlots.map(a => a.time);
    const allSlots = JSON.parse(doctor.availableSlots || '[]');
    const availableSlots = allSlots.filter(slot => !bookedTimes.includes(slot));

    res.json({ success: true, slots: availableSlots, bookedSlots: bookedTimes });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to get slots' });
  }
});

module.exports = router;
