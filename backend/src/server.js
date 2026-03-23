require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const http = require('http');
const { Server } = require('socket.io');

const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/users');
const hospitalRoutes = require('./routes/hospitals');
const doctorRoutes = require('./routes/doctors');
const appointmentRoutes = require('./routes/appointments');
const diagnosticRoutes = require('./routes/diagnostics');
const medicineRoutes = require('./routes/medicines');
const orderRoutes = require('./routes/orders');
const videoRoutes = require('./routes/video');
const vaccinationRoutes = require('./routes/vaccinations');
const notificationRoutes = require('./routes/notifications');

// v2.0 Routes
const portalAuthRoutes = require('./routes/portalAuth');
const hospitalAdminRoutes = require('./routes/hospitalAdmin');
const pharmacyAdminRoutes = require('./routes/pharmacyAdmin');
const labAdminRoutes = require('./routes/labAdmin');
const superAdminRoutes = require('./routes/superAdmin');
const paymentsRoutes = require('./routes/payments');
const chatbotRoutes = require('./routes/chatbot');
const videoRoomRoutes = require('./routes/videoRoom');

const setupVideoSignaling = require('./socket/videoSignaling');
const vaultRoutes = require('./routes/vault');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: ['http://localhost:5173', 'http://localhost:5174', 'http://localhost:5175', 'http://localhost:3000'],
    methods: ['GET', 'POST']
  }
});

// Middleware
app.use(cors({
  origin: ['http://localhost:5173', 'http://localhost:5174', 'http://localhost:5175', 'http://localhost:3000'],
  credentials: true
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Static files for uploads
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// Ensure upload directories exist
const fs = require('fs');
const uploadDirs = ['uploads/qr', 'uploads/screenshots', 'uploads/medicines', 'uploads/reports', 'uploads/vault'];
uploadDirs.forEach(dir => {
  const fullPath = path.join(__dirname, '..', dir);
  if (!fs.existsSync(fullPath)) fs.mkdirSync(fullPath, { recursive: true });
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'TeleCura v2.0 API is running', timestamp: new Date().toISOString() });
});

// Patient Routes (v1)
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/hospitals', hospitalRoutes);
app.use('/api/doctors', doctorRoutes);
app.use('/api/appointments', appointmentRoutes);
app.use('/api/diagnostics', diagnosticRoutes);
app.use('/api/medicines', medicineRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/video', videoRoutes);
app.use('/api/vaccinations', vaccinationRoutes);
app.use('/api/notifications', notificationRoutes);

// Public pharmacy stores listing (for patient app)
const { PrismaClient } = require('@prisma/client');
const _prisma = new PrismaClient();
app.get('/api/pharmacy/stores', async (req, res) => {
  try {
    const stores = await _prisma.pharmacyStore.findMany({
      where: { isApproved: true },
      select: { id: true, name: true, address: true, city: true, phone: true, email: true, rating: true, openTime: true, closeTime: true, deliveryRadius: true }
    });
    res.json({ success: true, stores });
  } catch (e) {
    res.status(500).json({ success: false, message: 'Failed to get stores' });
  }
});

// v2.0 Portal Routes
app.use('/api/portal', portalAuthRoutes);
app.use('/api/hospital-admin', hospitalAdminRoutes);
app.use('/api/pharmacy-admin', pharmacyAdminRoutes);
app.use('/api/lab-admin', labAdminRoutes);
app.use('/api/admin', superAdminRoutes);
app.use('/api/payments', paymentsRoutes);
app.use('/api/chatbot', chatbotRoutes);
app.use('/api/video-rooms', videoRoomRoutes);
app.use('/api/vault', vaultRoutes);

// Setup Socket.IO for WebRTC signaling
setupVideoSignaling(io);

// Error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal Server Error'
  });
});

// 404
app.use((req, res) => {
  res.status(404).json({ success: false, message: 'Route not found' });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`\n🏥 TeleCura v2.0 API running on http://localhost:${PORT}`);
  console.log(`📊 Health check: http://localhost:${PORT}/api/health`);
  console.log(`🔌 Socket.IO ready for video signaling\n`);
});

module.exports = app;
