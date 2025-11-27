const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const usernameRegex = /^[a-zA-Z0-9_]+$/;

export function validateEmail(email) {
  if (!email) return 'Email là bắt buộc';
  if (!emailRegex.test(email)) return 'Email không hợp lệ';
  return null;
}

export function validatePassword(password) {
  if (!password) return 'Mật khẩu là bắt buộc';
  if (password.length < 6) return 'Mật khẩu phải có ít nhất 6 ký tự';
  return null;
}

export function validateUsername(username) {
  if (!username) return 'Tên người dùng là bắt buộc';
  if (username.length < 3) return 'Tên người dùng phải có ít nhất 3 ký tự';
  if (!usernameRegex.test(username)) return 'Tên người dùng chỉ được chứa chữ cái, số và dấu gạch dưới';
  return null;
}

export function validateConfirmPassword(password, confirmPassword) {
  if (!confirmPassword) return 'Xác nhận mật khẩu là bắt buộc';
  if (password !== confirmPassword) return 'Mật khẩu xác nhận không khớp';
  return null;
}

export function validateOTP(code) {
  if (!code) return 'Mã OTP là bắt buộc';
  if (!/^\d{6}$/.test(code)) return 'Mã OTP phải gồm 6 chữ số';
  return null;
}


