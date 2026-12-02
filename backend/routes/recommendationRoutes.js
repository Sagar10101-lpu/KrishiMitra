const express = require('express');
const { body } = require('express-validator');
const { createRecommendation, getHistory, getById } = require('../controllers/recommendationController');
const { authenticate } = require('../middleware/auth');
const { handleValidationErrors } = require('../middleware/validate');

const router = express.Router();

router.use(authenticate);

router.post(
  '/',
  [
    body('state').trim().notEmpty().withMessage('State is required.'),
    body('district').trim().notEmpty().withMessage('District is required.'),
    body('soilType').isIn(['Alluvial', 'Black', 'Red', 'Laterite', 'Sandy', 'Clay']).withMessage('Invalid soil type.'),
    body('season').isIn(['Kharif', 'Rabi', 'Zaid']).withMessage('Invalid season.'),
    body('landArea').isFloat({ gt: 0, max: 5000 }).withMessage('Land area must be > 0.'),
    body('ph').isFloat({ min: 3.0, max: 10.5 }).withMessage('Soil pH must be between 3.0 and 10.5.'),
    body('nitrogen').isFloat({ min: 0, max: 500 }).withMessage('Nitrogen must be between 0 and 500.'),
    body('phosphorus').isFloat({ min: 0, max: 500 }).withMessage('Phosphorus must be between 0 and 500.'),
    body('potassium').isFloat({ min: 0, max: 500 }).withMessage('Potassium must be between 0 and 500.'),
    body('rainfall').isFloat({ min: 0, max: 5000 }).withMessage('Rainfall must be between 0 and 5000 mm.'),
    body('temperature').isFloat({ min: -5, max: 55 }).withMessage('Temperature must be between -5 and 55 °C.'),
  ],
  handleValidationErrors,
  createRecommendation
);

router.get('/history', getHistory);
router.get('/:id', getById);

module.exports = router;
