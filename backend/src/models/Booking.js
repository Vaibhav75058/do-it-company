const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User reference is required']
    },
    vendor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Vendor',
      required: [true, 'Vendor reference is required (direct booking flow)']
    },
    service: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Service',
      required: [true, 'Service reference is required']
    },
    status: {
      type: String,
      enum: ['pending', 'accepted', 'rejected', 'in_progress', 'completed', 'cancelled'],
      default: 'pending'
    },
    scheduledDateTime: {
      type: Date,
      required: [true, 'Scheduled date and time is required']
    },
    address: {
      street: { type: String, required: [true, 'Street address is required'] },
      city: { type: String, required: [true, 'City is required'] },
      state: { type: String, required: [true, 'State is required'] },
      zipCode: { type: String, required: [true, 'ZIP code is required'] }
    },
    bookingLocation: {
      type: {
        type: String,
        enum: ['Point'],
        default: 'Point'
      },
      coordinates: {
        type: [Number], // [longitude, latitude]
        required: [true, 'Booking location coordinates are required']
      }
    },
    price: {
      type: Number,
      required: [true, 'Booking price is required'],
      min: [0, 'Price cannot be negative']
    },
    paymentStatus: {
      type: String,
      enum: ['pending', 'paid', 'failed', 'refunded'],
      default: 'pending'
    },
    paymentMethod: {
      type: String,
      enum: ['cash', 'online'],
      default: 'cash'
    },
    // Phase 10: OTP Verification fields
    startOtp: { type: String, select: false },
    startOtpExpiry: { type: Date },
    startOtpAttempts: { type: Number, default: 0 },
    completeOtp: { type: String, select: false },
    completeOtpExpiry: { type: Date },
    completeOtpAttempts: { type: Number, default: 0 }
  },
  {
    timestamps: true
  }
);

// Geospatial index for analytics or assignment queries
bookingSchema.index({ bookingLocation: '2dsphere' });

module.exports = mongoose.model('Booking', bookingSchema);
