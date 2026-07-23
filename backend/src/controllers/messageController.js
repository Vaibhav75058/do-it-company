const Message = require('../models/Message');
const Booking = require('../models/Booking');

// @desc    Get chat messages for a specific booking
// @route   GET /api/messages/:bookingId
// @access  Private (User or Vendor of the booking)
const getMessages = async (req, res) => {
  try {
    const bookingId = req.params.bookingId;
    const booking = await Booking.findById(bookingId);

    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    // CRITICAL SECURITY: Only the user or vendor of the booking can view messages
    const isAuthorizedUser = req.user && req.userId === booking.user.toString();
    const isAuthorizedVendor = req.vendor && req.vendor._id.toString() === booking.vendor.toString();

    if (!isAuthorizedUser && !isAuthorizedVendor) {
      return res.status(403).json({ success: false, message: 'Forbidden. You are not a participant in this booking.' });
    }

    const messages = await Message.find({ booking: bookingId })
      .populate('sender', 'name')
      .sort({ createdAt: 1 }); // Oldest first

    res.status(200).json({ success: true, count: messages.length, data: messages });
  } catch (error) {
    console.error('Get messages error:', error.message);
    res.status(500).json({ success: false, message: 'Server error fetching messages' });
  }
};

module.exports = {
  getMessages
};
