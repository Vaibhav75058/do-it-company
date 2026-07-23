const express = require('express');
const {
  createBooking,
  acceptBooking,
  rejectBooking,
  updateBookingStatus,
  getBookings,
  cancelBooking,
  markPaid,
  getBookingById,
  generateOtp,
  verifyOtp
} = require('../controllers/bookingController');
const { protect, authorize } = require('../middlewares/auth');
const { validateBooking } = require('../middlewares/validators');

const router = express.Router();

// Apply auth protection to all booking endpoints
router.use(protect);

// User-only creation
router.post('/', authorize('user'), validateBooking, createBooking);

// Get bookings (role-based response)
router.get('/', getBookings);
router.get('/:id', getBookingById);

// Phase 10: OTP Verification (Vendor)
router.post('/:id/otp/generate', authorize('vendor'), generateOtp);
router.post('/:id/otp/verify', authorize('vendor'), verifyOtp);

// Vendor-only action routing
router.put('/:id/accept', authorize('vendor'), acceptBooking);
router.put('/:id/reject', authorize('vendor'), rejectBooking);
router.put('/:id/mark-paid', authorize('vendor'), markPaid);

// Status updates (Vendor/Admin)
router.put('/:id/status', authorize('vendor', 'admin'), updateBookingStatus);

// Cancel (User/Vendor/Admin)
router.put('/:id/cancel', cancelBooking);

module.exports = router;
