const CropRecommendation = require('../models/CropRecommendation');
const mlService = require('../services/mlService');

async function createRecommendation(req, res, next) {
  try {
    const payload = {
      state: req.body.state,
      district: req.body.district,
      soilType: req.body.soilType,
      season: req.body.season,
      landArea: Number(req.body.landArea),
      ph: Number(req.body.ph),
      nitrogen: Number(req.body.nitrogen),
      phosphorus: Number(req.body.phosphorus),
      potassium: Number(req.body.potassium),
      rainfall: Number(req.body.rainfall),
      temperature: Number(req.body.temperature),
    };

    const mlResult = await mlService.getCropRecommendations(payload);

    const mappedRecommendations = (mlResult.recommendations || []).map((item) => ({
      cropName: item.crop_name,
      suitabilityScore: item.suitability_score,
      expectedSeason: item.expected_season,
      estimatedDuration: item.estimated_duration,
      waterRequirement: item.water_requirement,
      estimatedYield: item.estimated_yield,
      reasons: item.reasons || [],
      summary: item.summary || '',
    }));

    const record = await CropRecommendation.create({
      userId: req.user._id,
      inputs: payload,
      recommendations: mappedRecommendations,
      modelInfo: {
        modelName: mlResult.model_info?.model_name || 'RandomForestClassifier',
        holdoutAccuracy: mlResult.model_info?.holdout_accuracy || null,
        isEstimate: true,
      },
      disclaimer: mlResult.disclaimer,
    });

    res.status(201).json({
      recommendation: record,
      regionMapped: mlResult.region_mapped,
    });
  } catch (err) {
    next(err);
  }
}

async function getHistory(req, res, next) {
  try {
    const records = await CropRecommendation.find({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .limit(20);
    res.json({ history: records });
  } catch (err) {
    next(err);
  }
}

async function getById(req, res, next) {
  try {
    const record = await CropRecommendation.findOne({
      _id: req.params.id,
      userId: req.user._id,
    });
    if (!record) return res.status(404).json({ message: 'Recommendation record not found.' });
    res.json({ recommendation: record });
  } catch (err) {
    next(err);
  }
}

module.exports = { createRecommendation, getHistory, getById };
