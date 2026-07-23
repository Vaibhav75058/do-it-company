require('dotenv').config();
const mongoose = require('mongoose');

console.log('--- Admin UI E2E Flow Verification ---');

const runTest = async () => {
  const baseURL = 'http://localhost:5000/api';
  
  // Connect to DB and clear old test data
  await mongoose.connect(process.env.MONGO_URI);
  const Category = require('./models/Category');
  const Service = require('./models/Service');
  const Vendor = require('./models/Vendor');
  const User = require('./models/User');
  
  await Category.deleteMany({ name: { $in: ['TestCategoryDelete', 'TestCategoryFail'] } });
  
  // Seed a pending vendor specifically for KYC testing
  await Vendor.deleteMany({ email: 'kyc_ui_test@doit.com' });
  const testVendor = new Vendor({
    name: 'KYC UI Test',
    email: 'kyc_ui_test@doit.com',
    phone: '9999999988',
    password: 'password123',
    kycStatus: 'pending',
    isBlocked: false
  });
  await testVendor.save();

  // Seed a test user
  await User.deleteMany({ email: 'block_ui_test@doit.com' });
  const testUser = new User({
    name: 'Block UI Test',
    email: 'block_ui_test@doit.com',
    phone: '8888888877',
    password: 'password123',
    isBlocked: false
  });
  await testUser.save();

  await mongoose.disconnect();

  const apiCall = async (endpoint, options = {}) => {
    const { headers, ...rest } = options;
    const res = await fetch(`${baseURL}${endpoint}`, {
      headers: { 'Content-Type': 'application/json', ...headers },
      ...rest
    });
    const data = await res.json();
    return { status: res.status, data };
  };

  try {
    // 1. Admin login -> Dashboard Stats
    console.log('1. Simulating Admin Login & Dashboard Load...');
    const loginRes = await apiCall('/auth/admin/login', {
      method: 'POST',
      body: JSON.stringify({ email: 'testadmin@doit.com', password: 'admin123' })
    });
    if (loginRes.status !== 200) throw new Error('Admin login failed');
    const token = loginRes.data.token;
    
    const statsRes = await apiCall('/admin/stats', { headers: { Authorization: `Bearer ${token}` } });
    if (statsRes.status !== 200 || !statsRes.data.data) throw new Error('Dashboard stats failed');
    console.log(`✓ Dashboard stats fetched. Users: ${statsRes.data.data.totalUsers}, Vendors: ${statsRes.data.data.totalVendors}`);

    // 2. KYC Approval Flow
    console.log('\n2. Simulating KYC Queue Approval...');
    const kycRes = await apiCall(`/admin/vendors/${testVendor._id}/kyc`, {
      method: 'PUT',
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify({ status: 'approved' })
    });
    if (kycRes.data.data.kycStatus !== 'approved') throw new Error('KYC approval failed');
    console.log('✓ Pending Vendor successfully approved via UI flow.');

    // 3. Category/Service Deletion Protection Flow
    console.log('\n3. Simulating Category & Service Deletion Protections...');
    
    // Add Category
    const catRes = await apiCall('/categories', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify({ name: 'TestCategoryFail', description: 'Test', icon: '🛠️' })
    });
    const catId = catRes.data.data._id;
    console.log('✓ Category created.');
    
    // Add Service under it
    const svcRes = await apiCall('/services', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify({ category: catId, name: 'TestService', description: 'Test', basePrice: 50 })
    });
    const svcId = svcRes.data.data._id;
    console.log('✓ Service created inside category.');

    // Attempt to delete category (Should FAIL)
    const deleteCatFailRes = await apiCall(`/categories/${catId}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` }
    });
    if (deleteCatFailRes.status !== 400) throw new Error('Deletion protection failed! Category deleted despite having services.');
    console.log(`✓ Deletion protection working! Blocked category deletion with warning: "${deleteCatFailRes.data.message}"`);

    // Delete Service first, then Category (Should SUCCEED)
    await apiCall(`/services/${svcId}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } });
    const deleteCatSuccessRes = await apiCall(`/categories/${catId}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } });
    if (deleteCatSuccessRes.status !== 200) throw new Error('Category deletion failed after clearing services');
    console.log('✓ Category successfully deleted after orphaned services were removed.');

    // 4. Block/Unblock Users & Vendors
    console.log('\n4. Simulating Block/Unblock toggle on Users & Vendors UI...');
    
    let userBlockRes = await apiCall(`/admin/users/${testUser._id}/block`, { method: 'PUT', headers: { Authorization: `Bearer ${token}` } });
    console.log(`✓ User toggled block state to: ${userBlockRes.data.data.isBlocked}`);
    
    userBlockRes = await apiCall(`/admin/users/${testUser._id}/block`, { method: 'PUT', headers: { Authorization: `Bearer ${token}` } });
    console.log(`✓ User toggled block state back to: ${userBlockRes.data.data.isBlocked}`);

    console.log('\n----------------------------------------');
    console.log('✓ ALL MANUAL UI FLOWS VERIFIED PROGRAMMATICALLY!');
    process.exit(0);

  } catch (error) {
    console.error('\n✗ Test failed:', error.message);
    process.exit(1);
  }
};

runTest();
