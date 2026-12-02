const axios = require('axios');
const env = require('../config/env');

const mlClient = axios.create({
  baseURL: env.mlServiceUrl,
  timeout: 15000,
});

async function checkMlHealth() {
  try {
    const { data } = await mlClient.get('/health');
    return { available: true, ...data };
  } catch (err) {
    return {
      available: false,
      status: 'unreachable',
      error: err.message,
    };
  }
}

async function getCropRecommendations(payload) {
  try {
    const { data } = await mlClient.post('/recommend-crop', {
      state: payload.state,
      district: payload.district,
      soil_type: payload.soilType,
      season: payload.season,
      land_area: Number(payload.landArea),
      ph: Number(payload.ph),
      nitrogen: Number(payload.nitrogen),
      phosphorus: Number(payload.phosphorus),
      potassium: Number(payload.potassium),
      rainfall: Number(payload.rainfall),
      temperature: Number(payload.temperature),
    });
    return data;
  } catch (err) {
    const detail = err.response?.data?.detail || err.message;
    const error = new Error(`ML Crop Recommendation service error: ${detail}`);
    error.statusCode = err.response?.status || 503;
    throw error;
  }
}

async function getPricePrediction(payload) {
  try {
    const { data } = await mlClient.post('/predict-price', {
      crop_name: payload.cropName,
      state: payload.state,
      district: payload.district || '',
      mandi_name: payload.mandiName || '',
      current_price: Number(payload.currentPrice),
      historical_prices: payload.historicalPrices.map((p) => ({
        date: p.date,
        modal_price: Number(p.modalPrice),
      })),
    });
    return data;
  } catch (err) {
    const detail = err.response?.data?.detail || err.message;
    const error = new Error(`ML Price Prediction service error: ${detail}`);
    error.statusCode = err.response?.status || 503;
    throw error;
  }
}

module.exports = {
  checkMlHealth,
  getCropRecommendations,
  getPricePrediction,
};
