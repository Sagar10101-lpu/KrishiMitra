const mongoose = require('mongoose');

const savedCropSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    cropName: { type: String, required: true, trim: true },
    suitabilityScore: { type: Number, default: null },
    expectedSeason: { type: String, default: '' },
    estimatedDuration: { type: String, default: '' },
    waterRequirement: { type: String, default: '' },
    estimatedYield: { type: String, default: '' },
    notes: { type: String, default: '', maxlength: 500 },
    recommendationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'CropRecommendation',
      default: null,
    },
  },
  { timestamps: true }
);

savedCropSchema.index({ userId: 1, cropName: 1 }, { unique: true });

module.exports = mongoose.model('SavedCrop', savedCropSchema);
