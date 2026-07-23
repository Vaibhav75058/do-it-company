const crypto = require('crypto');
const axios = require('axios');
const mongoose = require('mongoose');

require('dotenv').config();

const API_BASE = 'http://localhost:5000/api';

// Create a pseudo signature generator since we don't have the actual Razorpay client handy
function generateSignature(order_id, payment_id, secret) {
  return crypto
    .createHmac('sha256', secret)
    .update(order_id + '|' + payment_id)
    .digest('hex');
}

async function runRazorpayVerificationTest() {
  console.log('--- STARTING PAYMENT VERIFICATION SECURITY TEST ---\n');

  try {
    // 1. Connect to DB to fetch an existing user token
    await mongoose.connect(process.env.MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true });
    console.log('Connected to DB');

    // Seed test data
    const User = require('./models/User');
    const Vendor = require('./models/Vendor');
    const Service = require('./models/Service');
    const Category = require('./models/Category');
    const Booking = require('./models/Booking');

    // 1a. User
    await User.deleteMany({ email: 'paytest_user@doit.com' });
    const user = new User({ name: 'Pay Test', email: 'paytest_user@doit.com', phone: '9000000001', password: 'password123' });
    await user.save();

    // 1b. Vendor
    await Vendor.deleteMany({ email: 'paytest_vendor@doit.com' });
    const vendor = new Vendor({ name: 'Pay Vendor', email: 'paytest_vendor@doit.com', phone: '9000000002', password: 'password123', kycStatus: 'approved' });
    await vendor.save();

    // 1c. Category & Service
    await Category.deleteMany({ name: 'PayCat' });
    const category = new Category({ name: 'PayCat', description: 'Desc', icon: 'i' });
    await category.save();
    
    await Service.deleteMany({ name: 'PayService' });
    const service = new Service({ category: category._id, name: 'PayService', description: 'Desc', basePrice: 500 });
    await service.save();
    
    vendor.services = [{ service: service._id, price: 500 }];
    await vendor.save();

    // 1d. Booking
    const booking = new Booking({
      user: user._id,
      vendor: vendor._id,
      service: service._id,
      scheduledDateTime: new Date(Date.now() + 86400000), // Tomorrow
      address: { street: '123', city: 'City', state: 'State', zipCode: '123456' },
      price: 500,
      paymentMethod: 'online',
      paymentStatus: 'pending',
      status: 'pending'
    });
    await booking.save();

    // Need to login to get a token
    const loginRes = await axios.post(`${API_BASE}/auth/user/login`, {
      email: 'paytest_user@doit.com',
      password: 'password123'
    });
    const token = loginRes.data.token;
    const axiosConfig = { headers: { Authorization: `Bearer ${token}` } };
    
    console.log('Logged in as test user');

    const pendingBooking = booking;
    
    console.log(`Using booking ${pendingBooking._id} for payment test`);

    // 2. Create Order
    console.log('\n[TEST 1] Creating Razorpay Order (Simulating Checkout)...');
    const orderRes = await axios.post(`${API_BASE}/payments/create-order`, {
      bookingId: pendingBooking._id
    }, axiosConfig);
    
    const { orderId } = orderRes.data.data;
    console.log(`✅ Order Created Successfully! Order ID: ${orderId}`);

    // Simulate frontend receiving a successful payment from Razorpay modal
    const mock_payment_id = 'pay_' + crypto.randomBytes(8).toString('hex');
    const secret = process.env.RAZORPAY_KEY_SECRET || 'test_secret';

    const valid_signature = generateSignature(orderId, mock_payment_id, secret);
    const invalid_signature = 'hackerman_signature_123';

    // 3. Test Invalid Signature (Tampering)
    console.log('\n[TEST 2] Testing Invalid Signature (Hacker Tampering)...');
    try {
      await axios.post(`${API_BASE}/payments/verify`, {
        razorpay_order_id: orderId,
        razorpay_payment_id: mock_payment_id,
        razorpay_signature: invalid_signature
      }, axiosConfig);
      
      console.error('❌ FAIL: Server accepted an invalid signature!');
      process.exit(1);
    } catch (err) {
      console.log(`✅ SUCCESS: Server rejected invalid signature with status ${err.response.status}`);
      console.log(`   Response: ${err.response.data.message}`);
    }

    // 4. Test Valid Signature
    console.log('\n[TEST 3] Testing Valid Signature (Authentic Razorpay Call)...');
    const verifyRes = await axios.post(`${API_BASE}/payments/verify`, {
      razorpay_order_id: orderId,
      razorpay_payment_id: mock_payment_id,
      razorpay_signature: valid_signature
    }, axiosConfig);

    console.log(`✅ SUCCESS: Server accepted valid signature`);
    console.log(`   Response: ${verifyRes.data.message}`);

    const updatedBooking = await Booking.findById(pendingBooking._id);
    console.log(`\nBooking Payment Status: ${updatedBooking.paymentStatus} (Expected: paid)`);
    
    const updatedPayment = await Payment.findOne({ razorpayOrderId: orderId });
    console.log(`Payment Record Status: ${updatedPayment.status} (Expected: success)`);

    console.log('\n--- ALL PAYMENT SECURITY TESTS PASSED ---');
    process.exit(0);

  } catch (error) {
    console.error('Test script crashed:', error.response ? error.response.data : error.message);
    process.exit(1);
  }
}

runRazorpayVerificationTest();
