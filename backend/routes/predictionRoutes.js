const express = require('express');
const { body } = require('express-validator');
const { createPrediction, getHistory, getById } = require('../controllers/predictionController');
const { authenticate } = require('../middleware/auth');
const { handleValidationErrors } = require('../middleware/validate');

const router = express.Router();

router.use(authenticate);

router.post(
  '/',
  [
    body('cropName').trim().notEmpty().withMessage('Crop name is required.'),
    body('state').trim().notEmpty().withMessage('State is required.'),
    body('currentPrice').isFloat({ gt: 0 }).withMessage('Current market price must be greater than 0.'),
  ],
  handleValidationErrors,
  createPrediction
);

router.get('/history', getHistory);
router.get('/:id', getById);

module.exports = router;
