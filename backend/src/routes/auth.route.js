const express = require('express');
const authController = require('../controllers/auth.controller');
const authenticateToken = require('../middlewares/auth.middleware');
const { rateLimit } = require('../middlewares/validate.middleware');
const {
  validateRegister,
  validateLogin,
  validateProfileUpdate
} = require('../middlewares/auth.validation');

const router = express.Router();
const authLimiter = rateLimit({ windowMs: 60_000, max: 30 });

router.post('/register', authLimiter, validateRegister, authController.register);
router.post('/login', authLimiter, validateLogin, authController.login);
router.post('/admin/login', authLimiter, validateLogin, authController.adminLogin);
router.get('/me', authenticateToken, authController.getMe);
router.patch('/me', authenticateToken, validateProfileUpdate, authController.updateMe);

module.exports = router;
