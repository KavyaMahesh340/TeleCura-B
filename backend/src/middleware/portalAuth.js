const jwt = require('jsonwebtoken');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

const authenticatePortal = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ success: false, message: 'No token provided' });
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const account = await prisma.portalAccount.findUnique({
      where: { id: decoded.id },
      select: { id: true, name: true, email: true, role: true, entityId: true, entityName: true, isApproved: true, isSuspended: true }
    });

    if (!account) {
      return res.status(401).json({ success: false, message: 'Portal account not found' });
    }
    if (account.isSuspended) {
      return res.status(403).json({ success: false, message: 'Account suspended' });
    }

    req.portal = account;
    next();
  } catch (error) {
    return res.status(401).json({ success: false, message: 'Invalid token' });
  }
};

const requireRole = (...roles) => {
  return (req, res, next) => {
    if (!req.portal || !roles.includes(req.portal.role)) {
      return res.status(403).json({ success: false, message: 'Access denied: insufficient role' });
    }
    next();
  };
};

module.exports = { authenticatePortal, requireRole };
