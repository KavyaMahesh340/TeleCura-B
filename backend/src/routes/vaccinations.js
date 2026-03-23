const express = require('express');
const { PrismaClient } = require('@prisma/client');
const { authenticate } = require('../middleware/auth');

const router = express.Router();
const prisma = new PrismaClient();

// Get master vaccination schedule
router.get('/schedule', async (req, res) => {
  try {
    const vaccinations = await prisma.vaccination.findMany({ orderBy: { ageMonths: 'asc' } });
    res.json({ success: true, vaccinations });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to get schedule' });
  }
});

// Add vaccination record for child
router.post('/record', authenticate, async (req, res) => {
  try {
    const { childName, childDob, vaccinationId, scheduledDate } = req.body;
    if (!childName || !childDob || !vaccinationId || !scheduledDate) {
      return res.status(400).json({ success: false, message: 'All fields required' });
    }
    const record = await prisma.vaccinationRecord.create({
      data: { patientId: req.user.id, childName, childDob, vaccinationId, scheduledDate },
      include: { vaccination: true }
    });
    await prisma.notification.create({
      data: {
        userId: req.user.id,
        title: 'Vaccination Reminder Added',
        message: `Reminder set for ${record.vaccination.name} on ${scheduledDate} for ${childName}.`,
        type: 'VACCINATION'
      }
    });
    res.status(201).json({ success: true, record });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to add record' });
  }
});

// Get user's vaccination records
router.get('/records', authenticate, async (req, res) => {
  try {
    const records = await prisma.vaccinationRecord.findMany({
      where: { patientId: req.user.id },
      include: { vaccination: true },
      orderBy: { scheduledDate: 'asc' }
    });
    res.json({ success: true, records });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to get records' });
  }
});

// Mark vaccination as done
router.put('/records/:id/done', authenticate, async (req, res) => {
  try {
    const record = await prisma.vaccinationRecord.update({
      where: { id: req.params.id },
      data: { done: true, doneDate: new Date().toISOString().split('T')[0] },
      include: { vaccination: true }
    });
    res.json({ success: true, message: 'Vaccination marked as done', record });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update record' });
  }
});

// Get vaccination records grouped by child
router.get('/children', authenticate, async (req, res) => {
  try {
    const records = await prisma.vaccinationRecord.findMany({
      where: { patientId: req.user.id },
      include: { vaccination: true },
      orderBy: { scheduledDate: 'asc' }
    });
    const children = {};
    records.forEach(record => {
      if (!children[record.childName]) {
        children[record.childName] = { name: record.childName, dob: record.childDob, records: [] };
      }
      children[record.childName].records.push(record);
    });
    res.json({ success: true, children: Object.values(children) });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to get children' });
  }
});

module.exports = router;
