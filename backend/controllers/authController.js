const jwt = require('jsonwebtoken');
const env = require('../config/env');
const User = require('../models/User');

function signToken(user) {
  return jwt.sign({ id: user._id, role: user.role }, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn,
  });
}

async function register(req, res, next) {
  try {
    const {
      fullName,
      email,
      mobileNumber,
      password,
      state,
      district,
      village,
      pinCode,
      landAreaAcres,
      primarySoilType,
    } = req.body;

    const existing = await User.findOne({ email: email.toLowerCase().trim() });
    if (existing) {
      return res.status(409).json({ message: 'An account with this email already exists.' });
    }

    const user = await User.create({
      fullName,
      email,
      mobileNumber,
      password,
      role: 'farmer', // Never allow self-registration as admin
      state,
      district,
      village,
      pinCode: pinCode || '',
      landAreaAcres: landAreaAcres ? Number(landAreaAcres) : 2.5,
      primarySoilType: primarySoilType || 'Alluvial',
    });

    const token = signToken(user);
    res.status(201).json({
      message: 'Farmer account registered successfully.',
      token,
      user: user.toSafeObject(),
    });
  } catch (err) {
    next(err);
  }
}

async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+password');
    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const token = signToken(user);
    res.json({
      message: 'Login successful.',
      token,
      user: user.toSafeObject(),
    });
  } catch (err) {
    next(err);
  }
}

async function getMe(req, res) {
  res.json({ user: req.user.toSafeObject() });
}

module.exports = { register, login, getMe };
