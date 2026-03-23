const express = require('express');
const multer = require('multer');
const path = require('path');
const { PrismaClient } = require('@prisma/client');
const { authenticatePortal, requireRole } = require('../middleware/portalAuth');

const router = express.Router();
const prisma = new PrismaClient();

const reportStorage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, path.join(__dirname, '../../uploads/reports')),
  filename: (req, file, cb) => cb(null, `report_${Date.now()}${path.extname(file.originalname)}`)
});
const reportUpload = multer({ storage: reportStorage, limits: { fileSize: 20 * 1024 * 1024 } });

const guard = [authenticatePortal, requireRole('LAB_ADMIN')];

// Dashboard
router.get('/dashboard', ...guard, async (req, res) => {
  try {
    const centerId = req.portal.entityId;
    const [testCount, totalBookings, pendingBookings] = await Promise.all([
      prisma.labTest.count({ where: { centerId } }),
      prisma.labBooking.count({ where: { centerId } }),
      prisma.labBooking.count({ where: { centerId, status: 'PENDING' } }),
    ]);
    res.json({ success: true, stats: { testCount, totalBookings, pendingBookings } });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to get dashboard' });
  }
});

// List tests for this lab
router.get('/tests', ...guard, async (req, res) => {
  try {
    const tests = await prisma.labTest.findMany({
      where: { centerId: req.portal.entityId },
      orderBy: { createdAt: 'desc' }
    });
    res.json({ success: true, tests });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to get tests' });
  }
});

// Add test
router.post('/tests', ...guard, async (req, res) => {
  try {
    const { name, description, price, duration, category, preparation } = req.body;
    if (!name || !price || !category) {
      return res.status(400).json({ success: false, message: 'Name, price, category required' });
    }
    const test = await prisma.labTest.create({
      data: {
        centerId: req.portal.entityId, name, description,
        price: parseFloat(price), duration: duration || '24 hours',
        category, preparation
      }
    });
    res.status(201).json({ success: true, test });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to add test' });
  }
});

// Update test
router.put('/tests/:id', ...guard, async (req, res) => {
  try {
    const existing = await prisma.labTest.findFirst({ where: { id: req.params.id, centerId: req.portal.entityId } });
    if (!existing) return res.status(404).json({ success: false, message: 'Test not found' });

    const { name, description, price, duration, category, preparation } = req.body;
    const test = await prisma.labTest.update({
      where: { id: req.params.id },
      data: {
        name: name || existing.name, description: description !== undefined ? description : existing.description,
        price: price !== undefined ? parseFloat(price) : existing.price,
        duration: duration || existing.duration, category: category || existing.category,
        preparation: preparation !== undefined ? preparation : existing.preparation
      }
    });
    res.json({ success: true, test });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update test' });
  }
});

// Delete test
router.delete('/tests/:id', ...guard, async (req, res) => {
  try {
    const existing = await prisma.labTest.findFirst({ where: { id: req.params.id, centerId: req.portal.entityId } });
    if (!existing) return res.status(404).json({ success: false, message: 'Test not found' });
    await prisma.labTest.delete({ where: { id: req.params.id } });
    res.json({ success: true, message: 'Test removed' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to delete test' });
  }
});

// List bookings
router.get('/bookings', ...guard, async (req, res) => {
  try {
    const { status } = req.query;
    const where = { centerId: req.portal.entityId };
    if (status) where.status = status;

    const bookings = await prisma.labBooking.findMany({
      where,
      include: {
        patient: { select: { name: true, email: true, phone: true } },
        test: { select: { name: true, category: true, price: true } }
      },
      orderBy: { createdAt: 'desc' }
    });
    res.json({ success: true, bookings });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to get bookings' });
  }
});

// Update booking status
router.put('/bookings/:id', ...guard, async (req, res) => {
  try {
    const { status } = req.body;
    const booking = await prisma.labBooking.findFirst({
      where: { id: req.params.id, centerId: req.portal.entityId }
    });
    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });

    const updated = await prisma.labBooking.update({
      where: { id: req.params.id },
      data: { status }
    });
    res.json({ success: true, booking: updated });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update booking' });
  }
});

// Upload report for a booking
router.post('/reports/:bookingId', ...guard, reportUpload.single('report'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ success: false, message: 'No report file uploaded' });

    const booking = await prisma.labBooking.findFirst({
      where: { id: req.params.bookingId, centerId: req.portal.entityId }
    });
    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });

    const reportUrl = `/uploads/reports/${req.file.filename}`;
    const updated = await prisma.labBooking.update({
      where: { id: req.params.bookingId },
      data: { status: 'COMPLETED' }
    });

    // Notify patient
    await prisma.notification.create({
      data: {
        userId: booking.patientId,
        title: 'Lab Report Ready',
        message: 'Your lab report is now available.',
        type: 'LAB'
      }
    });

    res.json({ success: true, reportUrl, booking: updated });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to upload report' });
  }
});

// Get lab profile
router.get('/profile', ...guard, async (req, res) => {
  try {
    const center = await prisma.diagnosticCenter.findUnique({ where: { id: req.portal.entityId } });
    res.json({ success: true, center });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to get profile' });
  }
});

module.exports = router;
