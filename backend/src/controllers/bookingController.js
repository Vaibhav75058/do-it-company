const Booking = require('../models/Booking');
const Vendor = require('../models/Vendor');
const User = require('../models/User');
const Service = require('../models/Service');
const Category = require('../models/Category');
const WalletTransaction = require('../models/WalletTransaction');
const { getIO } = require('../socket');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const { sendPushNotification } = require('../utils/pushHelper');

// @desc    Create a new Booking (direct booking flow)
// @route   POST /api/bookings
// @access  Private/User
const createBooking = async (req, res) => {
  const { vendorId, serviceId, scheduledDateTime, address, paymentMethod, bookingLocation } = req.body;

  try {
    // 1. Validate scheduledDateTime is in the future
    const bookingTime = new Date(scheduledDateTime);
    if (bookingTime <= new Date()) {
      return res.status(400).json({
        success: false,
        message: 'Booking date and time must be in the future'
      });
    }

    // 2. Validate Service exists
    const service = await Service.findById(serviceId);
    if (!service) {
      return res.status(404).json({ success: false, message: 'Service not found' });
    }

    // 3. Validate Vendor exists and offers the service
    const vendor = await Vendor.findById(vendorId);
    if (!vendor) {
      return res.status(404).json({ success: false, message: 'Selected service partner not found' });
    }

    const offeredService = vendor.services.find(
      s => s.service.toString() === serviceId.toString()
    );
    if (!offeredService) {
      return res.status(400).json({
        success: false,
        message: 'This partner does not offer the requested service'
      });
    }

    // 4. Double-booking check: ±2 hour window for accepted or in_progress bookings
    const windowStart = new Date(bookingTime.getTime() - 2 * 60 * 60 * 1000);
    const windowEnd = new Date(bookingTime.getTime() + 2 * 60 * 60 * 1000);

    const conflictingBooking = await Booking.findOne({
      vendor: vendorId,
      status: { $in: ['accepted', 'in_progress'] },
      scheduledDateTime: { $gte: windowStart, $lte: windowEnd }
    });

    if (conflictingBooking) {
      return res.status(409).json({
        success: false,
        message: 'The selected service partner is already booked during this time window.'
      });
    }

    // 5. Create booking
    let coordsArray = [77.2090, 28.6139];
    if (Array.isArray(bookingLocation)) {
      coordsArray = bookingLocation;
    } else if (bookingLocation && Array.isArray(bookingLocation.coordinates)) {
      coordsArray = bookingLocation.coordinates;
    }

    const booking = new Booking({
      user: req.userId,
      vendor: vendorId,
      service: serviceId,
      scheduledDateTime: bookingTime,
      address,
      bookingLocation: {
        type: 'Point',
        coordinates: coordsArray
      },
      price: offeredService.price,
      paymentMethod: paymentMethod || 'cash'
    });

    await booking.save();

    // Emit real-time notification to the vendor and admin
    try {
      const getIO = require('../socket').getIO;
      getIO().to(`vendor_${vendorId}`).emit('new_booking_request', booking);
      getIO().to('admin').emit('new_booking_request', booking);
    } catch (err) {
      console.error('Socket emission failed:', err.message);
    }

    // Send Web Push Notification to the vendor
    if (vendor.pushSubscription) {
      sendPushNotification(vendor.pushSubscription, {
        title: 'New Booking Request! 🎉',
        body: `You have a new service request for ${bookingTime.toLocaleString()}.`,
        url: '/'
      });
    }

    res.status(201).json({
      success: true,
      message: 'Booking request sent successfully',
      data: booking
    });
  } catch (error) {
    console.error('Create booking error:', error.message);
    res.status(500).json({ success: false, message: error.message || 'Server error creating booking' });
  }
};

