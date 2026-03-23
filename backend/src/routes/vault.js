const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { PrismaClient } = require('@prisma/client');
const { authenticate } = require('../middleware/auth');

const router = express.Router();
const prisma = new PrismaClient();

// Ensure vault upload dir exists
const vaultDir = path.join(__dirname, '../../uploads/vault');
if (!fs.existsSync(vaultDir)) fs.mkdirSync(vaultDir, { recursive: true });

// Multer config for vault files
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, vaultDir),
  filename: (req, file, cb) => {
    const unique = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    cb(null, unique + path.extname(file.originalname));
  }
});
const upload = multer({
  storage,
  limits: { fileSize: 20 * 1024 * 1024 }, // 20 MB
  fileFilter: (req, file, cb) => {
    const allowed = ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'application/pdf', 'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
    if (allowed.includes(file.mimetype)) cb(null, true);
    else cb(new Error('Unsupported file type. Allowed: images, PDF, DOC/DOCX'), false);
  }
});

// GET /api/vault — list patient's vault items
router.get('/', authenticate, async (req, res) => {
  try {
    const items = await prisma.vaultItem.findMany({
      where: { patientId: req.user.id },
      orderBy: { uploadedAt: 'desc' }
    });
    res.json({ success: true, items });
  } catch (error) {
    console.error('Vault list error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch vault items' });
  }
});

// POST /api/vault — upload a new vault item
router.post('/', authenticate, upload.single('file'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ success: false, message: 'No file uploaded' });

    const { title, category, notes } = req.body;
    if (!title) return res.status(400).json({ success: false, message: 'Title is required' });

    const validCategories = ['SCAN', 'REPORT', 'PRESCRIPTION', 'OTHER'];
    const cat = validCategories.includes(category) ? category : 'OTHER';

    const fileUrl = `/uploads/vault/${req.file.filename}`;
    const item = await prisma.vaultItem.create({
      data: {
        patientId: req.user.id,
        title,
        category: cat,
        fileName: req.file.originalname,
        fileUrl,
        fileType: req.file.mimetype,
        fileSize: req.file.size,
        notes: notes || null
      }
    });

    res.status(201).json({ success: true, message: 'File uploaded to vault', item });
  } catch (error) {
    console.error('Vault upload error:', error);
    // Remove uploaded file if db insert failed
    if (req.file) {
      fs.unlink(req.file.path, () => {});
    }
    res.status(500).json({ success: false, message: error.message || 'Upload failed' });
  }
});

// DELETE /api/vault/:id — delete a vault item
router.delete('/:id', authenticate, async (req, res) => {
  try {
    const item = await prisma.vaultItem.findUnique({ where: { id: req.params.id } });
    if (!item) return res.status(404).json({ success: false, message: 'Item not found' });
    if (item.patientId !== req.user.id) return res.status(403).json({ success: false, message: 'Access denied' });

    // Delete physical file
    const filePath = path.join(__dirname, '../../', item.fileUrl);
    if (fs.existsSync(filePath)) fs.unlinkSync(filePath);

    await prisma.vaultItem.delete({ where: { id: req.params.id } });
    res.json({ success: true, message: 'Item deleted from vault' });
  } catch (error) {
    console.error('Vault delete error:', error);
    res.status(500).json({ success: false, message: 'Failed to delete item' });
  }
});

module.exports = router;
