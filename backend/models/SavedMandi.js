const mongoose = require('mongoose');

const comparedMandiItemSchema = new mongoose.Schema(
  {
    mandiName: { type: String, required: true },
    state: { type: String, default: '' },
    district: { type: String, default: '' },
    minPrice: { type: Number, default: 0 },
    maxPrice: { type: Number, default: 0 },
    modalPrice: { type: Number, required: true },
    arrivalDate: { type: String, default: '' },
    source: { type: String, default: 'sample_dataset' },
  },
  { _id: false }
);

const savedMandiSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: { type: String, required: true, trim: true },
    cropName: { type: String, required: true, trim: true },
    state: { type: String, default: '' },
    district: { type: String, default: '' },
    mandis: { type: [comparedMandiItemSchema], default: [] },
    notes: { type: String, default: '', maxlength: 500 },
  },
  { timestamps: true }
);

savedMandiSchema.index({ userId: 1, createdAt: -1 });

module.exports = mongoose.model('SavedMandi', savedMandiSchema);
