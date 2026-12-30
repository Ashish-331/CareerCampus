const jwt = require('jsonwebtoken');
const prisma = require('../config/prisma');

async function authenticateToken(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader) {
    return res.status(401).json({ success: false, message: 'Token missing' });
  }

  const token = authHeader.startsWith('Bearer ') ? authHeader.split(' ')[1] : null;
  if (!token) {
    return res.status(401).json({ success: false, message: 'Token missing' });
  }

  if (!process.env.JWT_SECRET) {
    return res.status(500).json({ success: false, message: 'Server auth not configured' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] });
    const dbUser = await prisma.users.findUnique({
      where: { id: Number(decoded.id) },
      select: { id: true, role: true, age_band: true }
    });
    if (!dbUser) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }
    req.user = dbUser;
    next();
  } catch (err) {
    res.status(401).json({ success: false, message: 'Invalid credentials' });
  }
}

function requireAdmin(req, res, next) {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({
      success: false,
      message: 'Administrator privileges required'
    });
  }
  next();
}

module.exports = authenticateToken;
module.exports.authenticateToken = authenticateToken;
module.exports.requireAdmin = requireAdmin;
