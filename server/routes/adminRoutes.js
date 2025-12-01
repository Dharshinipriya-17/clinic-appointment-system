const express = require('express');
const router = express.Router();
const { getStats } = require('../controllers/adminController');
const authMiddleware = require('../middleware/authMiddleware');

// Protect this route with authMiddleware (and ideally check for admin role)
router.get('/stats', authMiddleware, getStats);

module.exports = router;