// @desc    Accept a booking
// @route   PUT /api/bookings/:id/accept
// @access  Private/Vendor
const acceptBooking = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    // Enforce ownership: only the assigned vendor can accept
    if (booking.vendor.toString() !== req.vendor._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden. You are not assigned to this booking.'
      });
    }

    // Check wallet balance threshold (-200 limit)
    const MIN_ALLOWED_BALANCE = -200;
    const vendor = await Vendor.findById(req.vendor._id);
    if (vendor.walletBalance < MIN_ALLOWED_BALANCE) {
      return res.status(400).json({
        success: false,
        message: `Your wallet balance (₹${Number(vendor.walletBalance).toFixed(2)}) has exceeded the maximum allowed dues limit (-₹200.00). Please recharge your wallet to accept new bookings!`
      });
    }

    if (booking.status !== 'pending') {
      return res.status(400).json({
        success: false,
        message: `Cannot accept booking in its current state: ${booking.status}`
      });
    }

    booking.status = 'accepted';
    await booking.save();

    // Emit real-time update to both user, vendor, and admin
    try {
      getIO().to(`user_${booking.user}`).emit('booking_status_update', booking);
      getIO().to(`vendor_${booking.vendor}`).emit('booking_status_update', booking);
      getIO().to('admin').emit('booking_status_update', booking);
    } catch (err) {
      console.error('Socket emission failed:', err.message);
    }

    res.status(200).json({ success: true, message: 'Booking accepted successfully', data: booking });
  } catch (error) {
    console.error('Accept booking error:', error.message);
    res.status(500).json({ success: false, message: 'Server error accepting booking' });
  }
};

// @desc    Reject a booking
// @route   PUT /api/bookings/:id/reject
// @access  Private/Vendor
const rejectBooking = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    // Enforce ownership: only the assigned vendor can reject
    if (booking.vendor.toString() !== req.vendor._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden. You are not assigned to this booking.'
      });
    }

    if (booking.status !== 'pending') {
      return res.status(400).json({
        success: false,
        message: `Cannot reject booking in its current state: ${booking.status}`
      });
    }

    booking.status = 'rejected';
    await booking.save();

    // Emit real-time update to both user and vendor
    try {
      getIO().to(`user_${booking.user}`).emit('booking_status_update', booking);
      getIO().to(`vendor_${booking.vendor}`).emit('booking_status_update', booking);
    } catch (err) {
      console.error('Socket emission failed:', err.message);
    }

    res.status(200).json({ success: true, message: 'Booking rejected successfully', data: booking });
  } catch (error) {
    console.error('Reject booking error:', error.message);
    res.status(500).json({ success: false, message: 'Server error rejecting booking' });
  }
};

// @desc    Update booking status (Vendor or Admin)
// @route   PUT /api/bookings/:id/status
// @access  Private/Vendor/Admin
const updateBookingStatus = async (req, res) => {
  const { status } = req.body;

  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    // If Vendor: verify ownership
    if (req.role === 'vendor' && booking.vendor.toString() !== req.vendor._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden. You are not assigned to this booking.'
      });
    }

    // Validate transition: accepted ➔ in_progress ➔ completed
    const current = booking.status;
    let validTransition = false;

    if (current === 'accepted' && status === 'in_progress') {
      validTransition = true;
    } else if (current === 'in_progress' && status === 'completed') {
      validTransition = true;
    }

    if (!validTransition) {
      return res.status(400).json({
        success: false,
        message: `Invalid transition. Cannot update booking status from '${current}' to '${status}'`
      });
    }

    booking.status = status;
    await booking.save();

    // Emit real-time update to both user and vendor
    try {
      getIO().to(`user_${booking.user}`).emit('booking_status_update', booking);
      getIO().to(`vendor_${booking.vendor}`).emit('booking_status_update', booking);
    } catch (err) {
      console.error('Socket emission failed:', err.message);
    }

    res.status(200).json({
      success: true,
      message: `Booking status updated to ${status}`,
      data: booking
    });
  } catch (error) {
    console.error('Update booking status error:', error.message);
    res.status(500).json({ success: false, message: 'Server error updating status' });
  }
};

