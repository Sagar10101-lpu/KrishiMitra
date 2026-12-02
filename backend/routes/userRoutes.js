const express = require('express');
const { body } = require('express-validator');
const { getProfile, updateProfile, changePassword, getDashboardSummary } = require('../controllers/userController');
const { authenticate } = require('../middleware/auth');
const { handleValidationErrors } = require('../middleware/validate');

const router = express.Router();

router.use(authenticate);

router.get('/profile', getProfile);
router.put(
  '/profile',
  [
    body('fullName').optional().trim().isLength({ min: 2, max: 100 }).withMessage('Full name must be 2–100 chars.'),
    body('mobileNumber').optional().trim().matches(/^[6-9]\d{9}$/).withMessage('Enter a valid 10-digit mobile number.'),
    body('landAreaAcres').optional().isFloat({ min: 0.1, max: 5000 }).withMessage('Land area must be positive.'),
  ],
  handleValidationErrors,
  updateProfile
);

router.put(
  '/change-password',
  [
    body('currentPassword').notEmpty().withMessage('Current password is required.'),
    body('newPassword').isLength({ min: 6 }).withMessage('New password must be at least 6 characters.'),
  ],
  handleValidationErrors,
  changePassword
);

router.get('/dashboard-summary', getDashboardSummary);

module.exports = router;
