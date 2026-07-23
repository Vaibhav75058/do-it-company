const express = require('express');
const { createOrder, verifyPayment, createTopUpOrder, verifyTopUpPayment, getWalletTransactions } = require('../controllers/paymentController');
const { protect, authorize } = require('../middlewares/auth');
const { strictLimiter } = require('../middlewares/rateLimiter');

const router = express.Router();

// Both endpoints are protected to ensure only authenticated users can initiate and verify payments
router.post('/create-order', strictLimiter, protect, authorize('user'), createOrder);
router.post('/verify', strictLimiter, protect, authorize('user'), verifyPayment);

// Wallet Top-up (Vendor)
router.post('/wallet/create-order', strictLimiter, protect, authorize('vendor'), createTopUpOrder);
router.post('/wallet/verify', strictLimiter, protect, authorize('vendor'), verifyTopUpPayment);
router.get('/wallet/transactions', protect, authorize('vendor'), getWalletTransactions);

module.exports = router;
