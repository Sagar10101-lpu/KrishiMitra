const mongoose = require('mongoose');

const mandiSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    code: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    state: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    district: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    address: {
      type: String,
      required: true,
      trim: true,
    },
    pinCode: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    contactPhone: {
      type: String,
      default: 'Not available',
    },
    contactEmail: {
      type: String,
      default: '',
    },
    latitude: {
      type: Number,
      required: true,
    },
    longitude: {
      type: Number,
      required: true,
    },
    operatingHours: {
      type: String,
      default: '06:00 AM – 06:00 PM (Mon–Sat)',
    },
    majorCommodities: {
      type: [String],
      default: [],
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

mandiSchema.index({ state: 1, district: 1 });

module.exports = mongoose.model('Mandi', mandiSchema);
