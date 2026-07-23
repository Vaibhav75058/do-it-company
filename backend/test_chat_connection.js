require('dotenv').config();
const { io } = require('socket.io-client');
const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'secret';

// Create a dummy user token
const token = jwt.sign({ id: '60d5ecb8b392d700153ee614', role: 'user' }, JWT_SECRET);

console.log('Connecting with token:', token);

const socket = io('http://localhost:5000', {
  auth: { token }
});

socket.on('connect', () => {
  console.log('SUCCESS: Socket connected with ID:', socket.id);
  
  console.log('Emitting join_booking_room...');
  socket.emit('join_booking_room', { bookingId: '60d5ecb8b392d700153ee614' }, (response) => {
    console.log('join_booking_room callback response:', response);
  });
});

socket.on('connect_error', (err) => {
  console.log('ERROR: Socket connection error:', err.message);
});
