const express = require('express');
const { PrismaClient } = require('@prisma/client');
const { authenticate } = require('../middleware/auth');

const router = express.Router();
const prisma = new PrismaClient();

// Get all diagnostic centers
router.get('/centers', async (req, res) => {
  try {
    const { city, search } = req.query;
    const where = {};
    if (city) where.city = city;
    if (search) where.name = { contains: search };
    const centers = await prisma.diagnosticCenter.findMany({ where, orderBy: { rating: 'desc' } });
    res.json({ success: true, centers });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to get centers' });
  }
});

// Get all lab tests
router.get('/tests', async (req, res) => {
  try {
    const { centerId, category, search } = req.query;
    const where = {};
    if (centerId) where.centerId = centerId;
    if (category) where.category = category;
    if (search) where.name = { contains: search };
    const tests = await prisma.labTest.findMany({
      where,
      include: { center: { select: { name: true, city: true } } },
      orderBy: { name: 'asc' }
    });
    res.json({ success: true, tests });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to get tests' });
  }
});

// Book lab test
router.post('/book', authenticate, async (req, res) => {
  try {
    const { testId, centerId, date, time, homeCollection, address } = req.body;
    if (!testId || !centerId || !date || !time) {
      return res.status(400).json({ success: false, message: 'Missing required fields' });
    }
    const test = await prisma.labTest.findUnique({ where: { id: testId } });
    if (!test) return res.status(404).json({ success: false, message: 'Test not found' });

    const booking = await prisma.labBooking.create({
      data: { patientId: req.user.id, testId, centerId, date, time, homeCollection: homeCollection || false, address, totalAmount: test.price, status: 'CONFIRMED' },
      include: { test: true, center: { select: { name: true } } }
    });

    await prisma.notification.create({
      data: {
        userId: req.user.id,
        title: 'Lab Test Booked',
        message: `Your ${booking.test.name} test has been booked for ${date} at ${time}.`,
        type: 'LAB'
      }
    });

    res.status(201).json({ success: true, message: 'Lab test booked successfully', booking });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to book test' });
  }
});

// Get user's lab bookings
router.get('/bookings', authenticate, async (req, res) => {
  try {
    const bookings = await prisma.labBooking.findMany({
      where: { patientId: req.user.id },
      include: { test: true, center: { select: { name: true, address: true, phone: true } } },
      orderBy: { createdAt: 'desc' }
    });
    res.json({ success: true, bookings });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to get bookings' });
  }
});

module.exports = router;
