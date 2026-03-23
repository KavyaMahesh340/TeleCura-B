const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const nodemailer = require('nodemailer');
const { PrismaClient } = require('@prisma/client');
const { OAuth2Client } = require('google-auth-library');

const router = express.Router();
const prisma = new PrismaClient();
const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

// Google OAuth Sign-In / Sign-Up
router.post('/google', async (req, res) => {
  try {
    const { credential } = req.body;
    if (!credential) {
      return res.status(400).json({ success: false, message: 'Google credential token is required' });
    }

    // Verify the Google ID token
    const ticket = await googleClient.verifyIdToken({
      idToken: credential,
      audience: process.env.GOOGLE_CLIENT_ID,
    });
    const payload = ticket.getPayload();
    const { email, name, picture, sub: googleId } = payload;

    if (!email) {
      return res.status(400).json({ success: false, message: 'Could not retrieve email from Google account' });
    }

    // Find or create user
    let user = await prisma.user.findUnique({ where: { email } });
    const isNewUser = !user;

    if (!user) {
      // Create new user with a random secure password (they'll use Google to login)
      const randomPwd = await bcrypt.hash(googleId + process.env.JWT_SECRET, 12);
      user = await prisma.user.create({
        data: {
          name: name || email.split('@')[0],
          email,
          password: randomPwd,
          avatar: picture || null,
          role: 'PATIENT',
        },
        select: { id: true, name: true, email: true, role: true, phone: true, dob: true, gender: true, avatar: true }
      });

      // Welcome notification for new users
      await prisma.notification.create({
        data: {
          userId: user.id,
          title: 'Welcome to TeleCura! 🎉',
          message: `Hi ${user.name}! Your account was created with Google. Start by booking your first appointment.`,
          type: 'INFO'
        }
      });
    } else {
      // Update avatar from Google if not set
      if (picture && !user.avatar) {
        user = await prisma.user.update({
          where: { id: user.id },
          data: { avatar: picture },
          select: { id: true, name: true, email: true, role: true, phone: true, dob: true, gender: true, avatar: true }
        });
      } else {
        const { password: _, ...u } = user;
        user = u;
      }
    }

    const token = jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN });

    res.json({
      success: true,
      message: isNewUser ? 'Account created with Google' : 'Signed in with Google',
      token,
      user,
      isNewUser
    });
  } catch (error) {
    console.error('Google auth error:', error.message);
    res.status(401).json({ success: false, message: 'Google sign-in failed. Please try again.' });
  }
});

// Register
router.post('/register', async (req, res) => {
  try {
    const { name, email, password, phone, gender, dob } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: 'Name, email and password are required' });
    }

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return res.status(400).json({ success: false, message: 'Email already registered' });
    }

    const hashedPassword = await bcrypt.hash(password, 12);
    const user = await prisma.user.create({
      data: { name, email, password: hashedPassword, phone, gender, dob, role: 'PATIENT' },
      select: { id: true, name: true, email: true, role: true, phone: true, dob: true, gender: true }
    });

    const token = jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN });

    // Create welcome notification
    await prisma.notification.create({
      data: {
        userId: user.id,
        title: 'Welcome to TeleCura!',
        message: 'Your account has been created. Start by booking your first appointment.',
        type: 'INFO'
      }
    });

    res.status(201).json({ success: true, message: 'Account created successfully', token, user });
  } catch (error) {
    console.error('Register error:', error);
    res.status(500).json({ success: false, message: 'Registration failed' });
  }
});

// Login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password are required' });
    }

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    const isValid = await bcrypt.compare(password, user.password);
    if (!isValid) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    const token = jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN });

    const { password: _, ...userWithoutPassword } = user;
    res.json({ success: true, message: 'Login successful', token, user: userWithoutPassword });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ success: false, message: 'Login failed' });
  }
});

// Get current user
router.get('/me', require('../middleware/auth').authenticate, async (req, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      select: { id: true, name: true, email: true, role: true, phone: true, dob: true, gender: true, address: true, avatar: true, createdAt: true }
    });
    res.json({ success: true, user });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to get user' });
  }
});

