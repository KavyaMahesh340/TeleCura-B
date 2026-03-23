const express = require('express');
const { PrismaClient } = require('@prisma/client');

const router = express.Router();
const prisma = new PrismaClient();

// Get all hospitals
router.get('/', async (req, res) => {
  try {
    const { city, search } = req.query;
    const where = {};
    if (city) where.city = city;
    if (search) where.name = { contains: search };

    const hospitals = await prisma.hospital.findMany({
      where,
      include: { _count: { select: { doctors: true, appointments: true } } },
      orderBy: { rating: 'desc' }
    });
    res.json({ success: true, hospitals });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to get hospitals' });
  }
});

// Get single hospital
router.get('/:id', async (req, res) => {
  try {
    const hospital = await prisma.hospital.findUnique({
      where: { id: req.params.id },
      include: {
        doctors: { include: { user: { select: { name: true, avatar: true } } } },
        _count: { select: { doctors: true } }
      }
    });
    if (!hospital) return res.status(404).json({ success: false, message: 'Hospital not found' });
    res.json({ success: true, hospital });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to get hospital' });
  }
});

module.exports = router;
