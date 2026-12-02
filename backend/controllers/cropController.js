const Crop = require('../models/Crop');

async function listCrops(req, res, next) {
  try {
    const { search, season, category } = req.query;
    const filter = {};
    if (search) {
      filter.name = { $regex: search.trim(), $options: 'i' };
    }
    if (season) {
      filter.seasons = season;
    }
    if (category) {
      filter.category = category;
    }
    const crops = await Crop.find(filter).sort({ name: 1 });
    res.json({ crops });
  } catch (err) {
    next(err);
  }
}

async function getCropById(req, res, next) {
  try {
    const crop = await Crop.findById(req.params.id);
    if (!crop) return res.status(404).json({ message: 'Crop not found.' });
    res.json({ crop });
  } catch (err) {
    next(err);
  }
}

module.exports = { listCrops, getCropById };
