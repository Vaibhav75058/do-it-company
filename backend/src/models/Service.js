const mongoose = require('mongoose');

const serviceSchema = new mongoose.Schema(
  {
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      required: [true, 'Category reference is required']
    },
    name: {
      type: String,
      required: [true, 'Service name is required'],
      trim: true
    },
    image: {
      type: String,
      default: ''
    },
    description: {
      type: String,
      required: [true, 'Service description is required']
    },
    basePrice: {
      type: Number,
      required: [true, 'Base price is required'],
      min: [0, 'Base price cannot be negative']
    },
    duration: {
      type: Number,
      required: [true, 'Duration is required (in minutes)'],
      min: [1, 'Duration must be at least 1 minute']
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model('Service', serviceSchema);
