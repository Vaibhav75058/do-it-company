const mongoose = require('mongoose');

const categorySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Category name is required'],
      unique: true,
      trim: true
    },
    description: {
      type: String,
      required: [true, 'Category description is required']
    },
    commissionPercent: {
      type: Number,
      required: [true, 'Commission percentage is required'],
      min: [0, 'Commission cannot be negative'],
      max: [100, 'Commission cannot exceed 100%']
    },
    icon: {
      type: String,
      default: 'Sparkles'
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model('Category', categorySchema);