// ──────────────────────────────────────────────────
// Forgot Password — send reset link via email
// ──────────────────────────────────────────────────
router.post('/forgot-password', async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ success: false, message: 'Email is required' });

    const user = await prisma.user.findUnique({ where: { email } });
    // Always respond with success to avoid email enumeration
    if (!user) {
      return res.json({ success: true, message: 'If that email exists, a reset link has been sent.' });
    }

    // Generate a secure random token
    const rawToken = crypto.randomBytes(32).toString('hex');
    const hashedToken = crypto.createHash('sha256').update(rawToken).digest('hex');
    const expiry = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

    await prisma.user.update({
      where: { id: user.id },
      data: { resetToken: hashedToken, resetTokenExpiry: expiry }
    });

    const resetUrl = `${process.env.FRONTEND_URL || 'http://localhost:5173'}/reset-password?token=${rawToken}`;

    const htmlBody = `
      <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 560px; margin: 0 auto; background: #f8fafc; padding: 0;">
        <div style="background: linear-gradient(135deg, #0d1f4e, #1e3a8a, #2563eb); padding: 40px 32px; text-align: center; border-radius: 12px 12px 0 0;">
          <h1 style="color: white; margin: 0; font-size: 2rem; font-weight: 900;">Tele<span style="color: #f0c040;">Cura</span></h1>
          <p style="color: rgba(255,255,255,0.75); margin-top: 8px; font-size: 0.95rem;">Your trusted healthcare companion</p>
        </div>
        <div style="background: white; padding: 40px 32px; border-radius: 0 0 12px 12px; box-shadow: 0 4px 24px rgba(0,0,0,0.08);">
          <h2 style="color: #1e3a8a; margin-top: 0;">Reset Your Password</h2>
          <p style="color: #475569; line-height: 1.7;">Hi <strong>${user.name}</strong>,</p>
          <p style="color: #475569; line-height: 1.7;">We received a request to reset your password. Click the button below to set a new password. This link is valid for <strong>1 hour</strong>.</p>
          <div style="text-align: center; margin: 32px 0;">
            <a href="${resetUrl}" style="display: inline-block; background: linear-gradient(135deg, #1e3a8a, #2563eb); color: white; padding: 14px 36px; border-radius: 8px; text-decoration: none; font-weight: 700; font-size: 1rem; box-shadow: 0 4px 16px rgba(37,99,235,0.4);">Reset Password</a>
          </div>
          <p style="color: #94a3b8; font-size: 0.85rem; line-height: 1.6;">If you didn't request this, you can safely ignore this email. Your password will remain unchanged.</p>
          <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 24px 0;" />
          <p style="color: #94a3b8; font-size: 0.78rem; text-align: center;">TeleCura Healthcare Platform &mdash; Bridging the Healthcare Gap for India's Elderly</p>
        </div>
      </div>
    `;

    const emailConfigured = process.env.EMAIL_USER && process.env.EMAIL_USER !== 'your_gmail@gmail.com' &&
                            process.env.EMAIL_PASS && process.env.EMAIL_PASS !== 'your_gmail_app_password';

    if (emailConfigured) {
      // Use real Gmail SMTP
      const transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS }
      });
      await transporter.sendMail({
        from: process.env.EMAIL_FROM || `TeleCura <${process.env.EMAIL_USER}>`,
        to: email,
        subject: '🔐 TeleCura — Reset Your Password',
        html: htmlBody
      });
      console.log(`\n✅ Password reset email sent to: ${email}\n`);
    } else {
      // Dev fallback — use Ethereal auto test account and print link to console
      const testAccount = await nodemailer.createTestAccount();
      const transporter = nodemailer.createTransport({
        host: 'smtp.ethereal.email',
        port: 587,
        secure: false,
        auth: { user: testAccount.user, pass: testAccount.pass }
      });
      const info = await transporter.sendMail({
        from: `TeleCura <${testAccount.user}>`,
        to: email,
        subject: '🔐 TeleCura — Reset Your Password',
        html: htmlBody
      });

      const previewUrl = nodemailer.getTestMessageUrl(info);
      console.log('\n' + '='.repeat(60));
      console.log('🔐 PASSWORD RESET LINK (DEV MODE — no SMTP configured)');
      console.log('='.repeat(60));
      console.log(`👤 User   : ${user.name} <${email}>`);
      console.log(`🔗 Link   : ${resetUrl}`);
      console.log(`📧 Preview: ${previewUrl}`);
      console.log('='.repeat(60) + '\n');
    }

    res.json({ success: true, message: 'If that email exists, a reset link has been sent.' });
  } catch (error) {
    console.error('Forgot password error:', error.message);
    res.status(500).json({ success: false, message: 'Failed to send reset email. Check server email configuration.' });
  }
});

// ──────────────────────────────────────────────────
// Reset Password — set new password via token
// ──────────────────────────────────────────────────
router.post('/reset-password', async (req, res) => {
  try {
    const { token, password } = req.body;
    if (!token || !password) {
      return res.status(400).json({ success: false, message: 'Token and new password are required' });
    }
    if (password.length < 6) {
      return res.status(400).json({ success: false, message: 'Password must be at least 6 characters' });
    }

    const hashedToken = crypto.createHash('sha256').update(token).digest('hex');

    const user = await prisma.user.findFirst({
      where: {
        resetToken: hashedToken,
        resetTokenExpiry: { gt: new Date() }
      }
    });

    if (!user) {
      return res.status(400).json({ success: false, message: 'Invalid or expired reset link. Please request a new one.' });
    }

    const hashedPassword = await bcrypt.hash(password, 12);
    await prisma.user.update({
      where: { id: user.id },
      data: { password: hashedPassword, resetToken: null, resetTokenExpiry: null }
    });

    res.json({ success: true, message: 'Password reset successfully. You can now log in with your new password.' });
  } catch (error) {
    console.error('Reset password error:', error.message);
    res.status(500).json({ success: false, message: 'Failed to reset password' });
  }
});

module.exports = router;
