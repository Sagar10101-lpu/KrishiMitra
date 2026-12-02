const express = require('express');
const { listCrops, getCropById } = require('../controllers/cropController');

const router = express.Router();

router.get('/', listCrops);
router.get('/:id', getCropById);

module.exports = router;
