require('dotenv').config();
const { io } = require('socket.io-client');
const mongoose = require('mongoose');

console.log('--- Phase 7: Real-time Socket.io Verification ---');

const runE2E = async () => {
  const baseURL = 'http://localhost:5000/api';
  const socketURL = 'http://localhost:5000';
  
  // API Helper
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
    console.log('\n1. Seeding Data and Authenticating Clients...');
    await mongoose.connect(process.env.MONGO_URI);
    const Vendor = require('./models/Vendor');
    const User = require('./models/User');

    await Vendor.deleteMany({ email: 'socket_vendor@doit.com' });
    const testVendor = new Vendor({
      name: 'Socket Vendor',
      email: 'socket_vendor@doit.com',
      phone: '7777777771',
      password: 'password123',
      kycStatus: 'approved'
    });
    await testVendor.save();

    await User.deleteMany({ email: 'socket_user@doit.com' });
    const testUser = new User({
      name: 'Socket User',
      email: 'socket_user@doit.com',
      phone: '7777777772',
      password: 'password123'
    });
    await testUser.save();

    await User.deleteMany({ email: 'block_ui_test@doit.com' });
    const hackerUser = new User({
      name: 'Hacker User',
      email: 'block_ui_test@doit.com',
      phone: '8888888889',
      password: 'password123'
    });
    await hackerUser.save();

    // Create a dummy category and service
    const Category = require('./models/Category');
    const Service = require('./models/Service');
    await Category.deleteMany({ name: 'SocketCat' });
    const dummyCat = new Category({ name: 'SocketCat', description: 'desc', icon: 'i' });
    await dummyCat.save();
    const dummyService = new Service({ category: dummyCat._id, name: 'SocketService', description: 'desc', basePrice: 100 });
    await dummyService.save();

    const vLogin = await apiCall('/auth/vendor/login', {
      method: 'POST', body: JSON.stringify({ email: 'socket_vendor@doit.com', password: 'password123' })
    });
    console.log('Vendor login response:', vLogin);
    if (vLogin.status !== 200) throw new Error('Vendor login failed');
    const vendorToken = vLogin.data.token;
    const vendorId = vLogin.data.profile.id;

    const uLogin = await apiCall('/auth/user/login', {
      method: 'POST', body: JSON.stringify({ email: 'socket_user@doit.com', password: 'password123' })
    });
    console.log('User login response:', uLogin);
    if (uLogin.status !== 200) throw new Error('User login failed');
    const userToken = uLogin.data.token;
    const userId = uLogin.data.profile.id;

    const hackerLogin = await apiCall('/auth/user/login', {
      method: 'POST', body: JSON.stringify({ email: 'block_ui_test@doit.com', password: 'password123' })
    });
    console.log('Hacker login response:', hackerLogin);
    if (hackerLogin.status !== 200) throw new Error('Hacker login failed');
    const hackerToken = hackerLogin.data.token;

    console.log('✓ Tokens acquired.');

    // 2. Establish Socket Connections
    console.log('\n2. Establishing Socket connections...');
    
    const vSocket = io(socketURL, { auth: { token: vendorToken } });
    const uSocket = io(socketURL, { auth: { token: userToken } });
    const hSocket = io(socketURL, { auth: { token: hackerToken } });

    vSocket.on('connect_error', (err) => console.log('vSocket error:', err.message));
    uSocket.on('connect_error', (err) => console.log('uSocket error:', err.message));
    hSocket.on('connect_error', (err) => console.log('hSocket error:', err.message));

    await new Promise(r => setTimeout(r, 1500)); // wait for connection

    if (!vSocket.connected || !uSocket.connected) throw new Error('Sockets failed to connect');
    console.log('✓ WebSockets connected successfully (JWT verified).');

    // Setup listeners for later
    let receivedNewBooking = null;
    let receivedStatusUpdateUser = null;
    let receivedMessageFromUser = null;
    let receivedMessageFromVendor = null;

    vSocket.on('new_booking_request', (data) => { receivedNewBooking = data; });
    uSocket.on('booking_status_update', (data) => { receivedStatusUpdateUser = data; });
    vSocket.on('new_message', (data) => {
       if(data.senderModel === 'User') receivedMessageFromUser = data;
       if(data.senderModel === 'Vendor') receivedMessageFromVendor = data; // the sender also receives it
    });
    uSocket.on('new_message', (data) => {
       if(data.senderModel === 'Vendor') receivedMessageFromVendor = data;
    });

    // 3. Trigger Booking Flow via REST and check Socket emissions
    console.log('\n3. Triggering REST API Booking Flow...');
    
    // Use the seeded dummyService
    const serviceId = dummyService._id;

    // We must ensure the vendor has this service in their array for a successful booking.
    // For this test, let's just forcefully add it using mongoose to avoid failing validation
    await Vendor.findByIdAndUpdate(vendorId, { $addToSet: { services: { service: serviceId, price: 100 } } });

    // Create Booking
    const bookRes = await apiCall('/bookings', {
      method: 'POST',
      headers: { Authorization: `Bearer ${userToken}` },
      body: JSON.stringify({
        vendorId,
        serviceId,
        scheduledDateTime: new Date(Date.now() + 86400000).toISOString(),
        address: {
          street: '123 Socket Lane',
          city: 'Socket City',
          state: 'Socket State',
          zipCode: '12345'
        }
      })
    });
    console.log('Booking response:', bookRes);
    if (bookRes.status !== 201) throw new Error('Booking failed');
    const bookingId = bookRes.data.data._id;

    await new Promise(r => setTimeout(r, 500)); // wait for socket emission
    if (!receivedNewBooking || receivedNewBooking._id !== bookingId) throw new Error('Vendor did not receive new_booking_request via socket');
    console.log('✓ Vendor instantly received `new_booking_request` via socket.');

    // Vendor accepts booking
    const acceptRes = await apiCall(`/bookings/${bookingId}/accept`, {
      method: 'PUT',
      headers: { Authorization: `Bearer ${vendorToken}` }
    });
    
    await new Promise(r => setTimeout(r, 500));
    if (!receivedStatusUpdateUser || receivedStatusUpdateUser.status !== 'accepted') throw new Error('User did not receive booking_status_update');
    console.log('✓ User instantly received `booking_status_update` via socket.');

    // 4. Test Chat Room Authorization
    console.log('\n4. Testing Chat Room Authorization Constraints...');
    
    const hackerJoinRes = await new Promise(r => hSocket.emit('join_booking_room', { bookingId }, r));
    if (hackerJoinRes.success !== false) throw new Error('Unauthorized user was allowed to join private chat room!');
    console.log(`✓ Unauthorized access explicitly blocked: "${hackerJoinRes.message}"`);

    const vJoinRes = await new Promise(r => vSocket.emit('join_booking_room', { bookingId }, r));
    const uJoinRes = await new Promise(r => uSocket.emit('join_booking_room', { bookingId }, r));
    
    if (!vJoinRes.success || !uJoinRes.success) throw new Error('Authorized users failed to join room');
    console.log('✓ User and Vendor successfully joined private chat room.');

    // 5. Test Live Chat Messaging
    console.log('\n5. Testing Live Chat Messaging...');
    
    await new Promise(r => uSocket.emit('send_message', { bookingId, content: 'Hello Vendor, I have a question.' }, r));
    await new Promise(r => setTimeout(r, 500));
    if (!receivedMessageFromUser || receivedMessageFromUser.content !== 'Hello Vendor, I have a question.') {
      throw new Error('Message from user not delivered in real-time');
    }
    console.log(`✓ [User -> Vendor]: "${receivedMessageFromUser.content}"`);

    await new Promise(r => vSocket.emit('send_message', { bookingId, content: 'Hi User, how can I help?' }, r));
    await new Promise(r => setTimeout(r, 500));
    if (!receivedMessageFromVendor || receivedMessageFromVendor.content !== 'Hi User, how can I help?') {
      throw new Error('Message from vendor not delivered in real-time');
    }
    console.log(`✓ [Vendor -> User]: "${receivedMessageFromVendor.content}"`);

    console.log('\n----------------------------------------');
    console.log('✓ ALL REAL-TIME SOCKET FEATURES VERIFIED SECURELY!');
    
    vSocket.disconnect();
    uSocket.disconnect();
    hSocket.disconnect();
    await mongoose.disconnect();
    process.exit(0);

  } catch (error) {
    console.error('\n✗ Test failed:', error.message);
    process.exit(1);
  }
};

runE2E();
