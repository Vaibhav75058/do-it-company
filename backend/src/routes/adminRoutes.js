const express = require('express');
const {
  getAdminStats,
  getAdminUsers,
  toggleUserBlock,
  getAdminVendors,
  toggleVendorBlock,
  reviewVendorKYC,
  getAdminBookings,
  deleteUser,
  deleteVendor,
  getVendorById,
  getCommissionSummary
} = require('../controllers/adminController');
const { protect, authorize } = require('../middlewares/auth');

const router = express.Router();

// Apply protect and admin authorization to all routes in this file
router.use(protect);
router.use(authorize('admin'));

// Admin Dashboard Stats
router.get('/stats', getAdminStats);

// User Management
router.get('/users', getAdminUsers);
router.put('/users/:id/block', toggleUserBlock);
router.delete('/users/:id', deleteUser);

// Vendor Management & KYC
router.get('/vendors', getAdminVendors);
router.get('/vendors/:id', getVendorById);
router.put('/vendors/:id/block', toggleVendorBlock);
router.put('/vendors/:id/kyc', reviewVendorKYC);
router.delete('/vendors/:id', deleteVendor);

// Bookings Management
router.get('/bookings', getAdminBookings);

// Admin Commission Report
router.get('/commission-summary', getCommissionSummary);

module.exports = router;
