const express = require('express');
const { getHistoricalTrends, getBestTimeToSell } = require('../controllers/priceController');

const router = express.Router();

router.get('/trends', getHistoricalTrends);
router.get('/best-time-to-sell', getBestTimeToSell);

module.exports = router;
