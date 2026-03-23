const express = require('express');
const multer = require('multer');
const path = require('path');
const bcrypt = require('bcryptjs');
const { PrismaClient } = require('@prisma/client');
const { authenticatePortal, requireRole } = require('../middleware/portalAuth');

const router = express.Router();
const prisma = new PrismaClient();

const qrStorage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, path.join(__dirname, '../../uploads/qr')),
  filename: (req, file, cb) => cb(null, `qr_${req.body.paymentType || 'general'}_${Date.now()}${path.extname(file.originalname)}`)
});
const qrUpload = multer({ storage: qrStorage, limits: { fileSize: 5 * 1024 * 1024 } });

const guard = [authenticatePortal, requireRole('SUPER_ADMIN')];

// Platform dashboard
router.get('/dashboard', ...guard, async (req, res) => {
  try {
    const [users, hospitals, appointments, orders, labBookings, portalAccounts, pendingAccounts, payments] = await Promise.all([
      prisma.user.count(),
      prisma.hospital.count(),
      prisma.appointment.count(),
      prisma.medicineOrder.count(),
      prisma.labBooking.count(),
      prisma.portalAccount.count(),
      prisma.portalAccount.count({ where: { isApproved: false } }),
      prisma.payment.count()
    ]);
    res.json({ success: true, stats: { users, hospitals, appointments, orders, labBookings, portalAccounts, pendingAccounts, payments } });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to get dashboard' });
  }
});

// List all portal accounts
router.get('/accounts', ...guard, async (req, res) => {
  try {
    const { role, isApproved } = req.query;
    const where = {};
    if (role) where.role = role;
    if (isApproved !== undefined) where.isApproved = isApproved === 'true';
    const accounts = await prisma.portalAccount.findMany({
      where,
      select: { id: true, email: true, name: true, phone: true, role: true, entityId: true, entityName: true, isApproved: true, isSuspended: true, createdAt: true },
      orderBy: { createdAt: 'desc' }
    });
    res.json({ success: true, accounts });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to get accounts' });
  }
});

// Approve/reject portal account
router.put('/accounts/:id/approve', ...guard, async (req, res) => {
  try {
    const { isApproved } = req.body;
    const account = await prisma.portalAccount.update({
      where: { id: req.params.id },
      data: { isApproved: Boolean(isApproved) }
    });
    res.json({ success: true, account });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update account' });
  }
});

// Suspend/unsuspend
router.put('/accounts/:id/suspend', ...guard, async (req, res) => {
  try {
    const { isSuspended } = req.body;
    const account = await prisma.portalAccount.update({
      where: { id: req.params.id },
      data: { isSuspended: Boolean(isSuspended) }
    });
    res.json({ success: true, account });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update account' });
  }
});

// Create portal account (admin creates directly, auto-approved)
router.post('/accounts', ...guard, async (req, res) => {
  try {
    const { email, password, name, phone, role, entityId, entityName } = req.body;
    const hashedPwd = await bcrypt.hash(password || 'TeleCura@123', 10);
    const account = await prisma.portalAccount.create({
      data: { email, password: hashedPwd, name, phone, role, entityId, entityName, isApproved: true }
    });
    const { password: _, ...data } = account;
    res.status(201).json({ success: true, account: data });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to create account: ' + error.message });
  }
});

// List all users
router.get('/users', ...guard, async (req, res) => {
  try {
    const users = await prisma.user.findMany({
      select: { id: true, name: true, email: true, phone: true, role: true, gender: true, createdAt: true },
      orderBy: { createdAt: 'desc' }
    });
    res.json({ success: true, users });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to get users' });
  }
});

// List all payments
router.get('/payments', ...guard, async (req, res) => {
  try {
    const { status } = req.query;
    const where = status ? { status } : {};
    const payments = await prisma.payment.findMany({
      where,
      orderBy: { createdAt: 'desc' }
    });
    res.json({ success: true, payments });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to get payments' });
  }
});

