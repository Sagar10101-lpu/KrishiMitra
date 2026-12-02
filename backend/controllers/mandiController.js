const MandiPrice = require('../models/MandiPrice');
const Mandi = require('../models/Mandi');
const agmarknetService = require('../services/agmarknetService');

async function getMandiPrices(req, res, next) {
  try {
    const { search, state, district, mandi, sort = 'latest', limit = 60 } = req.query;
    const result = await agmarknetService.queryMandiPrices({
      search,
      state,
      district,
      mandi,
      sort,
      limit: Math.min(Number(limit) || 60, 200),
    });

    res.json(result);
  } catch (err) {
    next(err);
  }
}

async function getFilterOptions(req, res, next) {
  try {
    const [states, commodities, mandis] = await Promise.all([
      MandiPrice.distinct('state'),
      MandiPrice.distinct('commodity'),
      Mandi.find({ isActive: true }).select('name state district pinCode').sort({ state: 1, name: 1 }),
    ]);

    // Build state -> districts map
    const districtDocs = await MandiPrice.aggregate([
      { $group: { _id: { state: '$state', district: '$district' } } },
      { $sort: { '_id.state': 1, '_id.district': 1 } },
    ]);

    const districtsByState = {};
    for (const d of districtDocs) {
      const st = d._id.state;
      if (!districtsByState[st]) districtsByState[st] = [];
      districtsByState[st].push(d._id.district);
    }

    res.json({
      states: states.sort(),
      commodities: commodities.sort(),
      districtsByState,
      mandis,
    });
  } catch (err) {
    next(err);
  }
}

module.exports = { getMandiPrices, getFilterOptions };
