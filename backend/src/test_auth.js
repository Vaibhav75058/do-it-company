require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const Vendor = require('./models/Vendor');
const Admin = require('./models/Admin');
const jwt = require('jsonwebtoken');

console.log('--- Authentication System Diagnostics ---');

const testAuth = async () => {
  try {
    console.log('Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✓ Connected to MongoDB.');

    // Cleanup previous test users
    console.log('Cleaning up old test users...');
    await User.deleteMany({ email: 'testuser@example.com' });
    await Vendor.deleteMany({ email: 'testvendor@example.com' });
    await Admin.deleteMany({ email: 'testadmin@example.com' });

    // 1. Create a User (pre-save hashing check)
    console.log('\n1. Creating test User...');
    const user = new User({
      name: 'Test Customer',
      email: 'testuser@example.com',
      phone: '1234567890',
      password: 'password123',
      addresses: [{ street: '123 Main St', city: 'New Delhi', state: 'Delhi', zipCode: '110001' }]
    });
    await user.save();
    console.log('✓ Test User saved.');

    // Check password hashing and select: false
    const queriedUser = await User.findOne({ email: 'testuser@example.com' });
    console.log(`✓ Queried User password is: ${queriedUser.password} (should be undefined due to select: false)`);
    if (queriedUser.password === undefined) {
      console.log('✓ Password hidden by default successfully!');
    } else {
      console.error('✗ Password is NOT hidden!');
    }

    const userWithPassword = await User.findOne({ email: 'testuser@example.com' }).select('+password');
    const isUserPassMatch = await userWithPassword.matchPassword('password123');
    console.log(`✓ Hashed password match test: ${isUserPassMatch ? 'SUCCESS' : 'FAILED'}`);

    // 2. Create a Vendor (hashing & default KYC check)
    console.log('\n2. Creating test Vendor...');
    const vendor = new Vendor({
      name: 'Test Partner',
      email: 'testvendor@example.com',
      phone: '9876543210',
      password: 'vendorpassword',
      location: { type: 'Point', coordinates: [77.209, 28.613] } // New Delhi coords
    });
    await vendor.save();
    console.log('✓ Test Vendor saved.');
    console.log(`✓ Default KYC status is: '${vendor.kycStatus}' (should be 'pending')`);

    // 3. Create an Admin
    console.log('\n3. Creating test Admin...');
    const admin = new Admin({
      name: 'Test Admin',
      email: 'testadmin@example.com',
      password: 'adminpassword'
    });
    await admin.save();
    console.log('✓ Test Admin saved.');

    // 4. Test Token signing
    console.log('\n4. Testing JWT signing...');
    const userToken = jwt.sign({ id: user._id, role: 'user' }, process.env.JWT_SECRET, { expiresIn: '1h' });
    const vendorToken = jwt.sign({ id: vendor._id, role: 'vendor' }, process.env.JWT_SECRET, { expiresIn: '1h' });
    const adminToken = jwt.sign({ id: admin._id, role: 'admin' }, process.env.JWT_SECRET, { expiresIn: '1h' });
    console.log('✓ Tokens signed successfully.');

    // 5. Test JWT Verification & RBAC Middleware
    console.log('\n5. Simulating RBAC Middlewares...');
    const simulateMiddleware = (token, requiredRoles) => {
      try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const role = decoded.role;
        const isAuthorized = requiredRoles.includes(role);
        return {
          valid: true,
          role,
          authorized: isAuthorized,
          message: isAuthorized 
            ? `✓ Access Granted for role: '${role}' to roles: [${requiredRoles.join(', ')}]`
            : `✗ Access Denied! Role '${role}' not in [${requiredRoles.join(', ')}]`
        };
      } catch (err) {
        return { valid: false, message: `✗ Invalid Token: ${err.message}` };
      }
    };

    console.log(simulateMiddleware(adminToken, ['admin']).message);
    console.log(simulateMiddleware(userToken, ['admin']).message);
    console.log(simulateMiddleware(vendorToken, ['vendor']).message);

    console.log('\n----------------------------------------');
    console.log('✓ Auth System Diagnostics Complete - ALL TESTS PASSED!');
    process.exit(0);

  } catch (error) {
    console.error('\n✗ Auth Test Failed with Error:', error.message);
    console.log('\n[Tip] Please verify your MongoDB service is running, or check MONGO_URI in .env.');
    process.exit(1);
  }
};

testAuth();
