require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const Vendor = require('./models/Vendor');
const Category = require('./models/Category');
const Service = require('./models/Service');
const Booking = require('./models/Booking');

console.log('--- API-Level Booking Status Transition Test (using fetch) ---');

const runTest = async () => {
  const baseURL = 'http://localhost:5000/api';

  try {
    // 1. Establish connection for seeding clean records
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✓ Connected to MongoDB.');
    
    // Cleanup previous transition tests
    await User.deleteMany({ email: 'trans-user@example.com' });
    await Vendor.deleteMany({ email: 'trans-vendor@example.com' });
    await Category.deleteMany({ name: 'Trans Category' });
    await Service.deleteMany({ name: 'Trans Service' });
    await Booking.deleteMany({});

    // Seed base records
    const category = new Category({ name: 'Trans Category', description: 'Test category', icon: 'Wrench' });
    await category.save();

    const service = new Service({ category: category._id, name: 'Trans Service', description: 'Test service', basePrice: 200 });
    await service.save();

    const vendor = new Vendor({
      name: 'Transition Vendor',
      email: 'trans-vendor@example.com',
      phone: '8888888880',
      password: 'vendorpassword',
      kycStatus: 'approved',
      isBlocked: false,
      services: [{ service: service._id, price: 250 }],
      location: { type: 'Point', coordinates: [77.209, 28.613] },
      availability: { isAvailable: true }
    });
    await vendor.save();

    const user = new User({
      name: 'Transition User',
      email: 'trans-user@example.com',
      phone: '7777777770',
      password: 'userpassword'
    });
    await user.save();

    console.log('✓ Seeding complete.');
    console.log(`Seeded Service ID: ${service._id.toString()}`);
    console.log(`Seeded Vendor ID: ${vendor._id.toString()}`);

    // Helper fetch wrapper (safely merges headers)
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
      if (!res.ok) {
        throw new Error(data.message || `API error: ${res.status}`);
      }
      return data;
    };

    // 2. Login User to get User Token
    console.log('\nLogging in User...');
    const userLoginData = await apiCall('/auth/user/login', {
      method: 'POST',
      body: JSON.stringify({ email: 'trans-user@example.com', password: 'userpassword' })
    });
    const userToken = userLoginData.token;
    console.log('✓ User logged in.');

    // 3. Login Vendor to get Vendor Token
    console.log('Logging in Vendor...');
    const vendorLoginData = await apiCall('/auth/vendor/login', {
      method: 'POST',
      body: JSON.stringify({ email: 'trans-vendor@example.com', password: 'vendorpassword' })
    });
    const vendorToken = vendorLoginData.token;
    console.log('✓ Vendor logged in.');

    // 4. Create Booking via User API
    console.log('\nCreating Booking via User API...');
    const bookingPayload = {
      vendorId: vendor._id.toString(),
      serviceId: service._id.toString(),
      scheduledDateTime: new Date(Date.now() + 1000 * 60 * 60 * 48).toISOString(), // 2 days in future
      address: { street: '12 CP', city: 'Delhi', state: 'Delhi', zipCode: '110001' }
    };

    const bookingRes = await apiCall('/bookings', {
      method: 'POST',
      body: JSON.stringify(bookingPayload),
      headers: { Authorization: `Bearer ${userToken}` }
    });
    const bookingId = bookingRes.data._id;
    console.log(`✓ Booking created successfully via API. ID: ${bookingId}, Status: ${bookingRes.data.status}`);

    // 5. Vendor Accepts Booking via API
    console.log('\nTesting Accept Booking API...');
    const acceptRes = await apiCall(`/bookings/${bookingId}/accept`, {
      method: 'PUT',
      headers: { Authorization: `Bearer ${vendorToken}` }
    });
    console.log(`✓ Booking accepted via API. New Status: ${acceptRes.data.status}`);
    if (acceptRes.data.status !== 'accepted') {
      throw new Error('Status was not transitioned to accepted');
    }

    // 6. Vendor transitions to In Progress via API
    console.log('\nTesting transition to in_progress via API...');
    const progressRes = await apiCall(`/bookings/${bookingId}/status`, {
      method: 'PUT',
      body: JSON.stringify({ status: 'in_progress' }),
      headers: { Authorization: `Bearer ${vendorToken}` }
    });
    console.log(`✓ Booking updated to: ${progressRes.data.status}`);
    if (progressRes.data.status !== 'in_progress') {
      throw new Error('Status was not transitioned to in_progress');
    }

    // 7. Vendor transitions to Completed via API
    console.log('\nTesting transition to completed via API...');
    const completeRes = await apiCall(`/bookings/${bookingId}/status`, {
      method: 'PUT',
      body: JSON.stringify({ status: 'completed' }),
      headers: { Authorization: `Bearer ${vendorToken}` }
    });
    console.log(`✓ Booking updated to: ${completeRes.data.status}`);
    if (completeRes.data.status !== 'completed') {
      throw new Error('Status was not transitioned to completed');
    }

    console.log('\n----------------------------------------');
    console.log('✓ API-Level Status Transition Tests PASSED!');
    await mongoose.disconnect();
    process.exit(0);

  } catch (error) {
    console.error('\n✗ Transition test failed:', error.message);
    try {
      await mongoose.disconnect();
    } catch (e) {}
    process.exit(1);
  }
};

runTest();
