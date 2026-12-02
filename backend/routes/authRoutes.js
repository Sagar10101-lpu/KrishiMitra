const express = require('express');
const { body } = require('express-validator');
const { register, login, getMe } = require('../controllers/authController');
const { authenticate } = require('../middleware/auth');
const { handleValidationErrors } = require('../middleware/validate');

const router = express.Router();

router.post(
  '/register',
  [
    body('fullName').trim().isLength({ min: 2, max: 100 }).withMessage('Full name must be at least 2 characters.'),
    body('email').isEmail().normalizeEmail().withMessage('Please enter a valid email address.'),
    body('mobileNumber').trim().matches(/^[6-9]\d{9}$/).withMessage('Enter a valid 10-digit Indian mobile number.'),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters long.'),
    body('state').trim().notEmpty().withMessage('State is required.'),
    body('district').trim().notEmpty().withMessage('District is required.'),
    body('village').trim().notEmpty().withMessage('Village is required.'),
  ],
  handleValidationErrors,
  register
);

router.post(
  '/login',
  [
    body('email').isEmail().normalizeEmail().withMessage('Valid email is required.'),
    body('password').notEmpty().withMessage('Password is required.'),
  ],
  handleValidationErrors,
  login
);

router.get('/me', authenticate, getMe);

module.exports = router;
