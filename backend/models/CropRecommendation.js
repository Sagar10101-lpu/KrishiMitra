const mongoose = require('mongoose');

const recommendedItemSchema = new mongoose.Schema(
  {
    cropName: { type: String, required: true },
    suitabilityScore: { type: Number, required: true },
    expectedSeason: { type: String, required: true },
    estimatedDuration: { type: String, required: true },
    waterRequirement: { type: String, required: true },
    estimatedYield: { type: String, required: true },
    reasons: { type: [String], default: [] },
    summary: { type: String, default: '' },
  },
  { _id: false }
);

const cropRecommendationSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    inputs: {
      state: { type: String, required: true },
      district: { type: String, required: true },
      soilType: { type: String, required: true },
      season: { type: String, required: true },
      landArea: { type: Number, required: true },
      ph: { type: Number, required: true },
      nitrogen: { type: Number, required: true },
      phosphorus: { type: Number, required: true },
      potassium: { type: Number, required: true },
      rainfall: { type: Number, required: true },
      temperature: { type: Number, required: true },
    },
    recommendations: {
      type: [recommendedItemSchema],
      default: [],
    },
    modelInfo: {
      modelName: String,
      holdoutAccuracy: Number,
      isEstimate: { type: Boolean, default: true },
    },
    disclaimer: {
      type: String,
      default: 'ML estimates based on generalized agronomic datasets; not guaranteed.',
    },
  },
  { timestamps: true }
);

cropRecommendationSchema.index({ userId: 1, createdAt: -1 });

module.exports = mongoose.model('CropRecommendation', cropRecommendationSchema);
