const express = require('express');
const {
  userSignup,
  userLogin,
  vendorSignup,
  vendorLogin,
  adminLogin,
  getUserProfile,
  addUserAddress,
  deleteUserAddress,
  getVendorProfile,
  updateVendorProfile,
  updateVendorServices,
  submitVendorKYC,
  saveUserPushSubscription,
  saveVendorPushSubscription
} = require('../controllers/authController');
const { validateSignup, validateLogin, validateAdminLogin, validateProfileUpdate } = require('../middlewares/validators');

const router = express.Router();

const { strictLimiter, authLimiter } = require('../middlewares/rateLimiter');

// User routes
router.post('/user/signup', authLimiter, validateSignup, userSignup);
router.post('/user/login', authLimiter, validateLogin, userLogin);

// Vendor routes
router.post('/vendor/signup', authLimiter, validateSignup, vendorSignup);
router.post('/vendor/login', authLimiter, validateLogin, vendorLogin);

// Admin routes (Admin signup is handled via seedAdmin.js script only)
router.post('/admin/login', authLimiter, validateAdminLogin, adminLogin);

// Private User Profile endpoints
const { protect, authorize } = require('../middlewares/auth');
router.get('/user/profile', protect, authorize('user'), getUserProfile);
router.post('/user/address', protect, authorize('user'), addUserAddress);
router.delete('/user/address/:addressId', protect, authorize('user'), deleteUserAddress);

// Private Vendor Profile & Settings endpoints
router.get('/vendor/profile', protect, authorize('vendor'), getVendorProfile);
router.put('/vendor/profile', protect, authorize('vendor'), validateProfileUpdate, updateVendorProfile);
router.put('/vendor/services', protect, authorize('vendor'), updateVendorServices);
router.put('/vendor/kyc', protect, authorize('vendor'), submitVendorKYC);

// Push Subscription routes
router.post('/user/subscribe', protect, authorize('user'), saveUserPushSubscription);
router.post('/vendor/subscribe', protect, authorize('vendor'), saveVendorPushSubscription);

module.exports = router;
