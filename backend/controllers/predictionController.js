const MandiPrice = require('../models/MandiPrice');
const PricePrediction = require('../models/PricePrediction');
const mlService = require('../services/mlService');

async function createPrediction(req, res, next) {
  try {
    const { cropName, state, district = '', mandiName = '', currentPrice, historicalPrices } = req.body;

    // Use passed historicalPrices if user provided custom records, otherwise pull from MongoDB
    let series = Array.isArray(historicalPrices) && historicalPrices.length > 0 ? historicalPrices : null;
    let dataSourceUsed = 'user_supplied';

    if (!series) {
      const query = { commodity: cropName };
      if (state) query.state = state;
      if (district) query.district = district;
      if (mandiName) query.mandiName = mandiName;

      let docs = await MandiPrice.find(query).sort({ arrivalDate: 1 }).lean();
      // If mandi filter was too narrow, try state + commodity
      if (docs.length < 30 && mandiName) {
        docs = await MandiPrice.find({ commodity: cropName, ...(state ? { state } : {}) })
          .sort({ arrivalDate: 1 })
          .lean();
      }

      dataSourceUsed = docs[0]?.source || 'sample_dataset';

      // Aggregate by date in case multiple mandis returned
      const byDate = new Map();
      for (const d of docs) {
        const key = new Date(d.arrivalDate).toISOString().slice(0, 10);
        if (!byDate.has(key)) byDate.set(key, []);
        byDate.get(key).push(d.modalPrice);
      }

      series = Array.from(byDate.entries())
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([date, vals]) => ({
          date,
          modalPrice: Math.round((vals.reduce((x, y) => x + y, 0) / vals.length) * 100) / 100,
        }));
    }

    const mlResult = await mlService.getPricePrediction({
      cropName,
      state,
      district,
      mandiName,
      currentPrice: Number(currentPrice),
      historicalPrices: series,
    });

    const isAvailable = mlResult.status === 'available';

    const savedRecord = await PricePrediction.create({
      userId: req.user._id,
      cropName,
      state,
      district,
      mandiName,
      currentPrice: Number(currentPrice),
      status: isAvailable ? 'available' : 'insufficient_data',
      predicted7d: isAvailable ? mlResult.predicted_7d : null,
      predicted15d: isAvailable ? mlResult.predicted_15d : null,
      predicted30d: isAvailable ? mlResult.predicted_30d : null,
      pctChange30d: isAvailable ? mlResult.pct_change_30d : null,
      movement: isAvailable ? mlResult.movement : 'unavailable',
      confidenceScore: isAvailable ? mlResult.confidence_score : null,
      metrics: isAvailable
        ? {
            modelName: mlResult.metrics?.model_name,
            maeInr: mlResult.metrics?.mae_inr,
            rmseInr: mlResult.metrics?.rmse_inr,
            mapePct: mlResult.metrics?.mape_pct,
            r2: mlResult.metrics?.r2,
            trainingSamples: mlResult.metrics?.training_samples,
            distinctDaysInput: mlResult.metrics?.distinct_days_input,
          }
        : undefined,
      recommendedSellingWindow: mlResult.recommended_selling_window || '',
      forecastSeries: isAvailable
        ? (mlResult.forecast_series || []).map((f) => ({
            day: f.day,
            date: f.date,
            predictedPrice: f.predicted_price,
            lowerBound: f.lower_bound,
            upperBound: f.upper_bound,
          }))
        : [],
      dataSourceUsed,
      message: mlResult.message || '',
      isEstimate: true,
      disclaimer: mlResult.disclaimer || 'Predictions are statistical estimates, not financial guarantees.',
    });

    res.status(201).json({
      prediction: savedRecord,
      historicalSeries: series.slice(-60),
    });
  } catch (err) {
    next(err);
  }
}

async function getHistory(req, res, next) {
  try {
    const history = await PricePrediction.find({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .limit(20);
    res.json({ history });
  } catch (err) {
    next(err);
  }
}

async function getById(req, res, next) {
  try {
    const record = await PricePrediction.findOne({ _id: req.params.id, userId: req.user._id });
    if (!record) return res.status(404).json({ message: 'Prediction record not found.' });
    res.json({ prediction: record });
  } catch (err) {
    next(err);
  }
}

module.exports = { createPrediction, getHistory, getById };
