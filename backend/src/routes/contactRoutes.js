const express = require('express');
const router = express.Router();
const {
  createContactMessage,
  getAllContactMessages,
  markContactMessageRead,
  deleteContactMessage
} = require('../controllers/contactController');
const { protect, authorize } = require('../middlewares/auth');

// Public route to submit message
router.post('/', createContactMessage);

// Admin routes
router.get('/admin', protect, authorize('admin'), getAllContactMessages);
router.patch('/admin/:id/read', protect, authorize('admin'), markContactMessageRead);
router.delete('/admin/:id', protect, authorize('admin'), deleteContactMessage);

module.exports = router;
