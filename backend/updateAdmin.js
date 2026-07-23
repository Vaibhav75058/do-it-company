const mongoose = require('mongoose');
const Admin = require('./src/models/Admin');
require('dotenv').config();

const updateAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB');

    const admin = await Admin.findOne({}); // Find any admin
    if (admin) {
      admin.email = 'i-admin';
      admin.password = '123456';
      await admin.save();
      console.log('Admin credentials updated successfully:');
      console.log('ID:', admin.email);
      console.log('Password: 123456');
    } else {
      // If no admin exists, create one
      const newAdmin = new Admin({
        name: 'Super Admin',
        email: 'i-admin',
        password: '123456'
      });
      await newAdmin.save();
      console.log('Admin created successfully:');
      console.log('ID:', newAdmin.email);
      console.log('Password: 123456');
    }
  } catch (error) {
    console.error('Error updating admin:', error);
  } finally {
    await mongoose.disconnect();
    process.exit();
  }
};

updateAdmin();
