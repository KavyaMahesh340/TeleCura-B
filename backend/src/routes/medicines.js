const express = require('express');
const { PrismaClient } = require('@prisma/client');

const router = express.Router();
const prisma = new PrismaClient();

// Get all medicines
router.get('/', async (req, res) => {
  try {
    const { category, search, prescription } = req.query;
    const where = {};
    if (category) where.category = category;
    if (prescription !== undefined) where.prescription = prescription === 'true';
    if (search) where.name = { contains: search };
    const medicines = await prisma.medicine.findMany({ where, orderBy: { name: 'asc' } });
    res.json({ success: true, medicines });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to get medicines' });
  }
});

// Get single medicine
router.get('/:id', async (req, res) => {
  try {
    const medicine = await prisma.medicine.findUnique({ where: { id: req.params.id } });
    if (!medicine) return res.status(404).json({ success: false, message: 'Medicine not found' });
    res.json({ success: true, medicine });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to get medicine' });
  }
});

// Get categories
router.get('/meta/categories', async (req, res) => {
  try {
    const medicines = await prisma.medicine.findMany({ select: { category: true }, distinct: ['category'] });
    const categories = medicines.map(m => m.category);
    res.json({ success: true, categories });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to get categories' });
  }
});

module.exports = router;
