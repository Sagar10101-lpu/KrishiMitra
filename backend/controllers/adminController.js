const User = require('../models/User');
const Crop = require('../models/Crop');
const Mandi = require('../models/Mandi');
const MandiPrice = require('../models/MandiPrice');
const CropRecommendation = require('../models/CropRecommendation');
const PricePrediction = require('../models/PricePrediction');
const SavedCrop = require('../models/SavedCrop');
const { getDbStatus } = require('../config/db');
const env = require('../config/env');
const mlService = require('../services/mlService');

async function getStats(req, res, next) {
  try {
    const [
      farmersCount,
      adminsCount,
      cropsCount,
      mandisCount,
      mandiPricesCount,
      recommendationsCount,
      predictionsCount,
      savedCropsCount,
    ] = await Promise.all([
      User.countDocuments({ role: 'farmer' }),
      User.countDocuments({ role: 'admin' }),
      Crop.countDocuments(),
      Mandi.countDocuments(),
      MandiPrice.countDocuments(),
      CropRecommendation.countDocuments(),
      PricePrediction.countDocuments(),
      SavedCrop.countDocuments(),
    ]);

    res.json({
      stats: {
        farmersCount,
        adminsCount,
        cropsCount,
        mandisCount,
        mandiPricesCount,
        recommendationsCount,
        predictionsCount,
        savedCropsCount,
      },
    });
  } catch (err) {
    next(err);
  }
}

async function getFarmers(req, res, next) {
  try {
    const farmers = await User.find().select('-password').sort({ createdAt: -1 }).limit(100);
    res.json({ farmers });
  } catch (err) {
    next(err);
  }
}

async function getCrops(req, res, next) {
  try {
    const crops = await Crop.find().sort({ name: 1 });
    res.json({ crops });
  } catch (err) {
    next(err);
  }
}

async function createCrop(req, res, next) {
  try {
    const crop = await Crop.create(req.body);
    res.status(201).json({ message: 'Crop created.', crop });
  } catch (err) {
    next(err);
  }
}

async function updateCrop(req, res, next) {
  try {
    const crop = await Crop.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!crop) return res.status(404).json({ message: 'Crop not found.' });
    res.json({ message: 'Crop updated.', crop });
  } catch (err) {
    next(err);
  }
}

async function deleteCrop(req, res, next) {
  try {
    const crop = await Crop.findByIdAndDelete(req.params.id);
    if (!crop) return res.status(404).json({ message: 'Crop not found.' });
    res.json({ message: 'Crop deleted.' });
  } catch (err) {
    next(err);
  }
}

async function getMandis(req, res, next) {
  try {
    const mandis = await Mandi.find().sort({ state: 1, name: 1 });
    res.json({ mandis });
  } catch (err) {
    next(err);
  }
}

async function createMandi(req, res, next) {
  try {
    const mandi = await Mandi.create(req.body);
    res.status(201).json({ message: 'Mandi created.', mandi });
  } catch (err) {
    next(err);
  }
}

async function getRecentMandiPrices(req, res, next) {
  try {
    const prices = await MandiPrice.find().sort({ arrivalDate: -1, createdAt: -1 }).limit(50);
    res.json({ prices });
  } catch (err) {
    next(err);
  }
}

async function createMandiPrice(req, res, next) {
  try {
    const { commodity, mandiName, state, district, variety, minPrice, maxPrice, modalPrice, arrivalDate } = req.body;
    const entry = await MandiPrice.create({
      commodity,
      mandiName,
      state,
      district,
      variety: variety || 'FAQ / Standard',
      minPrice: Number(minPrice),
      maxPrice: Number(maxPrice),
      modalPrice: Number(modalPrice),
      arrivalDate: arrivalDate ? new Date(arrivalDate) : new Date(),
      source: 'admin_manual',
      isSample: true,
    });
    res.status(201).json({ message: 'Sample mandi price added.', price: entry });
  } catch (err) {
    next(err);
  }
}

async function deleteMandiPrice(req, res, next) {
  try {
    const deleted = await MandiPrice.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: 'Price entry not found.' });
    res.json({ message: 'Price entry deleted.' });
  } catch (err) {
    next(err);
  }
}

async function getSystemStatus(req, res, next) {
  try {
    const mlStatus = await mlService.checkMlHealth();
    res.json({
      backend: {
        status: 'online',
        uptimeSeconds: Math.round(process.uptime()),
        environment: env.nodeEnv,
      },
      database: getDbStatus(),
      mlService: mlStatus,
      externalApis: {
        agmarknetConfigured: Boolean(env.dataGovApiKey),
        openWeatherConfigured: Boolean(env.openWeatherApiKey),
      },
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getStats,
  getFarmers,
  getCrops,
  createCrop,
  updateCrop,
  deleteCrop,
  getMandis,
  createMandi,
  getRecentMandiPrices,
  createMandiPrice,
  deleteMandiPrice,
  getSystemStatus,
};
