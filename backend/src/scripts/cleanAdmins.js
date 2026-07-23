require('dotenv').config();
const mongoose = require('mongoose');
const Admin = require('../models/Admin');

const cleanAdmins = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB.');

    // Delete all admins except official admin@doitcompany.com
    const result = await Admin.deleteMany({ email: { $ne: 'admin@doitcompany.com' } });
    console.log(`Deleted ${result.deletedCount} old/test admin accounts.`);

    const remaining = await Admin.find({});
    console.log('Remaining official admin accounts in DB:', remaining.map(a => a.email));

    process.exit(0);
  } catch (error) {
    console.error('Error cleaning admin accounts:', error.message);
    process.exit(1);
  }
};

cleanAdmins();
