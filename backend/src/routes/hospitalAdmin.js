const express = require('express');
const bcrypt = require('bcryptjs');
const { PrismaClient } = require('@prisma/client');
const { v4: uuidv4 } = require('uuid');
const { authenticatePortal, requireRole } = require('../middleware/portalAuth');

const router = express.Router();
const prisma = new PrismaClient();

const guard = [authenticatePortal, requireRole('HOSPITAL_ADMIN')];

// Dashboard stats
router.get('/dashboard', ...guard, async (req, res) => {
  try {
    const hospitalId = req.portal.entityId;
    const [doctors, appointments, pendingCount, confirmedCount] = await Promise.all([
      prisma.doctor.count({ where: { hospitalId } }),
      prisma.appointment.count({ where: { hospitalId } }),
      prisma.appointment.count({ where: { hospitalId, status: 'PENDING' } }),
      prisma.appointment.count({ where: { hospitalId, status: 'CONFIRMED' } }),
    ]);
    res.json({ success: true, stats: { doctors, appointments, pendingCount, confirmedCount } });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to get dashboard' });
  }
});

// List doctors for this hospital
router.get('/doctors', ...guard, async (req, res) => {
  try {
    const doctors = await prisma.doctor.findMany({
      where: { hospitalId: req.portal.entityId },
      include: { user: { select: { name: true, email: true, avatar: true } } },
      orderBy: { createdAt: 'desc' }
    });
    res.json({ success: true, doctors });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to get doctors' });
  }
});

// Add doctor (creates a User + Doctor record)
router.post('/doctors', ...guard, async (req, res) => {
  try {
    const { name, email, specialty, qualification, experience, fee, bio, availableSlots } = req.body;
    if (!name || !email || !specialty) {
      return res.status(400).json({ success: false, message: 'Name, email, specialty required' });
    }

    let user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      const hashedPwd = await bcrypt.hash('Doctor@123', 10);
      user = await prisma.user.create({
        data: { name, email, password: hashedPwd, role: 'DOCTOR' }
      });
    }

    const existingDoctor = await prisma.doctor.findUnique({ where: { userId: user.id } });
    if (existingDoctor) {
      return res.status(400).json({ success: false, message: 'A doctor profile already exists for this email' });
    }

    const doctor = await prisma.doctor.create({
      data: {
        userId: user.id,
        hospitalId: req.portal.entityId,
        specialty,
        qualification: qualification || 'MBBS',
        experience: parseInt(experience) || 1,
        fee: parseFloat(fee) || 500,
        bio,
        availableSlots: JSON.stringify(availableSlots || ['09:00', '10:00', '11:00', '14:00', '15:00', '16:00'])
      },
      include: { user: { select: { name: true, email: true, avatar: true } } }
    });
    res.status(201).json({ success: true, doctor });
  } catch (error) {
    console.error('Add doctor error:', error);
    res.status(500).json({ success: false, message: 'Failed to add doctor' });
  }
});

// Update doctor
router.put('/doctors/:id', ...guard, async (req, res) => {
  try {
    const doctor = await prisma.doctor.findFirst({
      where: { id: req.params.id, hospitalId: req.portal.entityId }
    });
    if (!doctor) return res.status(404).json({ success: false, message: 'Doctor not found' });

    const { specialty, qualification, experience, fee, bio, availableSlots } = req.body;
    const updated = await prisma.doctor.update({
      where: { id: req.params.id },
      data: {
        specialty: specialty || doctor.specialty,
        qualification: qualification || doctor.qualification,
        experience: experience !== undefined ? parseInt(experience) : doctor.experience,
        fee: fee !== undefined ? parseFloat(fee) : doctor.fee,
        bio: bio !== undefined ? bio : doctor.bio,
        availableSlots: availableSlots ? JSON.stringify(availableSlots) : doctor.availableSlots
      },
      include: { user: { select: { name: true, email: true, avatar: true } } }
    });
    res.json({ success: true, doctor: updated });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update doctor' });
  }
});

