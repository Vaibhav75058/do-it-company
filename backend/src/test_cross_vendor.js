require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const Vendor = require('./models/Vendor');
const Category = require('./models/Category');
const Service = require('./models/Service');
const Booking = require('./models/Booking');

console.log('--- API-Level Cross-Vendor Accept Block Verification ---');

const runTest = async () => {
  const baseURL = 'http://localhost:5000/api';

  try {
    await mongoose.connect(process.env.MONGO_URI);
    
    // Cleanup old records
    await User.deleteMany({ email: 'cross-user@example.com' });
    await Vendor.deleteMany({ email: { $in: ['cross-vendor-a@example.com', 'cross-vendor-b@example.com'] } });
    await Category.deleteMany({ name: 'Cross Category' });
    await Service.deleteMany({ name: 'Cross Service' });
    await Booking.deleteMany({});

    // Seed
    const category = new Category({ name: 'Cross Category', description: 'Test category', icon: 'Wrench' });
    await category.save();

    const service = new Service({ category: category._id, name: 'Cross Service', description: 'Test service', basePrice: 200 });
    await service.save();

    // Vendor A
    const vendorA = new Vendor({
      name: 'Vendor A',
      email: 'cross-vendor-a@example.com',
      phone: '9999999001',
      password: 'vendorpassword',
      kycStatus: 'approved',
      isBlocked: false,
      services: [{ service: service._id, price: 250 }],
      location: { type: 'Point', coordinates: [77.209, 28.613] },
      availability: { isAvailable: true }
    });
    await vendorA.save();

    // Vendor B
    const vendorB = new Vendor({
      name: 'Vendor B',
      email: 'cross-vendor-b@example.com',
      phone: '9999999002',
      password: 'vendorpassword',
      kycStatus: 'approved',
      isBlocked: false,
      services: [{ service: service._id, price: 250 }],
      location: { type: 'Point', coordinates: [77.209, 28.613] },
      availability: { isAvailable: true }
    });
    await vendorB.save();

    // User
    const user = new User({
      name: 'Cross User',
      email: 'cross-user@example.com',
      phone: '8888888001',
      password: 'userpassword'
    });
    await user.save();

    await mongoose.disconnect();
    console.log('✓ Seeding complete. Authenticating...');

    // Helper fetch wrapper
    const apiCall = async (endpoint, options = {}) => {
      const { headers, ...rest } = options;
      const res = await fetch(`${baseURL}${endpoint}`, {
        headers: {
          'Content-Type': 'application/json',
          ...headers
        },
        ...rest
      });
      const data = await res.json();
      return { status: res.status, data };
    };

    // Login User
    const userLogin = await apiCall('/auth/user/login', {
      method: 'POST',
      body: JSON.stringify({ email: 'cross-user@example.com', password: 'userpassword' })
    });
    const userToken = userLogin.data.token;

    // Login Vendor B (The unauthorized vendor)
    const vendorBLogin = await apiCall('/auth/vendor/login', {
      method: 'POST',
      body: JSON.stringify({ email: 'cross-vendor-b@example.com', password: 'vendorpassword' })
    });
    const vendorBToken = vendorBLogin.data.token;

    // 1. User creates a booking for Vendor A
    console.log('Creating booking for Vendor A...');
    const bookingRes = await apiCall('/bookings', {
      method: 'POST',
      body: JSON.stringify({
        vendorId: vendorA._id.toString(),
        serviceId: service._id.toString(),
        scheduledDateTime: new Date(Date.now() + 1000 * 60 * 60 * 48).toISOString(),
        address: { street: '12 CP', city: 'Delhi', state: 'Delhi', zipCode: '110001' }
      }),
      headers: { Authorization: `Bearer ${userToken}` }
    });
    const bookingId = bookingRes.data.data._id;
    console.log(`✓ Booking created. ID: ${bookingId}, Assigned Vendor: Vendor A`);

    // 2. Vendor B tries to accept the booking assigned to Vendor A
    console.log('\nVendor B attempting to accept booking assigned to Vendor A...');
    const acceptRes = await apiCall(`/bookings/${bookingId}/accept`, {
      method: 'PUT',
      headers: { Authorization: `Bearer ${vendorBToken}` }
    });

    console.log(`API Response Status: ${acceptRes.status}`);
    console.log('API Response Message:', acceptRes.data.message);

    if (acceptRes.status === 403) {
      console.log('\n----------------------------------------');
      console.log('✓ SUCCESS: Cross-Vendor accept attempt blocked with 403 Forbidden!');
      process.exit(0);
    } else {
      console.error('\n✗ FAILURE: Cross-vendor accept check was bypassed!');
      process.exit(1);
    }

  } catch (error) {
    console.error('\n✗ Test failed with error:', error.message);
    process.exit(1);
  }
};

runTest();
