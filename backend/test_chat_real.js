require('dotenv').config();
const { io } = require('socket.io-client');
const axios = require('axios');

async function test() {
  try {
    // 1. Login as user
    const loginRes = await axios.post('http://localhost:5000/api/auth/user/login', {
      email: 'johndoe@example.com', // Assume this user exists or use another one
      password: 'password123'
    });
    const token = loginRes.data.token;
    console.log('Got user token:', token);

    // 2. Connect socket
    const socket = io('http://localhost:5000', {
      auth: { token }
    });

    socket.on('connect', () => {
      console.log('SUCCESS: Socket connected with ID:', socket.id);
      
      // We need a real booking ID. Let's just listen for any emit or try to fetch bookings.
      axios.get('http://localhost:5000/api/bookings/my-bookings', {
        headers: { Authorization: `Bearer ${token}` }
      }).then(bookingRes => {
        const bookings = bookingRes.data.data;
        if (bookings.length > 0) {
          const bookingId = bookings[0]._id;
          console.log('Found booking, joining room:', bookingId);
          socket.emit('join_booking_room', { bookingId }, (res) => {
             console.log('Join room callback:', res);
          });
          
          setTimeout(() => {
             console.log('Sending message...');
             socket.emit('send_message', { bookingId, content: 'Test real time msg' }, (res) => {
                console.log('Send message callback:', res);
             });
          }, 1000);
        } else {
          console.log('No bookings found for user.');
        }
      });
    });

    socket.on('new_message', (msg) => {
      console.log('RECEIVED new_message:', msg);
    });

    socket.on('connect_error', (err) => {
      console.log('ERROR: Socket connection error:', err.message);
    });

  } catch (err) {
    console.error('Error during test:', err.response ? err.response.data : err.message);
  }
}

test();