// @desc    Get bookings (role-scoped, with pagination for admins)
// @route   GET /api/bookings
// @access  Private/User/Vendor/Admin
const getBookings = async (req, res) => {
  try {
    let bookings;
    let filter = {};

    if (req.role === 'user') {
      filter.user = req.userId;
      bookings = await Booking.find(filter)
        .populate('vendor', 'name phone email')
        .populate('service', 'name description')
        .select('+startOtp +completeOtp');
      
      const modifiedBookings = bookings.map(b => {
        let obj = b.toObject();
        if (obj.startOtp && obj.startOtpExpiry > new Date()) {
          obj.currentOtp = decryptOtp(obj.startOtp);
          obj.currentOtpType = 'start';
        } else if (obj.completeOtp && obj.completeOtpExpiry > new Date()) {
          obj.currentOtp = decryptOtp(obj.completeOtp);
          obj.currentOtpType = 'complete';
        }
        delete obj.startOtp;
        delete obj.completeOtp;
        return obj;
      });

      return res.status(200).json({ success: true, count: modifiedBookings.length, data: modifiedBookings });
    }
    
    if (req.role === 'vendor') {
      filter.vendor = req.vendor._id;
      bookings = await Booking.find(filter)
        .populate('user', 'name phone email')
        .populate('service', 'name description');
      
      return res.status(200).json({ success: true, count: bookings.length, data: bookings });
    }

    if (req.role === 'admin') {
      const page = parseInt(req.query.page) || 1;
      const limit = parseInt(req.query.limit) || 20;
      const skip = (page - 1) * limit;

      const total = await Booking.countDocuments({});
      bookings = await Booking.find({})
        .populate('user', 'name phone email')
        .populate('vendor', 'name phone email')
        .populate('service', 'name description')
        .skip(skip)
        .limit(limit);

      return res.status(200).json({
        success: true,
        count: bookings.length,
        pagination: {
          page,
          limit,
          totalPages: Math.ceil(total / limit),
          totalItems: total
        },
        data: bookings
      });
    }
  } catch (error) {
    console.error('Get bookings error:', error.message);
    res.status(500).json({ success: false, message: 'Server error fetching bookings' });
  }
};

// @desc    Cancel a booking
// @route   PUT /api/bookings/:id/cancel
// @access  Private/User/Vendor/Admin
const cancelBooking = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    // Role-based validations
    if (req.role === 'user') {
      if (booking.user.toString() !== req.userId.toString()) {
        return res.status(403).json({ success: false, message: 'Unauthorized action' });
      }
      // Users can only cancel before work starts
      if (booking.status !== 'pending' && booking.status !== 'accepted') {
        return res.status(400).json({
          success: false,
          message: 'Cannot cancel booking. Job has already started or been completed.'
        });
      }
    }

    if (req.role === 'vendor') {
      if (booking.vendor.toString() !== req.vendor._id.toString()) {
        return res.status(403).json({ success: false, message: 'Unauthorized action' });
      }
      if (booking.status === 'completed' || booking.status === 'cancelled') {
        return res.status(400).json({ success: false, message: 'Cannot cancel an inactive or completed job' });
      }
    }

    booking.status = 'cancelled';
    await booking.save();

    // Emit real-time update to both user and vendor
    try {
      getIO().to(`user_${booking.user}`).emit('booking_status_update', booking);
      getIO().to(`vendor_${booking.vendor}`).emit('booking_status_update', booking);
    } catch (err) {
      console.error('Socket emission failed:', err.message);
    }

    res.status(200).json({ success: true, message: 'Booking cancelled successfully', data: booking });
  } catch (error) {
    console.error('Cancel booking error:', error.message);
    res.status(500).json({ success: false, message: 'Server error cancelling booking' });
  }
};

// @desc    Mark a Cash-on-Service booking as paid
// @route   PUT /api/bookings/:id/mark-paid
// @access  Private/Vendor
const markPaid = async (req, res) => {
  const { id } = req.params;

  try {
    const booking = await Booking.findById(id);

    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    if (booking.vendor.toString() !== req.vendor._id.toString()) {
      return res.status(403).json({ success: false, message: 'Unauthorized action' });
    }

    if (booking.paymentMethod !== 'cash') {
      return res.status(400).json({ success: false, message: 'Only cash bookings can be manually marked as paid' });
    }

    if (booking.paymentStatus === 'paid') {
      return res.status(400).json({ success: false, message: 'Booking is already paid' });
    }

    booking.paymentStatus = 'paid';
    await booking.save();

    // Emit real-time update
    try {
      getIO().to(`user_${booking.user}`).emit('booking_status_update', booking);
      getIO().to(`vendor_${booking.vendor}`).emit('booking_status_update', booking);
      getIO().to('admin').emit('booking_status_update', booking);
    } catch (err) {
      console.error('Socket emission failed:', err.message);
    }

    res.status(200).json({ success: true, message: 'Payment marked as received', data: booking });
  } catch (error) {
    console.error('Mark paid error:', error.message);
    res.status(500).json({ success: false, message: 'Server error marking payment' });
  }
};
const ENCRYPTION_KEY = crypto.scryptSync(process.env.JWT_SECRET || 'secret', 'salt', 32);
const IV_LENGTH = 16;

