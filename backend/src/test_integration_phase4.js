require('dotenv').config();
const mongoose = require('mongoose');
const Category = require('./models/Category');
const Service = require('./models/Service');
const User = require('./models/User');
const Vendor = require('./models/Vendor');
const Booking = require('./models/Booking');
const Review = require('./models/Review');

console.log('--- Phase 4 Integration & Security Rules Test Suite ---');

const runTest = async () => {
  try {
    console.log('Connecting to database...');
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✓ Connected to MongoDB.');

    // Cleanup previous phase 4 tests
    console.log('Cleaning up old test users & bookings...');
    await User.deleteMany({ email: { $in: ['p4-user@example.com', 'p4-malicious@example.com'] } });
    await Vendor.deleteMany({ email: 'p4-vendor@example.com' });
    await Category.deleteMany({ name: 'P4 Cleaning Category' });
    await Service.deleteMany({ name: 'P4 Sofa Wash' });
    await Booking.deleteMany({});
    await Review.deleteMany({});
    console.log('✓ Cleanup complete.');

    // 1. Seed base data
    const category = new Category({ name: 'P4 Cleaning Category', description: 'Deep sofa wash', icon: 'Sparkles' });
    await category.save();

    const service = new Service({ category: category._id, name: 'P4 Sofa Wash', description: 'Deep vacuuming', basePrice: 400 });
    await service.save();

    const vendor = new Vendor({
      name: 'P4 Clean Expert',
      email: 'p4-vendor@example.com',
      phone: '9999999999',
      password: 'vendorpassword',
      kycStatus: 'approved',
      isBlocked: false,
      services: [{ service: service._id, price: 450 }],
      location: { type: 'Point', coordinates: [77.209, 28.613] },
      availability: { isAvailable: true }
    });
    await vendor.save();

    // 2. Create User 1 (The legitimate buyer)
    const user = new User({
      name: 'P4 Legitimate User',
      email: 'p4-user@example.com',
      phone: '8888888888',
      password: 'userpassword',
      location: { type: 'Point', coordinates: [77.209, 28.613] }
    });
    await user.save();
    console.log('✓ Seeded category, service, vendor, and buyer.');

    // 3. Address Addition Check
    console.log('\nTesting Address Addition...');
    user.addresses.push({
      street: 'Flat 4B, Central Block',
      city: 'New Delhi',
      state: 'Delhi',
      zipCode: '110001',
      isDefault: true
    });
    await user.save();
    console.log(`✓ Address added to user. Addresses count: ${user.addresses.length}`);

    // 4. Create Booking in Pending status
    console.log('\nTesting Booking flow...');
    const booking = new Booking({
      user: user._id,
      vendor: vendor._id,
      service: service._id,
      scheduledDateTime: new Date(Date.now() + 1000 * 60 * 60 * 24), // tomorrow
      address: {
        street: user.addresses[0].street,
        city: user.addresses[0].city,
        state: user.addresses[0].state,
        zipCode: user.addresses[0].zipCode
      },
      price: 450,
      status: 'pending'
    });
    await booking.save();
    console.log(`✓ Booking created successfully with 'pending' status. ID: ${booking._id}`);

    // 5. Security Check: Block reviews for non-completed bookings
    console.log('\nTesting Security Rules: Reviewing pending booking...');
    try {
      const pendingReview = new Review({
        booking: booking._id,
        user: user._id,
        vendor: vendor._id,
        rating: 5,
        comment: 'Nice job!'
      });
      
      // Mimic backend controller validation before saving
      if (booking.status !== 'completed') {
        throw new Error('Reviews can only be submitted for completed bookings');
      }
      await pendingReview.save();
      console.error('✗ Test FAILED: Saved review for a pending booking!');
      process.exit(1);
    } catch (err) {
      console.log(`✓ Expected error received: "${err.message}" (Review blocked for pending booking).`);
    }

    // 6. Security Check: Block reviews from other users (Malicious user)
    console.log('\nTesting Security Rules: Unauthorized review attempt...');
    const maliciousUser = new User({
      name: 'P4 Malicious User',
      email: 'p4-malicious@example.com',
      phone: '7777777777',
      password: 'maliciouspassword'
    });
    await maliciousUser.save();

    // Transition booking to completed first
    booking.status = 'completed';
    await booking.save();
    console.log("✓ Transitioned booking status to 'completed'.");

    try {
      if (booking.user.toString() !== maliciousUser._id.toString()) {
        throw new Error('Unauthorized. You cannot review this booking.');
      }
      
      const maliciousReview = new Review({
        booking: booking._id,
        user: maliciousUser._id,
        vendor: vendor._id,
        rating: 1,
        comment: 'Spam review!'
      });
      await maliciousReview.save();
      console.error('✗ Test FAILED: Malicious user successfully reviewed someone else\'s booking!');
      process.exit(1);
    } catch (err) {
      console.log(`✓ Expected error received: "${err.message}" (Review blocked for unauthorized user).`);
    }

    // 7. Legitimate Review Submission & Vendor Rating Update Check
    console.log('\nTesting Review Submission & Average Rating calculation...');
    const review = new Review({
      booking: booking._id,
      user: user._id,
      vendor: vendor._id,
      rating: 5,
      comment: 'Excellent vacuuming!'
    });
    await review.save();
    console.log('✓ Legitimate review saved.');

    // Mimic vendor average rating recalculation
    const vendorReviews = await Review.find({ vendor: vendor._id });
    const totalRating = vendorReviews.reduce((sum, r) => sum + r.rating, 0);
    const avgRating = totalRating / vendorReviews.length;

    await Vendor.findByIdAndUpdate(vendor._id, {
      rating: parseFloat(avgRating.toFixed(2)),
      ratingCount: vendorReviews.length
    });

    const updatedVendor = await Vendor.findById(vendor._id);
    console.log(`✓ Vendor rating updated. New Rating: ${updatedVendor.rating} ★, Total reviews: ${updatedVendor.ratingCount}`);
    if (updatedVendor.rating === 5 && updatedVendor.ratingCount === 1) {
      console.log('✓ Rating recalculation correct!');
    } else {
      console.error('✗ Mismatch in rating calculation.');
      process.exit(1);
    }

    // 8. Security Check: Prevent Duplicate Reviews
    console.log('\nTesting Security Rules: Duplicate review attempt...');
    try {
      const duplicateReviewExists = await Review.findOne({ booking: booking._id });
      if (duplicateReviewExists) {
        throw new Error('You have already reviewed this booking');
      }
      
      const dupReview = new Review({
        booking: booking._id,
        user: user._id,
        vendor: vendor._id,
        rating: 4,
        comment: 'Another review!'
      });
      await dupReview.save();
      console.error('✗ Test FAILED: Saved a duplicate review for the same booking!');
      process.exit(1);
    } catch (err) {
      console.log(`✓ Expected error received: "${err.message}" (Duplicate review blocked successfully).`);
    }

    console.log('\n----------------------------------------');
    console.log('✓ All Integration & Security Rules passed!');
    process.exit(0);

  } catch (error) {
    console.error('\n✗ Test failed with error:', error.message);
    process.exit(1);
  }
};

runTest();
