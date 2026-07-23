const Review = require('../models/Review');
const Booking = require('../models/Booking');
const Vendor = require('../models/Vendor');

// @desc    Create a new review for a completed booking
// @route   POST /api/reviews
// @access  Private/User
const createReview = async (req, res) => {
  const { bookingId, rating, comment } = req.body;

  if (!bookingId || !rating) {
    return res.status(400).json({ success: false, message: 'Please provide booking ID and rating' });
  }

  try {
    const booking = await Booking.findById(bookingId);
    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    // Verify ownership: only the user who booked can review
    if (booking.user.toString() !== req.userId.toString()) {
      return res.status(403).json({ success: false, message: 'Unauthorized. You cannot review this booking.' });
    }

    // Check if booking is completed
    if (booking.status !== 'completed') {
      return res.status(400).json({ success: false, message: 'Reviews can only be submitted for completed bookings' });
    }

    // Check if review already exists
    const reviewExists = await Review.findOne({ booking: bookingId });
    if (reviewExists) {
      return res.status(400).json({ success: false, message: 'You have already reviewed this booking' });
    }

    const review = new Review({
      booking: bookingId,
      user: req.userId,
      vendor: booking.vendor,
      rating,
      comment
    });

    await review.save();

    // Recalculate average rating for the Vendor
    const vendorReviews = await Review.find({ vendor: booking.vendor });
    const totalRating = vendorReviews.reduce((sum, r) => sum + r.rating, 0);
    const avgRating = totalRating / vendorReviews.length;

    await Vendor.findByIdAndUpdate(booking.vendor, {
      rating: parseFloat(avgRating.toFixed(2)),
      ratingCount: vendorReviews.length
    });

    res.status(201).json({
      success: true,
      message: 'Review submitted successfully',
      data: review
    });
  } catch (error) {
    console.error('Create review error:', error.message);
    res.status(500).json({ success: false, message: 'Server error saving review' });
  }
};

// @desc    Get reviews for logged in vendor
// @route   GET /api/reviews/vendor
// @access  Private/Vendor
const getVendorReviews = async (req, res) => {
  try {
    const reviews = await Review.find({ vendor: req.vendor._id }).populate('user', 'name');
    res.status(200).json({ success: true, count: reviews.length, data: reviews });
  } catch (error) {
    console.error('Get vendor reviews error:', error.message);
    res.status(500).json({ success: false, message: 'Server error fetching reviews' });
  }
};

// @desc    Get public reviews for a specific vendor
// @route   GET /api/reviews/vendor/:vendorId
// @access  Public
const getPublicVendorReviews = async (req, res) => {
  const { vendorId } = req.params;
  try {
    const reviews = await Review.find({ vendor: vendorId })
      .populate('user', 'name')
      .sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: reviews.length, data: reviews });
  } catch (error) {
    console.error('Get public vendor reviews error:', error.message);
    res.status(500).json({ success: false, message: 'Server error fetching reviews' });
  }
};

module.exports = {
  createReview,
  getVendorReviews,
  getPublicVendorReviews
};
