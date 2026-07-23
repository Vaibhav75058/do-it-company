require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const Vendor = require('./models/Vendor');
const Admin = require('./models/Admin');
const Category = require('./models/Category');
const Service = require('./models/Service');
const Booking = require('./models/Booking');
const bcrypt = require('bcryptjs');

console.log('--- API-Level Admin Authorization & Block Verification ---');

const runTest = async () => {
  const baseURL = 'http://localhost:5000/api';

  try {
    await mongoose.connect(process.env.MONGO_URI);
    
    // Seed Admin
    await Admin.deleteMany({ email: 'testadmin@doit.com' });
    const admin = new Admin({ name: 'Test Admin', email: 'testadmin@doit.com', password: 'admin123' });
    await admin.save();

    // Seed Vendor (Pending KYC, unblocked)
    await Vendor.deleteMany({ email: 'testvendor@doit.com' });
    const vendor = new Vendor({
      name: 'Test Vendor',
      email: 'testvendor@doit.com',
      phone: '7777777777',
      password: 'vendorpassword',
      kycStatus: 'pending',
      isBlocked: false,
      location: { type: 'Point', coordinates: [77.209, 28.613] },
      availability: { isAvailable: true }
    });
    await vendor.save();

    // Seed User (unblocked)
    await User.deleteMany({ email: 'testuser@doit.com' });
    const user = new User({
      name: 'Test User',
      email: 'testuser@doit.com',
      phone: '6666666666',
      password: 'userpassword',
      isBlocked: false
    });
    await user.save();

    await mongoose.disconnect();
    console.log('✓ Seeding complete. Authenticating...');

    // Helper fetch wrapper
    const apiCall = async (endpoint, options = {}) => {
      const { headers, ...rest } = options;
      const res = await fetch(`${baseURL}${endpoint}`, {
        headers: { 'Content-Type': 'application/json', ...headers },
        ...rest
      });
      const data = await res.json();
      return { status: res.status, data };
    };

    // 1. Admin Login
    const adminLogin = await apiCall('/auth/admin/login', {
      method: 'POST',
      body: JSON.stringify({ email: 'testadmin@doit.com', password: 'admin123' })
    });
    const adminToken = adminLogin.data.token;
    console.log(`✓ Admin logged in.`);

    // 2. Fetch Stats
    const statsRes = await apiCall('/admin/stats', { headers: { Authorization: `Bearer ${adminToken}` } });
    if (statsRes.status === 200 && statsRes.data.data.totalUsers >= 1) {
      console.log('✓ Admin stats successfully fetched.');
    } else {
      throw new Error('Stats fetch failed');
    }

    // 3. Approve Vendor KYC
    console.log('\nApproving Vendor KYC...');
    const kycRes = await apiCall(`/admin/vendors/${vendor._id}/kyc`, {
      method: 'PUT',
      headers: { Authorization: `Bearer ${adminToken}` },
      body: JSON.stringify({ status: 'approved' })
    });
    console.log(`✓ Vendor KYC updated to: ${kycRes.data.data.kycStatus}`);
    if (kycRes.data.data.kycStatus !== 'approved') throw new Error('KYC not approved');

    // 4. Block Vendor & Test Login
    console.log('\nBlocking Vendor...');
    await apiCall(`/admin/vendors/${vendor._id}/block`, {
      method: 'PUT',
      headers: { Authorization: `Bearer ${adminToken}` }
    });
    console.log('✓ Vendor blocked. Testing vendor login...');
    const blockedVendorLogin = await apiCall('/auth/vendor/login', {
      method: 'POST',
      body: JSON.stringify({ email: 'testvendor@doit.com', password: 'vendorpassword' })
    });
    if (blockedVendorLogin.status === 403) {
      console.log('✓ SUCCESS: Blocked vendor login rejected with 403 Forbidden.');
    } else {
      throw new Error(`Vendor login bypass! Status: ${blockedVendorLogin.status}`);
    }

    // 5. Block User & Test Access
    console.log('\nBlocking User...');
    // User login
    const userLogin = await apiCall('/auth/user/login', {
      method: 'POST',
      body: JSON.stringify({ email: 'testuser@doit.com', password: 'userpassword' })
    });
    const userToken = userLogin.data.token;
    // Block user
    await apiCall(`/admin/users/${user._id}/block`, {
      method: 'PUT',
      headers: { Authorization: `Bearer ${adminToken}` }
    });
    console.log('✓ User blocked. Testing user protected route (GET /user/profile)...');
    const blockedUserProfile = await apiCall('/auth/user/profile', {
      method: 'GET',
      headers: { Authorization: `Bearer ${userToken}` }
    });
    if (blockedUserProfile.status === 403) {
      console.log('✓ SUCCESS: Blocked user access rejected with 403 Forbidden.');
    } else {
      throw new Error(`User access bypass! Status: ${blockedUserProfile.status}`);
    }

    // 6. Unblock and Restore Access
    console.log('\nUnblocking User and Vendor...');
    await apiCall(`/admin/users/${user._id}/block`, {
      method: 'PUT',
      headers: { Authorization: `Bearer ${adminToken}` }
    });
    await apiCall(`/admin/vendors/${vendor._id}/block`, {
      method: 'PUT',
      headers: { Authorization: `Bearer ${adminToken}` }
    });

    const restoredVendorLogin = await apiCall('/auth/vendor/login', {
      method: 'POST',
      body: JSON.stringify({ email: 'testvendor@doit.com', password: 'vendorpassword' })
    });
    const restoredUserProfile = await apiCall('/auth/user/profile', {
      method: 'GET',
      headers: { Authorization: `Bearer ${userToken}` }
    });

    if (restoredVendorLogin.status === 200 && restoredUserProfile.status === 200) {
      console.log('✓ SUCCESS: Access successfully restored for both User and Vendor after unblocking.');
    } else {
      throw new Error('Failed to restore access after unblocking.');
    }

    console.log('\n----------------------------------------');
    console.log('✓ ALL ADMIN API & BLOCK SECURITY TESTS PASSED!');
    process.exit(0);
  } catch (error) {
    console.error('\n✗ Test failed with error:', error.message);
    process.exit(1);
  }
};

runTest();
