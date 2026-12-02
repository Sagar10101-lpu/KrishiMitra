const path = require('path');
const dotenv = require('dotenv');

// Load .env from backend/ or workspace root if present
dotenv.config({ path: path.resolve(__dirname, '../.env') });
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

module.exports = {
  port: Number(process.env.PORT || 5000),
  nodeEnv: process.env.NODE_ENV || 'development',
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  mongoUri: process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/krishimitra',
  allowMemoryDbFallback: String(process.env.ALLOW_MEMORY_DB_FALLBACK || 'true').toLowerCase() === 'true',
  jwtSecret: process.env.JWT_SECRET || 'krishimitra_dev_secret_change_in_production_2026',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  mlServiceUrl: (process.env.ML_SERVICE_URL || 'http://127.0.0.1:8000').replace(/\/$/, ''),
  dataGovApiKey: process.env.DATA_GOV_API_KEY || '',
  dataGovResourceId: process.env.DATA_GOV_AGMARKNET_RESOURCE_ID || '9ef84268-d588-465a-a308-a864a43d0070',
  openWeatherApiKey: process.env.OPENWEATHER_API_KEY || '',
};
