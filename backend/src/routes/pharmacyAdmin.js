const express = require('express');
const multer = require('multer');
const path = require('path');
const { PrismaClient } = require('@prisma/client');
const { authenticatePortal, requireRole } = require('../middleware/portalAuth');

const router = express.Router();
const prisma = new PrismaClient();

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, path.join(__dirname, '../../uploads/medicines')),
  filename: (req, file, cb) => cb(null, `med_${Date.now()}${path.extname(file.originalname)}`)
});
const upload = multer({ storage, limits: { fileSize: 5 * 1024 * 1024 } });

const guard = [authenticatePortal, requireRole('PHARMACY_ADMIN')];

// Dashboard
router.get('/dashboard', ...guard, async (req, res) => {
  try {
    const pharmacyId = req.portal.entityId;
    const [medicineCount, totalOrders, pendingOrders] = await Promise.all([
      prisma.pharmacyMedicine.count({ where: { pharmacyId } }),
      prisma.medicineOrder.count(),
      prisma.medicineOrder.count({ where: { status: 'PENDING' } }),
    ]);
    res.json({ success: true, stats: { medicineCount, totalOrders, pendingOrders } });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to get dashboard' });
  }
});

// List medicines for this pharmacy
router.get('/medicines', ...guard, async (req, res) => {
  try {
    const medicines = await prisma.pharmacyMedicine.findMany({
      where: { pharmacyId: req.portal.entityId },
      orderBy: { createdAt: 'desc' }
    });
    res.json({ success: true, medicines });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to get medicines' });
  }
});

// Add medicine
router.post('/medicines', ...guard, upload.single('image'), async (req, res) => {
  try {
    const { name, brand, price, category, prescription, description, dosage, stock } = req.body;
    if (!name || !price || !category) {
      return res.status(400).json({ success: false, message: 'Name, price, category required' });
    }

    const imageUrl = req.file ? `/uploads/medicines/${req.file.filename}` : null;
    const medicine = await prisma.pharmacyMedicine.create({
      data: {
        pharmacyId: req.portal.entityId,
        name, brand: brand || '',
        price: parseFloat(price),
        category,
        prescription: prescription === 'true',
        image: imageUrl,
        description,
        dosage,
        stock: parseInt(stock) || 100
      }
    });
    res.status(201).json({ success: true, medicine });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to add medicine' });
  }
});

// Update medicine
router.put('/medicines/:id', ...guard, upload.single('image'), async (req, res) => {
  try {
    const med = await prisma.pharmacyMedicine.findFirst({
      where: { id: req.params.id, pharmacyId: req.portal.entityId }
    });
    if (!med) return res.status(404).json({ success: false, message: 'Medicine not found' });

    const { name, brand, price, category, prescription, description, dosage, stock, isActive } = req.body;
    const imageUrl = req.file ? `/uploads/medicines/${req.file.filename}` : med.image;

    const updated = await prisma.pharmacyMedicine.update({
      where: { id: req.params.id },
      data: {
        name: name || med.name, brand: brand !== undefined ? brand : med.brand,
        price: price !== undefined ? parseFloat(price) : med.price,
        category: category || med.category,
        prescription: prescription !== undefined ? prescription === 'true' : med.prescription,
        image: imageUrl, description: description !== undefined ? description : med.description,
        dosage: dosage !== undefined ? dosage : med.dosage,
        stock: stock !== undefined ? parseInt(stock) : med.stock,
        isActive: isActive !== undefined ? isActive === 'true' : med.isActive
      }
    });
    res.json({ success: true, medicine: updated });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update medicine' });
  }
});

// Delete medicine
router.delete('/medicines/:id', ...guard, async (req, res) => {
  try {
    const med = await prisma.pharmacyMedicine.findFirst({
      where: { id: req.params.id, pharmacyId: req.portal.entityId }
    });
    if (!med) return res.status(404).json({ success: false, message: 'Medicine not found' });

    await prisma.pharmacyMedicine.delete({ where: { id: req.params.id } });
    res.json({ success: true, message: 'Medicine removed' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to delete medicine' });
  }
});

// List all orders
router.get('/orders', ...guard, async (req, res) => {
  try {
    const { status } = req.query;
    const where = status ? { status } : {};
    const orders = await prisma.medicineOrder.findMany({
      where,
      include: {
        patient: { select: { name: true, phone: true, email: true } },
        items: { include: { medicine: { select: { name: true, brand: true, price: true } } } }
      },
      orderBy: { createdAt: 'desc' }
    });
    res.json({ success: true, orders });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to get orders' });
  }
});

// Update order status
router.put('/orders/:id', ...guard, async (req, res) => {
  try {
    const { status } = req.body;
    const validStatuses = ['PENDING', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status' });
    }
    const order = await prisma.medicineOrder.update({
      where: { id: req.params.id },
      data: { status }
    });
    res.json({ success: true, order });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update order' });
  }
});

// Get pharmacy profile
router.get('/profile', ...guard, async (req, res) => {
  try {
    const pharmacy = await prisma.pharmacyStore.findUnique({ where: { id: req.portal.entityId } });
    res.json({ success: true, pharmacy });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to get profile' });
  }
});

// Update pharmacy profile
router.put('/profile', ...guard, async (req, res) => {
  try {
    const { name, address, city, phone, email, openTime, closeTime, deliveryRadius } = req.body;
    const pharmacy = await prisma.pharmacyStore.update({
      where: { id: req.portal.entityId },
      data: { name, address, city, phone, email, openTime, closeTime, deliveryRadius: deliveryRadius ? parseFloat(deliveryRadius) : undefined }
    });
    res.json({ success: true, pharmacy });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update profile' });
  }
});

module.exports = router;
