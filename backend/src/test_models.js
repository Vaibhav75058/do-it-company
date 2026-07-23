const mongoose = require('mongoose');

// Load models
const Category = require('./models/Category');
const Service = require('./models/Service');
const User = require('./models/User');
const Vendor = require('./models/Vendor');
const Admin = require('./models/Admin');
const Booking = require('./models/Booking');
const Payment = require('./models/Payment');
const Review = require('./models/Review');
const Notification = require('./models/Notification');

console.log('--- Database Models Compilation Test ---');

try {
  // Test Model compilation
  console.log('✓ Category model loaded successfully.');
  console.log('✓ Service model loaded successfully.');
  console.log('✓ User model loaded successfully.');
  console.log('✓ Vendor model loaded successfully.');
  console.log('✓ Admin model loaded successfully.');
  console.log('✓ Booking model loaded successfully.');
  console.log('✓ Payment model loaded successfully.');
  console.log('✓ Review model loaded successfully.');
  console.log('✓ Notification model loaded successfully.');

  // Verify Vendor 2dsphere index configuration
  const vendorIndexes = Vendor.schema.indexes();
  const hasGeospatialIndex = vendorIndexes.some(index => {
    const fields = index[0];
    return fields && fields.location === '2dsphere';
  });

  if (hasGeospatialIndex) {
    console.log('✓ Verification: Vendor location has a registered 2dsphere index.');
  } else {
    console.error('✗ Verification Error: Vendor location DOES NOT have a 2dsphere index.');
    process.exit(1);
  }

  // Verify User 2dsphere index configuration
  const userIndexes = User.schema.indexes();
  const hasUserGeoIndex = userIndexes.some(index => {
    const fields = index[0];
    return fields && fields.location === '2dsphere';
  });

  if (hasUserGeoIndex) {
    console.log('✓ Verification: User location has a registered 2dsphere index.');
  }

  // Check Schema Timestamps
  const allModels = [Category, Service, User, Vendor, Admin, Booking, Payment, Review, Notification];
  let timestampsVerified = true;
  
  allModels.forEach(m => {
    if (!m.schema.options.timestamps) {
      console.error(`✗ Verification Error: ${m.modelName} schema is missing timestamps: true option!`);
      timestampsVerified = false;
    }
  });

  if (timestampsVerified) {
    console.log('✓ Verification: Timestamps option is set to true on all 9 models.');
  } else {
    process.exit(1);
  }

  console.log('----------------------------------------');
  console.log('Database Models Validation Successful!');
  process.exit(0);

} catch (error) {
  console.error('✗ Compilation Test Failed with Error:', error.message);
  process.exit(1);
}
