const User = require('../models/User');
const SavedCrop = require('../models/SavedCrop');
const SavedMandi = require('../models/SavedMandi');
const CropRecommendation = require('../models/CropRecommendation');
const PricePrediction = require('../models/PricePrediction');
const MandiPrice = require('../models/MandiPrice');
const Mandi = require('../models/Mandi');

async function getProfile(req, res) {
  res.json({ user: req.user.toSafeObject() });
}

async function updateProfile(req, res, next) {
  try {
    const allowedFields = [
      'fullName',
      'mobileNumber',
      'state',
      'district',
      'village',
      'pinCode',
      'landAreaAcres',
      'primarySoilType',
    ];
    const updates = {};
    for (const key of allowedFields) {
      if (req.body[key] !== undefined) {
        updates[key] = req.body[key];
      }
    }

    const updated = await User.findByIdAndUpdate(req.user._id, updates, {
      new: true,
      runValidators: true,
    });

    res.json({
      message: 'Profile updated successfully.',
      user: updated.toSafeObject(),
    });
  } catch (err) {
    next(err);
  }
}

async function changePassword(req, res, next) {
  try {
    const { currentPassword, newPassword } = req.body;
    const user = await User.findById(req.user._id).select('+password');
    const isMatch = await user.comparePassword(currentPassword);
    if (!isMatch) {
      return res.status(400).json({ message: 'Current password is incorrect.' });
    }
    user.password = newPassword;
    await user.save();
    res.json({ message: 'Password updated successfully.' });
  } catch (err) {
    next(err);
  }
}

async function getDashboardSummary(req, res, next) {
  try {
    const userId = req.user._id;
    const [
      savedCropsCount,
      savedMandisCount,
      recentRecs,
      recentPreds,
      savedCrops,
      stateMandis,
    ] = await Promise.all([
      SavedCrop.countDocuments({ userId }),
      SavedMandi.countDocuments({ userId }),
      CropRecommendation.find({ userId }).sort({ createdAt: -1 }).limit(3),
      PricePrediction.find({ userId }).sort({ createdAt: -1 }).limit(3),
      SavedCrop.find({ userId }).sort({ createdAt: -1 }).limit(5),
      Mandi.find({ state: req.user.state }).limit(4),
    ]);

    // Fallback nearby mandis if none in exact user state
    const nearbyMandis = stateMandis.length
      ? stateMandis
      : await Mandi.find().limit(4);

    // Latest mandi price snapshot (prefer user's state)
    let latestPrices = await MandiPrice.aggregate([
      { $match: { state: req.user.state } },
      { $sort: { arrivalDate: -1 } },
      {
        $group: {
          _id: { commodity: '$commodity', mandiName: '$mandiName' },
          doc: { $first: '$$ROOT' },
        },
      },
      { $replaceRoot: { newRoot: '$doc' } },
      { $sort: { arrivalDate: -1 } },
      { $limit: 5 },
    ]);

    if (!latestPrices.length) {
      latestPrices = await MandiPrice.aggregate([
        { $sort: { arrivalDate: -1 } },
        {
          $group: {
            _id: { commodity: '$commodity', mandiName: '$mandiName' },
            doc: { $first: '$$ROOT' },
          },
        },
        { $replaceRoot: { newRoot: '$doc' } },
        { $sort: { arrivalDate: -1 } },
        { $limit: 5 },
      ]);
    }

    // 30-day trend chart for the primary commodity shown in latestPrices
    const primaryCommodity = latestPrices[0]?.commodity || 'Wheat';
    const since = new Date();
    since.setDate(since.getDate() - 30);

    const trendDocs = await MandiPrice.aggregate([
      {
        $match: {
          commodity: primaryCommodity,
          arrivalDate: { $gte: since },
        },
      },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$arrivalDate' } },
          avgModal: { $avg: '$modalPrice' },
          minPrice: { $min: '$minPrice' },
          maxPrice: { $max: '$maxPrice' },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    const priceTrend = trendDocs.map((d) => ({
      date: d._id,
      modalPrice: Math.round(d.avgModal),
      minPrice: Math.round(d.minPrice),
      maxPrice: Math.round(d.maxPrice),
    }));

    const recentActivity = [
      ...recentRecs.map((r) => ({
        id: r._id,
        type: 'recommendation',
        title: `Crop Recommendation (${r.inputs.season}, ${r.inputs.soilType} soil)`,
        detail: `Top match: ${r.recommendations[0]?.cropName || 'N/A'}`,
        createdAt: r.createdAt,
      })),
      ...recentPreds.map((p) => ({
        id: p._id,
        type: 'prediction',
        title: `Price Forecast for ${p.cropName}`,
        detail:
          p.status === 'available'
            ? `30-day est: ₹${p.predicted30d}/qtl (${p.movement})`
            : 'Insufficient historical data',
        createdAt: p.createdAt,
      })),
    ]
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, 6);

    res.json({
      profile: req.user.toSafeObject(),
      stats: {
        savedCropsCount,
        savedMandisCount,
        recommendationsCount: await CropRecommendation.countDocuments({ userId }),
        predictionsCount: await PricePrediction.countDocuments({ userId }),
      },
      latestRecommendedCrops: recentRecs[0]?.recommendations || [],
      savedCrops,
      latestPrices,
      nearbyMandis,
      trendCommodity: primaryCommodity,
      priceTrend,
      recentActivity,
      dataNotice: 'Mandi prices & trends shown from sample dataset unless live Agmarknet API key is configured.',
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getProfile,
  updateProfile,
  changePassword,
  getDashboardSummary,
};