const encryptOtp = (text) => {
  const iv = crypto.randomBytes(IV_LENGTH);
  const cipher = crypto.createCipheriv('aes-256-cbc', Buffer.from(ENCRYPTION_KEY), iv);
  let encrypted = cipher.update(text);
  encrypted = Buffer.concat([encrypted, cipher.final()]);
  return iv.toString('hex') + ':' + encrypted.toString('hex');
};

const decryptOtp = (text) => {
  const textParts = text.split(':');
  const iv = Buffer.from(textParts.shift(), 'hex');
  const encryptedText = Buffer.from(textParts.join(':'), 'hex');
  const decipher = crypto.createDecipheriv('aes-256-cbc', Buffer.from(ENCRYPTION_KEY), iv);
  let decrypted = decipher.update(encryptedText);
  decrypted = Buffer.concat([decrypted, decipher.final()]);
  return decrypted.toString();
};

// @desc    Get booking by ID
// @route   GET /api/bookings/:id
// @access  Private/User/Vendor/Admin
const getBookingById = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate('vendor', 'name phone location rating')
      .populate('user', 'name phone location')
      .populate('service', 'name price')
      .select('+startOtp +completeOtp');

    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    // Role-based auth
    if (req.role === 'user' && booking.user._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Forbidden' });
    }
    if (req.role === 'vendor' && booking.vendor._id.toString() !== req.vendor._id.toString()) {
      return res.status(403).json({ success: false, message: 'Forbidden' });
    }

    // Only user gets to see unexpired OTP
    let returnedBooking = booking.toObject();
    delete returnedBooking.startOtp;
    delete returnedBooking.completeOtp;

    if (req.role === 'user') {
      if (booking.startOtp && booking.startOtpExpiry > new Date()) {
        returnedBooking.currentOtp = decryptOtp(booking.startOtp);
        returnedBooking.currentOtpType = 'start';
      } else if (booking.completeOtp && booking.completeOtpExpiry > new Date()) {
        returnedBooking.currentOtp = decryptOtp(booking.completeOtp);
        returnedBooking.currentOtpType = 'complete';
      }
    }

    res.status(200).json({ success: true, data: returnedBooking });
  } catch (error) {
    console.error('Get booking error:', error.message);
    res.status(500).json({ success: false, message: 'Server error fetching booking' });
  }
};

// @desc    Generate OTP (Start or Complete)
// @route   POST /api/bookings/:id/otp/generate
// @access  Private/Vendor
const generateOtp = async (req, res) => {
  const { type } = req.body; // 'start' or 'complete'
  
  if (!['start', 'complete'].includes(type)) {
    return res.status(400).json({ success: false, message: 'Invalid OTP type' });
  }

  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });
    
    if (booking.vendor.toString() !== req.vendor._id.toString()) {
      return res.status(403).json({ success: false, message: 'Forbidden' });
    }

    // Generate 6 digit OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const hashedOtp = encryptOtp(otp); // Actually encrypted, not hashed
    const expiry = new Date(Date.now() + 15 * 60 * 1000); // 15 mins

    if (type === 'start') {
      if (booking.status !== 'accepted') return res.status(400).json({ success: false, message: 'Job must be accepted first' });
      booking.startOtp = hashedOtp;
      booking.startOtpExpiry = expiry;
      booking.startOtpAttempts = 0;
    } else {
      if (booking.status !== 'in_progress') return res.status(400).json({ success: false, message: 'Job must be in progress' });
      booking.completeOtp = hashedOtp;
      booking.completeOtpExpiry = expiry;
      booking.completeOtpAttempts = 0;
    }

    await booking.save();

    // Emit to user
    try {
      getIO().to(`user_${booking.user}`).emit('otp_received', { bookingId: booking._id, type, otp });
    } catch (err) {
      console.error('Socket emission failed:', err.message);
    }

    // Send Web Push Notification to user
    try {
      const user = await User.findById(booking.user);
      if (user && user.pushSubscription) {
        sendPushNotification(user.pushSubscription, {
          title: 'Your Service OTP 🔐',
          body: `Your OTP to ${type === 'start' ? 'start' : 'complete'} the service is: ${otp}`,
          url: '/'
        });
      }
    } catch (pushErr) {
      console.error('Push notification failed:', pushErr.message);
    }

    res.status(200).json({ success: true, message: `OTP generated and sent to user.` });
  } catch (error) {
    console.error('Generate OTP error:', error.message);
    res.status(500).json({ success: false, message: 'Server error generating OTP' });
  }
};

