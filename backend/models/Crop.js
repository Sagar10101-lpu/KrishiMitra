const mongoose = require('mongoose');

const cropSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      index: true,
    },
    hindiName: {
      type: String,
      trim: true,
      default: '',
    },
    category: {
      type: String,
      enum: ['Cereal', 'Pulse', 'Oilseed', 'Cash Crop', 'Vegetable', 'Spice', 'Millet'],
      required: true,
      index: true,
    },
    seasons: {
      type: [String],
      enum: ['Kharif', 'Rabi', 'Zaid'],
      required: true,
    },
    suitableSoils: {
      type: [String],
      enum: ['Alluvial', 'Black', 'Red', 'Laterite', 'Sandy', 'Clay'],
      required: true,
    },
    waterRequirement: {
      type: String,
      enum: ['Low', 'Low-Medium', 'Medium', 'High'],
      required: true,
    },
    durationDaysMin: { type: Number, required: true },
    durationDaysMax: { type: Number, required: true },
    estimatedYieldPerAcre: { type: String, required: true },
    optimalPhRange: {
      min: Number,
      max: Number,
    },
    optimalTempRange: {
      min: Number,
      max: Number,
    },
    optimalRainfallRange: {
      min: Number,
      max: Number,
    },
    mspInrPerQuintal: {
      type: Number,
      default: null,
    },
    description: {
      type: String,
      default: '',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Crop', cropSchema);
