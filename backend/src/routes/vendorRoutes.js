const express = require('express');
const { getNearbyVendors, getVendorEarningsSummary, getVendorById } = require('../controllers/vendorController');
const { protect, authorize } = require('../middlewares/auth');

const router = express.Router();

// Geospatial search (Public)
router.get('/nearby', getNearbyVendors);

// Vendor earnings summary (Private)
router.get('/earnings-summary', protect, authorize('vendor'), getVendorEarningsSummary);

// Get single vendor (Public)
router.get('/:id', getVendorById);

module.exports = router;
