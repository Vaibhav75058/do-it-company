const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema(
  {
    recipient: {
      type: mongoose.Schema.Types.ObjectId,
      required: [true, 'Recipient reference is required'],
      refPath: 'recipientType'
    },
    recipientType: {
      type: String,
      required: [true, 'Recipient type is required'],
      enum: ['User', 'Vendor', 'Admin']
    },
    type: {
      type: String,
      required: [true, 'Notification type is required'],
      enum: ['booking_request', 'booking_status', 'chat_message', 'system']
    },
    message: {
      type: String,
      required: [true, 'Notification message is required'],
      trim: true
    },
    readStatus: {
      type: Boolean,
      default: false
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model('Notification', notificationSchema);
