const { Server } = require('socket.io');
const jwt = require('jsonwebtoken');
const User = require('./models/User');
const Vendor = require('./models/Vendor');
const Booking = require('./models/Booking');
const Message = require('./models/Message');

let io;

const initSocket = (server) => {
  io = new Server(server, {
    cors: {
      origin: process.env.CORS_ORIGINS ? process.env.CORS_ORIGINS.split(',') : ['http://localhost:5173', 'http://localhost:5174', 'http://localhost:5176'],
      methods: ['GET', 'POST']
    }
  });

  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth.token;
      if (!token) {
        return next(new Error('Authentication error: No token provided'));
      }

      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      
      if (decoded.role === 'user') {
        const user = await User.findById(decoded.id).select('-password');
        if (!user || user.isBlocked) return next(new Error('Authentication error: User invalid or blocked'));
        socket.user = user;
        socket.role = 'user';
      } else if (decoded.role === 'vendor') {
        const vendor = await Vendor.findById(decoded.id).select('-password');
        if (!vendor || vendor.isBlocked) return next(new Error('Authentication error: Partner invalid or blocked'));
        socket.vendor = vendor;
        socket.role = 'vendor';
      } else if (decoded.role === 'admin') {
        // We might not have a specific admin model or just trust the token
        socket.user = { name: 'Admin', email: decoded.email };
        socket.role = 'admin';
      } else {
        return next(new Error('Authentication error: Invalid role'));
      }

      next();
    } catch (err) {
      return next(new Error('Authentication error: Token invalid'));
    }
  });

  io.on('connection', (socket) => {
    console.log(`[Socket] User connected: ${socket.user ? socket.user.name : socket.vendor?.name} (${socket.role}) - Socket ID: ${socket.id}`);

    // 1. Join personal room for direct notifications (e.g., booking status updates, new bookings)
    let personalRoom;
    if (socket.role === 'admin') {
      personalRoom = 'admin';
    } else {
      personalRoom = socket.role === 'user' ? `user_${socket.user._id}` : `vendor_${socket.vendor._id}`;
    }
    
    socket.join(personalRoom);
    console.log(`[Socket] ${socket.id} joined room: ${personalRoom}`);

    // 2. Join specific booking room for chat
    socket.on('join_booking_room', async ({ bookingId }, callback) => {
      console.log(`[Socket] ${socket.id} attempting to join booking room: ${bookingId}`);
      try {
        const booking = await Booking.findById(bookingId);
        if (!booking) {
          if (callback) callback({ success: false, message: 'Booking not found' });
          return;
        }

        // CRITICAL: Authorization Check
        const isAuthorizedUser = socket.role === 'user' && socket.user._id.toString() === booking.user.toString();
        const isAuthorizedVendor = socket.role === 'vendor' && socket.vendor._id.toString() === booking.vendor.toString();

        if (!isAuthorizedUser && !isAuthorizedVendor) {
          if (callback) callback({ success: false, message: 'Forbidden. You are not part of this booking.' });
          return;
        }

        const roomName = `room_booking_${bookingId}`;
        socket.join(roomName);
        if (callback) callback({ success: true, message: `Joined room ${roomName}` });
      } catch (error) {
        if (callback) callback({ success: false, message: 'Server error joining room' });
      }
    });

    // 3. Handle sending messages
    socket.on('send_message', async ({ bookingId, content }, callback) => {
      console.log(`[Socket] ${socket.id} sending message in room ${bookingId}: ${content}`);
      try {
        // We still need to authorize the message sender
        const booking = await Booking.findById(bookingId);
        if (!booking) {
          if (callback) callback({ success: false, message: 'Booking not found' });
          return;
        }

        const isAuthorizedUser = socket.role === 'user' && socket.user._id.toString() === booking.user.toString();
        const isAuthorizedVendor = socket.role === 'vendor' && socket.vendor._id.toString() === booking.vendor.toString();

        if (!isAuthorizedUser && !isAuthorizedVendor) {
          if (callback) callback({ success: false, message: 'Forbidden' });
          return;
        }

        // Create the message in DB
        const message = new Message({
          booking: bookingId,
          senderModel: socket.role === 'user' ? 'User' : 'Vendor',
          sender: socket.role === 'user' ? socket.user._id : socket.vendor._id,
          content
        });
        await message.save();

        // Populate sender name before broadcasting
        await message.populate('sender', 'name');

        // Broadcast to the booking room
        io.to(`room_booking_${bookingId}`).emit('new_message', message);

        if (callback) callback({ success: true });
      } catch (error) {
        if (callback) callback({ success: false, message: 'Failed to send message' });
      }
    });

    // 4. Handle live location updates
    socket.on('vendor_location_update', async ({ bookingId, lat, lng }) => {
      try {
        if (socket.role === 'vendor') {
          // Broadcast to the booking room so user can see it
          io.to(`room_booking_${bookingId}`).emit('vendor_location_update', { bookingId, lat, lng });
        }
      } catch (error) {
        console.error('Error broadcasting vendor location', error);
      }
    });

    socket.on('disconnect', () => {
      // Automatic cleanup handled by socket.io
    });
  });
};

const getIO = () => {
  if (!io) {
    throw new Error('Socket.io not initialized!');
  }
  return io;
};

module.exports = {
  initSocket,
  getIO
};
