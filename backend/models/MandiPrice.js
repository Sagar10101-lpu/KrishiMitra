const mongoose = require('mongoose');

const mandiPriceSchema = new mongoose.Schema(
  {
    commodity: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    mandiName: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    mandiRef: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Mandi',
      default: null,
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
    variety: {
      type: String,
      default: 'FAQ / Standard',
    },
    minPrice: {
      type: Number,
      required: true,
      min: 0,
    },
    maxPrice: {
      type: Number,
      required: true,
      min: 0,
    },
    modalPrice: {
      type: Number,
      required: true,
      min: 0,
    },
    unit: {
      type: String,
      default: 'INR/Quintal',
    },
    arrivalDate: {
      type: Date,
      required: true,
      index: true,
    },
    source: {
      type: String,
      enum: ['agmarknet_live', 'sample_dataset', 'admin_manual'],
      default: 'sample_dataset',
      index: true,
    },
    isSample: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

mandiPriceSchema.index({ commodity: 1, state: 1, district: 1, arrivalDate: -1 });
mandiPriceSchema.index({ commodity: 1, mandiName: 1, arrivalDate: -1 });

module.exports = mongoose.model('MandiPrice', mandiPriceSchema);
