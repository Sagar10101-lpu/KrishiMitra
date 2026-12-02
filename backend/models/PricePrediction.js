const mongoose = require('mongoose');

const forecastPointSchema = new mongoose.Schema(
  {
    day: Number,
    date: String,
    predictedPrice: Number,
    lowerBound: Number,
    upperBound: Number,
  },
  { _id: false }
);

const pricePredictionSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    cropName: { type: String, required: true, trim: true },
    state: { type: String, required: true, trim: true },
    district: { type: String, default: '' },
    mandiName: { type: String, default: '' },
    currentPrice: { type: Number, required: true },
    status: {
      type: String,
      enum: ['available', 'insufficient_data'],
      default: 'available',
    },
    predicted7d: { type: Number, default: null },
    predicted15d: { type: Number, default: null },
    predicted30d: { type: Number, default: null },
    pctChange30d: { type: Number, default: null },
    movement: {
      type: String,
      enum: ['increase', 'decrease', 'stable', 'unavailable'],
      default: 'unavailable',
    },
    confidenceScore: { type: Number, default: null },
    metrics: {
      modelName: String,
      maeInr: Number,
      rmseInr: Number,
      mapePct: Number,
      r2: Number,
      trainingSamples: Number,
      distinctDaysInput: Number,
    },
    recommendedSellingWindow: { type: String, default: '' },
    forecastSeries: { type: [forecastPointSchema], default: [] },
    dataSourceUsed: { type: String, default: 'sample_dataset' },
    message: { type: String, default: '' },
    isEstimate: { type: Boolean, default: true },
    disclaimer: { type: String, default: '' },
  },
  { timestamps: true }
);

pricePredictionSchema.index({ userId: 1, createdAt: -1 });

module.exports = mongoose.model('PricePrediction', pricePredictionSchema);
