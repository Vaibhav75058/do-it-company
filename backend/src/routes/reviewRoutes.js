const express = require('express');
const { createReview, getVendorReviews, getPublicVendorReviews } = require('../controllers/reviewController');
const { protect, authorize } = require('../middlewares/auth');

const router = express.Router();

// Public route for viewing vendor reviews
router.get('/vendor/:vendorId', getPublicVendorReviews);

// User review submit
router.post('/', protect, authorize('user'), createReview);

// Vendor reviews list query
router.get('/vendor', protect, authorize('vendor'), getVendorReviews);

module.exports = router;
