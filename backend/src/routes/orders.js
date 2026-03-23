const express = require('express');
const { PrismaClient } = require('@prisma/client');
const { authenticate } = require('../middleware/auth');

const router = express.Router();
const prisma = new PrismaClient();

// Place order
router.post('/', authenticate, async (req, res) => {
  try {
    const { items, deliveryAddress, paymentMethod, prescriptionUrl } = req.body;
    if (!items || !items.length || !deliveryAddress) {
      return res.status(400).json({ success: false, message: 'Items and delivery address are required' });
    }

    // Calculate total
    let total = 0;
    for (const item of items) {
      const medicine = await prisma.medicine.findUnique({ where: { id: item.medicineId } });
      if (!medicine) return res.status(404).json({ success: false, message: `Medicine ${item.medicineId} not found` });
      total += medicine.price * item.quantity;
    }

    const order = await prisma.medicineOrder.create({
      data: {
        patientId: req.user.id,
        deliveryAddress,
        total,
        paymentMethod: paymentMethod || 'COD',
        prescriptionUrl,
        status: 'PENDING',
        items: {
          create: await Promise.all(items.map(async (item) => {
            const medicine = await prisma.medicine.findUnique({ where: { id: item.medicineId } });
            return { medicineId: item.medicineId, quantity: item.quantity, price: medicine.price };
          }))
        }
      },
      include: { items: { include: { medicine: true } } }
    });

    await prisma.notification.create({
      data: {
        userId: req.user.id,
        title: 'Order Placed',
        message: `Your medicine order #${order.id.slice(0, 8)} has been placed successfully.`,
        type: 'ORDER'
      }
    });

    res.status(201).json({ success: true, message: 'Order placed successfully', order });
  } catch (error) {
    console.error('Order error:', error);
    res.status(500).json({ success: false, message: 'Failed to place order' });
  }
});

// Get orders
router.get('/', authenticate, async (req, res) => {
  try {
    const orders = await prisma.medicineOrder.findMany({
      where: { patientId: req.user.id },
      include: { items: { include: { medicine: true } } },
      orderBy: { createdAt: 'desc' }
    });
    res.json({ success: true, orders });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to get orders' });
  }
});

// Get single order
router.get('/:id', authenticate, async (req, res) => {
  try {
    const order = await prisma.medicineOrder.findFirst({
      where: { id: req.params.id, patientId: req.user.id },
      include: { items: { include: { medicine: true } } }
    });
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
    res.json({ success: true, order });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to get order' });
  }
});

module.exports = router;
