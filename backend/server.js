const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');

const env = require('./config/env');
const { connectDatabase, getDbStatus } = require('./config/db');
const { seedDatabase } = require('./scripts/seedData');
const { notFoundHandler, errorHandler } = require('./middleware/errorHandler');
const mlService = require('./services/mlService');

const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const cropRoutes = require('./routes/cropRoutes');
const recommendationRoutes = require('./routes/recommendationRoutes');
const mandiRoutes = require('./routes/mandiRoutes');
const priceRoutes = require('./routes/priceRoutes');
const predictionRoutes = require('./routes/predictionRoutes');
const nearbyMandiRoutes = require('./routes/nearbyMandiRoutes');
const savedRoutes = require('./routes/savedRoutes');
const adminRoutes = require('./routes/adminRoutes');

const app = express();

app.use(helmet());
app.use(
  cors({
    origin: [env.clientUrl, 'http://localhost:5173', 'http://127.0.0.1:5173'],
    credentials: true,
  })
);
app.use(express.json({ limit: '1mb' }));
app.use(morgan('dev'));

// Health Check
app.get('/api/health', async (req, res) => {
  const mlStatus = await mlService.checkMlHealth();
  res.json({
    status: 'ok',
    service: 'KrishiMitra API',
    database: getDbStatus(),
    mlService: mlStatus,
    agmarknetLiveConfigured: Boolean(env.dataGovApiKey),
  });
});

// Mount API Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/crops', cropRoutes);
app.use('/api/recommendations', recommendationRoutes);
app.use('/api/mandi', mandiRoutes);
app.use('/api/prices', priceRoutes);
app.use('/api/predictions', predictionRoutes);
app.use('/api/nearby-mandis', nearbyMandiRoutes);
app.use('/api/saved', savedRoutes);
app.use('/api/admin', adminRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

async function startServer() {
  const dbInfo = await connectDatabase();
  // Auto-seed if DB is empty (e.g. first run or in-memory fallback)
  const seedResult = await seedDatabase({ force: false });
  if (!seedResult.skipped) {
    console.log(`[Server] Auto-seeded initial data (${dbInfo.mode}):`, seedResult);
  }

  return app.listen(env.port, () => {
    console.log(`[Server] KrishiMitra Backend running on http://localhost:${env.port}`);
  });
}

if (require.main === module) {
  startServer().catch((err) => {
    console.error('[Server] Fatal startup error:', err);
    process.exit(1);
  });
}

module.exports = { app, startServer };