// @desc    Verify OTP and change status
// @route   POST /api/bookings/:id/otp/verify
// @access  Private/Vendor
const verifyOtp = async (req, res) => {
  const { type, otp } = req.body;

  if (!['start', 'complete'].includes(type)) {
    return res.status(400).json({ success: false, message: 'Invalid OTP type' });
  }

  try {
    const booking = await Booking.findById(req.params.id)
      .select('+startOtp +completeOtp')
      .populate('service', 'category');
    
    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });
    if (booking.vendor.toString() !== req.vendor._id.toString()) return res.status(403).json({ success: false, message: 'Forbidden' });

    let hashedOtp, expiry, attempts;
    if (type === 'start') {
      hashedOtp = booking.startOtp;
      expiry = booking.startOtpExpiry;
      attempts = booking.startOtpAttempts;
    } else {
      hashedOtp = booking.completeOtp;
      expiry = booking.completeOtpExpiry;
      attempts = booking.completeOtpAttempts;
    }

    if (!hashedOtp || expiry < new Date()) {
      return res.status(400).json({ success: false, message: 'OTP expired or not generated' });
    }

    if (attempts >= 5) {
      return res.status(400).json({ success: false, message: 'Max attempts reached. Please request a new OTP.' });
    }

    let isMatch = false;
    try {
      const decryptedOtp = decryptOtp(hashedOtp);
      isMatch = (decryptedOtp === otp.toString());
    } catch (err) {
      isMatch = false;
    }

    if (!isMatch) {
      if (type === 'start') booking.startOtpAttempts += 1;
      else booking.completeOtpAttempts += 1;
      await booking.save();
      return res.status(400).json({ success: false, message: 'Invalid OTP' });
    }

    // Success! Change status
    if (type === 'start') {
      booking.status = 'in_progress';
      booking.startOtp = undefined;
      await booking.save();
    } else {
      booking.status = 'completed';
      booking.completeOtp = undefined;
      await booking.save();

      // WALLET SETTLEMENT LOGIC
      let categoryId = null;
      if (booking.service) {
        const fullService = await Service.findById(booking.service._id || booking.service);
        if (fullService) categoryId = fullService.category;
      }
      
      const category = categoryId ? await Category.findById(categoryId) : null;
      const commissionPercent = (category && typeof category.commissionPercent === 'number') ? category.commissionPercent : 10;
      const commissionAmount = (booking.price * commissionPercent) / 100;
      const vendor = await Vendor.findById(booking.vendor);

      if (booking.paymentMethod === 'online') {
        const earnings = booking.price - commissionAmount;
        vendor.walletBalance += earnings;
        await vendor.save();
        await WalletTransaction.create({
          vendor: vendor._id,
          amount: earnings,
          type: 'credit',
          reason: 'settlement',
          booking: booking._id
        });
      } else {
        vendor.walletBalance -= commissionAmount;
        await vendor.save();
        await WalletTransaction.create({
          vendor: vendor._id,
          amount: commissionAmount,
          type: 'debit',
          reason: 'commission_deduction',
          booking: booking._id
        });
      }
      
      // Emit wallet update to vendor
      try {
        getIO().to(`vendor_${vendor._id}`).emit('wallet_updated', { balance: vendor.walletBalance });
      } catch (e) { console.error(e); }
    }

    // Emit real-time booking update
    try {
      getIO().to(`user_${booking.user}`).emit('booking_status_update', booking);
      getIO().to(`vendor_${booking.vendor}`).emit('booking_status_update', booking);
      getIO().to('admin').emit('booking_status_update', booking);
    } catch (err) {
      console.error('Socket emission failed:', err.message);
    }

    res.status(200).json({ success: true, message: `OTP verified. Job ${type === 'start' ? 'started' : 'completed'}.`, data: booking });
  } catch (error) {
    console.error('Verify OTP error:', error.message);
    res.status(500).json({ success: false, message: 'Server error verifying OTP' });
  }
};

module.exports = {
  createBooking,
  acceptBooking,
  rejectBooking,
  updateBookingStatus,
  getBookings,
  getBookingById,
  cancelBooking,
  markPaid,
  generateOtp,
  verifyOtp
};
