const express = require('express');
const { findNearbyMandis } = require('../controllers/nearbyMandiController');

const router = express.Router();

router.get('/', findNearbyMandis);

module.exports = router;
