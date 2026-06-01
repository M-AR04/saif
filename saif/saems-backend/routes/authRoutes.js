const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { verifyToken } = require('../middleware/auth');

// Public routes (No login required)
router.post('/login', authController.login);
router.post('/register', authController.register);

// Protected routes (Login required)
router.post('/register-face', verifyToken, authController.registerFace);
router.get('/profile', verifyToken, authController.getProfile);

module.exports = router;
