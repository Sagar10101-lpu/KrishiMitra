const express = require('express');
const { body } = require('express-validator');
const {
  getSavedCrops,
  saveCrop,
  deleteSavedCrop,
  getSavedMandis,
  saveMandiComparison,
  deleteSavedMandi,
} = require('../controllers/savedController');
const { authenticate } = require('../middleware/auth');
const { handleValidationErrors } = require('../middleware/validate');

const router = express.Router();

router.use(authenticate);

router.get('/crops', getSavedCrops);
router.post(
  '/crops',
  [body('cropName').trim().notEmpty().withMessage('Crop name is required.')],
  handleValidationErrors,
  saveCrop
);
router.delete('/crops/:id', deleteSavedCrop);

router.get('/mandis', getSavedMandis);
router.post(
  '/mandis',
  [body('cropName').trim().notEmpty().withMessage('Crop name is required.')],
  handleValidationErrors,
  saveMandiComparison
);
router.delete('/mandis/:id', deleteSavedMandi);

module.exports = router;
