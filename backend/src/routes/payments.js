const express = require('express');
const multer = require('multer');
const path = require('path');
const { PrismaClient } = require('@prisma/client');
const { authenticate } = require('../middleware/auth');

const router = express.Router();
const prisma = new PrismaClient();

const screenshotStorage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, path.join(__dirname, '../../uploads/screenshots')),
  filename: (req, file, cb) => cb(null, `pay_${Date.now()}${path.extname(file.originalname)}`)
});
const upload = multer({ storage: screenshotStorage, limits: { fileSize: 10 * 1024 * 1024 } });

// Get QR config for payment type (public)
router.get('/qr/:type', async (req, res) => {
  try {
    const config = await prisma.paymentQRConfig.findUnique({ where: { paymentType: req.params.type.toUpperCase() } });
    if (!config) {
      // Return default if none configured
      return res.json({ success: true, config: {
        paymentType: req.params.type.toUpperCase(),
        qrImageUrl: null,
        upiId: 'telecura@upi',
        accountName: 'TeleCura Health'
      }});
    }
    res.json({ success: true, config });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to get QR config' });
  }
});

// Initiate payment
router.post('/initiate', authenticate, async (req, res) => {
  try {
    const { referenceType, referenceId, amount } = req.body;
    if (!referenceType || !referenceId || !amount) {
      return res.status(400).json({ success: false, message: 'referenceType, referenceId, amount required' });
    }

    // Check if payment already exists for this reference
    const existing = await prisma.payment.findFirst({
      where: { referenceType, referenceId, status: { not: 'REJECTED' } }
    });
    if (existing) return res.json({ success: true, payment: existing, isExisting: true });

    const payment = await prisma.payment.create({
      data: { referenceType, referenceId, amount: parseFloat(amount), status: 'PENDING' }
    });
    res.status(201).json({ success: true, payment });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to initiate payment' });
  }
});

// Confirm payment (patient submits UPI txn ID + screenshot)
router.post('/confirm', authenticate, upload.single('screenshot'), async (req, res) => {
  try {
    const { paymentId, upiTxnId } = req.body;
    if (!paymentId || !upiTxnId) {
      return res.status(400).json({ success: false, message: 'paymentId and upiTxnId required' });
    }

    const screenshotUrl = req.file ? `/uploads/screenshots/${req.file.filename}` : null;
    const payment = await prisma.payment.update({
      where: { id: paymentId },
      data: { upiTxnId, screenshotUrl, status: 'SUBMITTED' }
    });
    res.json({ success: true, payment });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to confirm payment' });
  }
});

// Get payment status
router.get('/:id', authenticate, async (req, res) => {
  try {
    const payment = await prisma.payment.findUnique({ where: { id: req.params.id } });
    if (!payment) return res.status(404).json({ success: false, message: 'Payment not found' });
    res.json({ success: true, payment });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to get payment' });
  }
});

// Get payment by reference
router.get('/by-reference/:type/:id', authenticate, async (req, res) => {
  try {
    const payment = await prisma.payment.findFirst({
      where: { referenceType: req.params.type.toUpperCase(), referenceId: req.params.id }
    });
    res.json({ success: true, payment });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to get payment' });
  }
});

module.exports = router;
