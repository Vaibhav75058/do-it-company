const Razorpay = require('razorpay');
const crypto = require('crypto');
const Booking = require('../models/Booking');
const Payment = require('../models/Payment');
const { getIO } = require('../socket');

// Initialize Razorpay instance safely
const getRazorpayInstance = () => {
  if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
    throw new Error('Razorpay keys are not configured in environment variables.');
  }
  return new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET,
  });
};

// @desc    Create Razorpay Order
// @route   POST /api/payments/create-order
// @access  Private (User)
exports.createOrder = async (req, res) => {
  try {
    const { bookingId } = req.body;

    // Validate booking
    const booking = await Booking.findById(bookingId);
    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    // Ensure the logged-in user owns the booking
    if (booking.user.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Unauthorized to pay for this booking' });
    }

    // Ensure it's not already paid
    if (booking.paymentStatus === 'paid') {
      return res.status(400).json({ success: false, message: 'Booking is already paid' });
    }

    // 1. CRITICAL: Payment amount must be taken from the Booking in the DB, not from frontend
    const amountInPaise = booking.price * 100;

    const razorpay = getRazorpayInstance();

    const options = {
      amount: amountInPaise,
      currency: 'INR',
      receipt: `receipt_booking_${booking._id}`,
    };

    const order = await razorpay.orders.create(options);

    // Create a pending payment record
    const payment = await Payment.create({
      booking: booking._id,
      user: req.user.id,
      amount: booking.price,
      method: 'online',
      razorpayOrderId: order.id,
      status: 'pending'
    });

    res.status(200).json({
      success: true,
      key: process.env.RAZORPAY_KEY_ID,
      data: {
        key: process.env.RAZORPAY_KEY_ID,
        orderId: order.id,
        amount: order.amount,
        currency: order.currency
      }
    });
  } catch (error) {
    console.error('Create Order Error:', error);
    res.status(500).json({ success: false, message: 'Server error creating Razorpay order', error: error.message });
  }
};

// @desc    Verify Razorpay Payment Signature
// @route   POST /api/payments/verify
// @access  Private (User)
exports.verifyPayment = async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({ success: false, message: 'Missing payment verification parameters' });
    }

    // 2. CRITICAL: Verify cryptographic signature to prevent tampering
    const secret = process.env.RAZORPAY_KEY_SECRET;
    const generated_signature = crypto
      .createHmac('sha256', secret)
      .update(razorpay_order_id + '|' + razorpay_payment_id)
      .digest('hex');

    const payment = await Payment.findOne({ razorpayOrderId: razorpay_order_id });
    if (!payment) {
      return res.status(404).json({ success: false, message: 'Payment record not found' });
    }

    if (generated_signature !== razorpay_signature) {
      // Tampered or invalid payment
      payment.status = 'failed';
      await payment.save();
      
      await Booking.findByIdAndUpdate(payment.booking, { paymentStatus: 'failed' });

      return res.status(400).json({ success: false, message: 'Payment verification failed! Invalid signature.' });
    }

    // Valid Payment
    payment.razorpayPaymentId = razorpay_payment_id;
    payment.razorpaySignature = razorpay_signature;
    payment.status = 'success';
    await payment.save();

    // Update Booking status
    const booking = await Booking.findByIdAndUpdate(
      payment.booking, 
      { paymentStatus: 'paid' },
      { new: true }
    );

    // Emit real-time update
    const io = getIO();
    const eventData = {
      bookingId: booking._id,
      status: booking.status,
      paymentStatus: booking.paymentStatus
    };
    
    io.to(`user_${booking.user}`).emit('booking_status_update', eventData);
    io.to(`vendor_${booking.vendor}`).emit('booking_status_update', eventData);

    res.status(200).json({ success: true, message: 'Payment verified and booking updated' });
  } catch (error) {
    console.error('Verify Payment Error:', error);
    res.status(500).json({ success: false, message: 'Server error verifying payment' });
  }
};
// @desc    Create Razorpay Top-up Order (Vendor Wallet)
// @route   POST /api/payments/wallet/create-order
// @access  Private (Vendor)
exports.createTopUpOrder = async (req, res) => {
  try {
    const { amount } = req.body;
    if (!amount || amount <= 0) {
      return res.status(400).json({ success: false, message: 'Invalid amount' });
    }

    const amountInPaise = amount * 100;
    console.log(`[Top-up] Received amount: ${amount}, converting to paise: ${amountInPaise}`);
    const razorpay = getRazorpayInstance();

    const options = {
      amount: amountInPaise,
      currency: 'INR',
      receipt: `receipt_topup_${req.vendor._id}`,
    };

    const order = await razorpay.orders.create(options);
    console.log(`[Top-up] Razorpay Order Created: ID=${order.id}, Amount=${order.amount} ${order.currency}`);

    res.status(200).json({
      success: true,
      data: {
        orderId: order.id,
        amount: order.amount,
        currency: order.currency,
      },
    });
  } catch (error) {
    console.error('Create Top-up Order error:', error);
    res.status(500).json({ success: false, message: 'Server error creating top-up order' });
  }
};

// @desc    Verify Wallet Top-up Payment
// @route   POST /api/payments/wallet/verify
// @access  Private (Vendor)
exports.verifyTopUpPayment = async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, amount } = req.body;

    const body = razorpay_order_id + '|' + razorpay_payment_id;
    const expectedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(body.toString())
      .digest('hex');

    const isAuthentic = expectedSignature === razorpay_signature;

    if (!isAuthentic) {
      return res.status(400).json({ success: false, message: 'Invalid payment signature' });
    }

    const Vendor = require('../models/Vendor');
    const WalletTransaction = require('../models/WalletTransaction');

    const vendor = await Vendor.findById(req.vendor._id);
    vendor.walletBalance += Number(amount);
    await vendor.save();

    await WalletTransaction.create({
      vendor: vendor._id,
      amount: Number(amount),
      type: 'credit',
      reason: 'topup',
      status: 'completed',
      referenceId: razorpay_payment_id
    });

    try {
      getIO().to(`vendor_${vendor._id}`).emit('wallet_updated', { balance: vendor.walletBalance });
    } catch (e) {
      console.error(e);
    }

    res.status(200).json({
      success: true,
      message: 'Wallet top-up successful!',
      balance: vendor.walletBalance
    });
  } catch (error) {
    console.error('Verify Top-up error:', error);
    res.status(500).json({ success: false, message: 'Server error verifying top-up' });
  }
};

// @desc    Get Vendor Wallet Transactions
// @route   GET /api/payments/wallet/transactions
// @access  Private (Vendor)
exports.getWalletTransactions = async (req, res) => {
  try {
    const WalletTransaction = require('../models/WalletTransaction');
    const transactions = await WalletTransaction.find({ vendor: req.vendor._id })
      .sort({ createdAt: -1 })
      .populate('booking', 'status price') // Populate if necessary
      .lean();

    res.status(200).json({ success: true, data: transactions });
  } catch (error) {
    console.error('Get Wallet Transactions error:', error);
    res.status(500).json({ success: false, message: 'Server error fetching wallet transactions' });
  }
};
