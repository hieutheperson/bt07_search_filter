const express = require('express');
const authController = require('../controllers/authController');
const {
  registerValidation,
  loginValidation,
  resendOtpValidation,
  verifyOtpValidation,
  forgotPasswordValidation,
  resetPasswordValidation,
  handleValidationErrors
} = require('../middleware/validationRules');
const {
  registerLimiter,
  loginLimiter,
  otpLimiter,
  passwordLimiter
} = require('../middleware/rateLimiters');

const router = express.Router();

// Register new user
router.post(
  '/register',
  registerLimiter,
  registerValidation,
  handleValidationErrors,
  authController.register
);

// Verify OTP
router.post(
  '/verify-otp',
  otpLimiter,
  verifyOtpValidation,
  handleValidationErrors,
  authController.verifyOTP
);

// Resend OTP
router.post(
  '/resend-otp',
  otpLimiter,
  resendOtpValidation,
  handleValidationErrors,
  authController.resendOTP
);

// Login
router.post(
  '/login',
  loginLimiter,
  loginValidation,
  handleValidationErrors,
  authController.login
);

// Verify token
router.get('/verify-token', authController.verifyToken);

// Forgot password
router.post(
  '/forgot-password',
  passwordLimiter,
  forgotPasswordValidation,
  handleValidationErrors,
  authController.forgotPassword
);

// Reset password
router.post(
  '/reset-password',
  passwordLimiter,
  resetPasswordValidation,
  handleValidationErrors,
  authController.resetPassword
);

module.exports = router;
