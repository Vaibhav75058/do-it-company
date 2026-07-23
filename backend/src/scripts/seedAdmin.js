require('dotenv').config();
const mongoose = require('mongoose');
const Admin = require('../models/Admin');

const seedAdmin = async () => {
  const email = process.env.SEED_ADMIN_EMAIL || 'admin@doitcompany.com';
  const password = process.env.SEED_ADMIN_PASSWORD || 'admin123456';
  const name = process.env.SEED_ADMIN_NAME || 'System Administrator';

  try {
    console.log('Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB.');

    // Check if admin already exists
    const adminExists = await Admin.findOne({ email });

    if (adminExists) {
      console.log(`Admin with email ${email} already exists. Skipping seed.`);
      process.exit(0);
    }

    const admin = new Admin({
      name,
      email,
      password // Schema pre-save hook will hash this password automatically!
    });

    await admin.save();
    console.log('----------------------------------------');
    console.log('Admin account successfully seeded!');
    console.log(`Name:     ${name}`);
    console.log(`Email:    ${email}`);
    console.log(`Password: ${password}`);
    console.log('----------------------------------------');
    process.exit(0);
  } catch (error) {
    console.error('✗ Error seeding admin account:', error.message);
    process.exit(1);
  }
};

seedAdmin();
