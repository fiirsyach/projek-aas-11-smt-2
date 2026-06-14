const express = require('express');
const router = express.Router();
const { login, register, getMe } = require('../controllers/authController');
const { verifyToken } = require('../middleware/authMiddleware');

// Register untuk user (public)
router.post('/register', register);

// Login untuk semua role
router.post('/login', login);

// Get current user info (butuh token)
router.get('/me', verifyToken, getMe);

module.exports = router;