// Verify payment
router.put('/payments/:id/verify', ...guard, async (req, res) => {
  try {
    const { status, notes } = req.body;
    const payment = await prisma.payment.update({
      where: { id: req.params.id },
      data: { status: status || 'VERIFIED', notes, verifiedById: req.portal.id }
    });
    res.json({ success: true, payment });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to verify payment' });
  }
});

// Get all QR configs
router.get('/qr-configs', ...guard, async (req, res) => {
  try {
    const configs = await prisma.paymentQRConfig.findMany();
    res.json({ success: true, configs });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to get QR configs' });
  }
});

// Upload/update QR config
router.post('/qr-configs', ...guard, qrUpload.single('qrImage'), async (req, res) => {
  try {
    const { paymentType, upiId, accountName } = req.body;
    if (!paymentType || !upiId || !accountName) {
      return res.status(400).json({ success: false, message: 'paymentType, upiId, accountName required' });
    }
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'QR image required' });
    }
    const qrImageUrl = `/uploads/qr/${req.file.filename}`;
    const config = await prisma.paymentQRConfig.upsert({
      where: { paymentType },
      update: { qrImageUrl, upiId, accountName },
      create: { paymentType, qrImageUrl, upiId, accountName }
    });
    res.json({ success: true, config });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update QR config' });
  }
});

// Chatbot FAQ CRUD
router.get('/chatbot-faqs', ...guard, async (req, res) => {
  try {
    const faqs = await prisma.chatbotFAQ.findMany({ orderBy: { sortOrder: 'asc' } });
    res.json({ success: true, faqs });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to get FAQs' });
  }
});

router.post('/chatbot-faqs', ...guard, async (req, res) => {
  try {
    const { keywords, question, answer, quickReplies, sortOrder } = req.body;
    if (!keywords || !question || !answer) {
      return res.status(400).json({ success: false, message: 'keywords, question, answer required' });
    }
    const faq = await prisma.chatbotFAQ.create({
      data: { keywords, question, answer, quickReplies, sortOrder: parseInt(sortOrder) || 0 }
    });
    res.status(201).json({ success: true, faq });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to create FAQ' });
  }
});

router.put('/chatbot-faqs/:id', ...guard, async (req, res) => {
  try {
    const { keywords, question, answer, quickReplies, sortOrder, isActive } = req.body;
    const faq = await prisma.chatbotFAQ.update({
      where: { id: req.params.id },
      data: { keywords, question, answer, quickReplies, sortOrder: sortOrder !== undefined ? parseInt(sortOrder) : undefined, isActive }
    });
    res.json({ success: true, faq });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update FAQ' });
  }
});

router.delete('/chatbot-faqs/:id', ...guard, async (req, res) => {
  try {
    await prisma.chatbotFAQ.delete({ where: { id: req.params.id } });
    res.json({ success: true, message: 'FAQ deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to delete FAQ' });
  }
});

// Hospital management
router.get('/hospitals', ...guard, async (req, res) => {
  try {
    const hospitals = await prisma.hospital.findMany({ orderBy: { createdAt: 'desc' } });
    res.json({ success: true, hospitals });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to get hospitals' });
  }
});

// Pharmacy management
router.get('/pharmacies', ...guard, async (req, res) => {
  try {
    const pharmacies = await prisma.pharmacyStore.findMany({ orderBy: { createdAt: 'desc' } });
    res.json({ success: true, pharmacies });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to get pharmacies' });
  }
});

router.put('/pharmacies/:id/approve', ...guard, async (req, res) => {
  try {
    const { isApproved } = req.body;
    const pharmacy = await prisma.pharmacyStore.update({
      where: { id: req.params.id },
      data: { isApproved: Boolean(isApproved) }
    });
    res.json({ success: true, pharmacy });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update pharmacy' });
  }
});

module.exports = router;
