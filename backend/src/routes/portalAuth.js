const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { PrismaClient } = require('@prisma/client');

const router = express.Router();
const prisma = new PrismaClient();

const VALID_ROLES = ['HOSPITAL_ADMIN', 'PHARMACY_ADMIN', 'LAB_ADMIN', 'SUPER_ADMIN'];

// Portal Login
router.post('/login', async (req, res) => {
  try {
    const { email, password, role } = req.body;
    if (!email || !password || !role) {
      return res.status(400).json({ success: false, message: 'Email, password, and role are required' });
    }
    if (!VALID_ROLES.includes(role)) {
      return res.status(400).json({ success: false, message: 'Invalid role' });
    }

    const account = await prisma.portalAccount.findFirst({ where: { email, role } });
    if (!account) {
      return res.status(401).json({ success: false, message: 'Invalid credentials or role' });
    }

    const isValid = await bcrypt.compare(password, account.password);
    if (!isValid) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    if (account.isSuspended) {
      return res.status(403).json({ success: false, message: 'Account suspended. Contact admin.' });
    }

    if (!account.isApproved && role !== 'SUPER_ADMIN') {
      return res.status(403).json({ success: false, message: 'Account pending approval by admin.' });
    }

    const token = jwt.sign(
      { id: account.id, role: account.role, entityId: account.entityId },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    const { password: _, ...accountData } = account;
    res.json({ success: true, message: 'Login successful', token, account: accountData });
  } catch (error) {
    console.error('Portal login error:', error);
    res.status(500).json({ success: false, message: 'Login failed' });
  }
});

// Portal Register (request approval)
router.post('/register', async (req, res) => {
  try {
    const { email, password, name, phone, role, entityId, entityName } = req.body;
    if (!email || !password || !name || !role) {
      return res.status(400).json({ success: false, message: 'Email, password, name, and role are required' });
    }
    if (!VALID_ROLES.includes(role)) {
      return res.status(400).json({ success: false, message: 'Invalid role' });
    }

    const existing = await prisma.portalAccount.findFirst({ where: { email, role } });
    if (existing) {
      return res.status(400).json({ success: false, message: 'Account already registered for this role' });
    }

    const hashedPassword = await bcrypt.hash(password, 12);
    const account = await prisma.portalAccount.create({
      data: { email, password: hashedPassword, name, phone, role, entityId, entityName, isApproved: false }
    });

    res.status(201).json({
      success: true,
      message: 'Registration submitted. Awaiting admin approval.',
      accountId: account.id
    });
  } catch (error) {
    console.error('Portal register error:', error);
    res.status(500).json({ success: false, message: 'Registration failed' });
  }
});

// Get current portal user
router.get('/me', require('../middleware/portalAuth').authenticatePortal, async (req, res) => {
  try {
    const account = await prisma.portalAccount.findUnique({
      where: { id: req.portal.id },
      select: { id: true, email: true, name: true, phone: true, role: true, entityId: true, entityName: true, isApproved: true, createdAt: true }
    });
    res.json({ success: true, account });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to get account' });
  }
});

module.exports = router;
