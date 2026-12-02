const express = require('express');
const { body } = require('express-validator');
const {
  getStats,
  getFarmers,
  getCrops,
  createCrop,
  updateCrop,
  deleteCrop,
  getMandis,
  createMandi,
  getRecentMandiPrices,
  createMandiPrice,
  deleteMandiPrice,
  getSystemStatus,
} = require('../controllers/adminController');
const { authenticate, requireRole } = require('../middleware/auth');
const { handleValidationErrors } = require('../middleware/validate');

const router = express.Router();

router.use(authenticate, requireRole('admin'));

router.get('/stats', getStats);
router.get('/farmers', getFarmers);
router.get('/system-status', getSystemStatus);

router.get('/crops', getCrops);
router.post(
  '/crops',
  [
    body('name').trim().notEmpty().withMessage('Crop name is required.'),
    body('category').notEmpty().withMessage('Category is required.'),
  ],
  handleValidationErrors,
  createCrop
);
router.put('/crops/:id', updateCrop);
router.delete('/crops/:id', deleteCrop);

router.get('/mandis', getMandis);
router.post('/mandis', createMandi);

router.get('/mandi-prices', getRecentMandiPrices);
router.post(
  '/mandi-prices',
  [
    body('commodity').trim().notEmpty().withMessage('Commodity is required.'),
    body('mandiName').trim().notEmpty().withMessage('Mandi name is required.'),
    body('state').trim().notEmpty().withMessage('State is required.'),
    body('district').trim().notEmpty().withMessage('District is required.'),
    body('minPrice').isFloat({ gt: 0 }).withMessage('Min price must be > 0.'),
    body('maxPrice').isFloat({ gt: 0 }).withMessage('Max price must be > 0.'),
    body('modalPrice').isFloat({ gt: 0 }).withMessage('Modal price must be > 0.'),
  ],
  handleValidationErrors,
  createMandiPrice
);
router.delete('/mandi-prices/:id', deleteMandiPrice);

module.exports = router;
