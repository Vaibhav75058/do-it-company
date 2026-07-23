const ContactMessage = require('../models/ContactMessage');

// @desc    Submit a new contact message
// @route   POST /api/contact
// @access  Public
exports.createContactMessage = async (req, res) => {
  try {
    const { name, email, phone, subject, message } = req.body;

    if (!name || !email || !message) {
      return res.status(400).json({
        success: false,
        message: 'Please provide name, email, and message.'
      });
    }

    const newMessage = await ContactMessage.create({
      name,
      email,
      phone,
      subject: subject || 'General Support Inquiry',
      message
    });

    res.status(201).json({
      success: true,
      message: 'Your message has been sent successfully! Our team will contact you shortly.',
      data: newMessage
    });
  } catch (error) {
    console.error('Contact message submit error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while submitting message.'
    });
  }
};

// @desc    Get all contact messages (Admin)
// @route   GET /api/contact/admin
// @access  Admin
exports.getAllContactMessages = async (req, res) => {
  try {
    const messages = await ContactMessage.find().sort({ createdAt: -1 });
    const unreadCount = await ContactMessage.countDocuments({ status: 'unread' });

    res.status(200).json({
      success: true,
      unreadCount,
      data: messages
    });
  } catch (error) {
    console.error('Fetch contact messages error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching contact messages.'
    });
  }
};

// @desc    Mark contact message as read (Admin)
// @route   PATCH /api/contact/admin/:id/read
// @access  Admin
exports.markContactMessageRead = async (req, res) => {
  try {
    const message = await ContactMessage.findByIdAndUpdate(
      req.params.id,
      { status: 'read' },
      { new: true }
    );

    if (!message) {
      return res.status(404).json({
        success: false,
        message: 'Contact message not found.'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Message marked as read.',
      data: message
    });
  } catch (error) {
    console.error('Mark message read error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while updating message status.'
    });
  }
};

// @desc    Delete a contact message (Admin)
// @route   DELETE /api/contact/admin/:id
// @access  Admin
exports.deleteContactMessage = async (req, res) => {
  try {
    const message = await ContactMessage.findByIdAndDelete(req.params.id);

    if (!message) {
      return res.status(404).json({
        success: false,
        message: 'Contact message not found.'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Message deleted successfully.'
    });
  } catch (error) {
    console.error('Delete contact message error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while deleting message.'
    });
  }
};
