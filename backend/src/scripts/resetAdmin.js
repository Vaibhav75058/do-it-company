require('dotenv').config();
const mongoose = require('mongoose');
const Admin = require('../models/Admin');

const resetAdmin = async () => {
  const email = process.argv[2] || process.env.SEED_ADMIN_EMAIL || 'admin@doitcompany.com';
  const newPassword = process.argv[3] || process.env.SEED_ADMIN_PASSWORD || 'admin123456';

  if (!email || !newPassword) {
    console.log('Usage: node src/scripts/resetAdmin.js <email> <newPassword>');
    process.exit(1);
  }

  try {
    console.log('Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB.');

    let admin = await Admin.findOne({ email });

    if (!admin) {
      console.log(`No admin found with email ${email}. Creating new admin...`);
      admin = new Admin({
        name: 'System Administrator',
        email,
        password: newPassword
      });
    } else {
      console.log(`Admin found. Updating password for ${email}...`);
      admin.password = newPassword; // Schema pre-save hook will hash this password automatically!
    }

    await admin.save();
    console.log('----------------------------------------');
    console.log('✔ Admin password successfully updated!');
    console.log(`Email:        ${email}`);
    console.log(`New Password: ${newPassword}`);
    console.log('----------------------------------------');
    process.exit(0);
  } catch (error) {
    console.error('✗ Error updating admin password:', error.message);
    process.exit(1);
  }
};

resetAdmin();
