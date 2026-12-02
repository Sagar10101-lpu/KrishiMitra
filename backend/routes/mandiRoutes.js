const express = require('express');
const { getMandiPrices, getFilterOptions } = require('../controllers/mandiController');

const router = express.Router();

router.get('/prices', getMandiPrices);
router.get('/filters', getFilterOptions);

module.exports = router;