// Delete doctor
router.delete('/doctors/:id', ...guard, async (req, res) => {
  try {
    const doctor = await prisma.doctor.findFirst({
      where: { id: req.params.id, hospitalId: req.portal.entityId }
    });
    if (!doctor) return res.status(404).json({ success: false, message: 'Doctor not found' });

    await prisma.doctor.delete({ where: { id: req.params.id } });
    res.json({ success: true, message: 'Doctor removed' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to delete doctor' });
  }
});

// List appointments for this hospital
router.get('/appointments', ...guard, async (req, res) => {
  try {
    const { status, date } = req.query;
    const where = { hospitalId: req.portal.entityId };
    if (status) where.status = status;
    if (date) where.date = date;

    const appointments = await prisma.appointment.findMany({
      where,
      include: {
        patient: { select: { name: true, email: true, phone: true } },
        doctor: { include: { user: { select: { name: true } } } }
      },
      orderBy: { createdAt: 'desc' }
    });
    res.json({ success: true, appointments });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to get appointments' });
  }
});

// Update appointment status
router.put('/appointments/:id', ...guard, async (req, res) => {
  try {
    const { status, notes } = req.body;
    const appt = await prisma.appointment.findFirst({
      where: { id: req.params.id, hospitalId: req.portal.entityId }
    });
    if (!appt) return res.status(404).json({ success: false, message: 'Appointment not found' });

    const updated = await prisma.appointment.update({
      where: { id: req.params.id },
      data: { status: status || appt.status, notes: notes !== undefined ? notes : appt.notes }
    });
    res.json({ success: true, appointment: updated });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update appointment' });
  }
});

// Publish digital prescription
router.post('/appointments/:id/prescription', ...guard, async (req, res) => {
  try {
    const { medicines, diagnosis, instructions, followUpDate, doctorName } = req.body;
    if (!medicines || !diagnosis) {
      return res.status(400).json({ success: false, message: 'Diagnosis and medicines are required' });
    }

    const appt = await prisma.appointment.findFirst({
      where: { id: req.params.id, hospitalId: req.portal.entityId },
      include: { patient: { select: { id: true, name: true } } }
    });
    if (!appt) return res.status(404).json({ success: false, message: 'Appointment not found' });

    const prescription = {
      appointmentId: appt.id,
      diagnosis,
      medicines,
      instructions: instructions || '',
      followUpDate: followUpDate || null,
      doctorName: doctorName || 'Doctor',
      issuedAt: new Date().toISOString()
    };

    // Keep existing meet link if present
    let existingNotes = appt.notes || '';
    const meetPrefix = existingNotes.startsWith('MEET_LINK:') ? existingNotes.split('\nPRESCRIPTION:')[0] : '';
    const notesValue = meetPrefix
      ? `${meetPrefix}\nPRESCRIPTION:${JSON.stringify(prescription)}`
      : `PRESCRIPTION:${JSON.stringify(prescription)}`;

    await prisma.appointment.update({
      where: { id: req.params.id },
      data: { notes: notesValue, status: 'COMPLETED' }
    });

    // Notify patient
    await prisma.notification.create({
      data: {
        userId: appt.patient.id,
        title: '📋 Digital Prescription Ready',
        message: `Your prescription from ${doctorName} is now available in My Appointments. Diagnosis: ${diagnosis}`,
        type: 'APPOINTMENT'
      }
    });

    res.json({ success: true, message: 'Prescription published and patient notified', prescription });
  } catch (error) {
    console.error('Prescription error:', error);
    res.status(500).json({ success: false, message: 'Failed to publish prescription' });
  }
});



// Get hospital profile
router.get('/profile', ...guard, async (req, res) => {
  try {
    const hospital = await prisma.hospital.findUnique({ where: { id: req.portal.entityId } });
    if (!hospital) return res.status(404).json({ success: false, message: 'Hospital not found' });
    res.json({ success: true, hospital });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to get profile' });
  }
});

// Update hospital profile
router.put('/profile', ...guard, async (req, res) => {
  try {
    const { name, address, city, phone, email, specialties, beds } = req.body;
    const hospital = await prisma.hospital.update({
      where: { id: req.portal.entityId },
      data: { name, address, city, phone, email, specialties, beds: beds ? parseInt(beds) : undefined }
    });
    res.json({ success: true, hospital });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update profile' });
  }
});

module.exports = router;
