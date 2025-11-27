const rateLimit = require('express-rate-limit');

const defaultWindowMs = 15 * 60 * 1000; // 15 minutes

const registerLimiter = rateLimit({
  windowMs: defaultWindowMs,
  max: 5,
  message: { error: 'Bạn đã thử đăng ký quá nhiều lần. Vui lòng thử lại sau.' }
});

const loginLimiter = rateLimit({
  windowMs: defaultWindowMs,
  max: 10,
  message: { error: 'Bạn đã thử đăng nhập quá nhiều lần. Vui lòng thử lại sau.' }
});

const otpLimiter = rateLimit({
  windowMs: defaultWindowMs,
  max: 5,
  message: { error: 'Bạn đã gửi yêu cầu OTP quá nhiều lần. Vui lòng thử lại sau.' }
});

const passwordLimiter = rateLimit({
  windowMs: defaultWindowMs,
  max: 5,
  message: { error: 'Bạn đã gửi yêu cầu đặt lại mật khẩu quá nhiều lần. Vui lòng thử lại sau.' }
});

module.exports = {
  registerLimiter,
  loginLimiter,
  otpLimiter,
  passwordLimiter
};


