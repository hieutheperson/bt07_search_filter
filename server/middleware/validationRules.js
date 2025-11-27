const { body, validationResult } = require('express-validator');

const usernameValidation = body('username')
  .trim()
  .notEmpty().withMessage('Tên người dùng là bắt buộc')
  .isLength({ min: 3 }).withMessage('Tên người dùng phải có ít nhất 3 ký tự')
  .matches(/^[a-zA-Z0-9_]+$/).withMessage('Tên người dùng chỉ được chứa chữ cái, số và dấu gạch dưới');

const emailValidation = body('email')
  .trim()
  .notEmpty().withMessage('Email là bắt buộc')
  .isEmail().withMessage('Email không hợp lệ')
  .normalizeEmail();

const passwordValidation = body('password')
  .notEmpty().withMessage('Mật khẩu là bắt buộc')
  .isLength({ min: 6 }).withMessage('Mật khẩu phải có ít nhất 6 ký tự');

const confirmPasswordValidation = body('confirmPassword')
  .notEmpty().withMessage('Xác nhận mật khẩu là bắt buộc')
  .custom((value, { req }) => value === req.body.password)
  .withMessage('Mật khẩu xác nhận không khớp');

const tokenValidation = body('token')
  .trim()
  .notEmpty().withMessage('Token là bắt buộc');

const otpCodeValidation = body('code')
  .trim()
  .notEmpty().withMessage('Mã OTP là bắt buộc')
  .isLength({ min: 6, max: 6 }).withMessage('Mã OTP phải có 6 ký tự')
  .matches(/^[0-9]+$/).withMessage('Mã OTP chỉ gồm chữ số');

const registerValidation = [
  usernameValidation,
  emailValidation,
  passwordValidation,
  confirmPasswordValidation
];

const loginValidation = [
  emailValidation,
  passwordValidation
];

const resendOtpValidation = [
  emailValidation
];

const verifyOtpValidation = [
  emailValidation,
  otpCodeValidation
];

const forgotPasswordValidation = [
  emailValidation
];

const resetPasswordValidation = [
  tokenValidation,
  passwordValidation,
  confirmPasswordValidation
];

const productCreateValidation = [
  body('name')
    .trim()
    .notEmpty().withMessage('Tên sản phẩm là bắt buộc'),
  body('categoryId')
    .trim()
    .notEmpty().withMessage('Danh mục là bắt buộc')
    .isMongoId().withMessage('Danh mục không hợp lệ'),
  body('description')
    .trim()
    .notEmpty().withMessage('Mô tả sản phẩm là bắt buộc'),
  body('attributes')
    .isObject().withMessage('Thuộc tính sản phẩm là bắt buộc'),
  body('attributes.brand')
    .notEmpty().withMessage('Thương hiệu là bắt buộc')
    .isMongoId().withMessage('Thương hiệu phải là ObjectId hợp lệ'),
  body('attributes.gender')
    .notEmpty().withMessage('Giới tính là bắt buộc')
    .isMongoId().withMessage('Giới tính phải là ObjectId hợp lệ'),
  body('attributes.origin')
    .notEmpty().withMessage('Xuất xứ là bắt buộc')
    .isMongoId().withMessage('Xuất xứ phải là ObjectId hợp lệ'),
  body('attributes.concentration')
    .notEmpty().withMessage('Nồng độ là bắt buộc')
    .isMongoId().withMessage('Nồng độ phải là ObjectId hợp lệ'),
  body('attributes.perfumer')
    .optional()
    .isMongoId().withMessage('Nhà điều chế phải là ObjectId hợp lệ'),
  body('attributes.scentGroup')
    .optional()
    .isMongoId().withMessage('Nhóm hương phải là ObjectId hợp lệ'),
  body('attributes.style')
    .optional()
    .trim(),
  body('variants')
    .isArray({ min: 1 }).withMessage('Phải có ít nhất một biến thể'),
  body('variants.*.volume')
    .trim()
    .notEmpty().withMessage('Volume của biến thể là bắt buộc'),
  body('variants.*.price')
    .isFloat({ min: 0 }).withMessage('Giá của biến thể phải là số dương'),
  body('images')
    .isArray({ min: 1 }).withMessage('Danh sách ảnh là bắt buộc'),
  body('images.*')
    .isString().withMessage('Đường dẫn ảnh không hợp lệ')
    .bail()
    .notEmpty().withMessage('Đường dẫn ảnh không được để trống'),
  body('promotion')
    .optional()
    .isObject().withMessage('Khuyến mãi phải là một đối tượng'),
  body('promotion.isActive')
    .optional()
    .isBoolean().withMessage('Trạng thái khuyến mãi không hợp lệ'),
  body('promotion.discountPercent')
    .optional()
    .isFloat({ min: 0, max: 100 }).withMessage('Phần trăm giảm giá phải từ 0-100'),
  body('promotion.discountAmount')
    .optional()
    .isFloat({ min: 0 }).withMessage('Số tiền giảm giá phải là số dương'),
  body('isActive')
    .optional()
    .isBoolean().withMessage('Trạng thái không hợp lệ'),
];

const productUpdateValidation = [
  body('name')
    .optional()
    .trim()
    .notEmpty().withMessage('Tên sản phẩm không được để trống'),
  body('categoryId')
    .optional()
    .trim()
    .notEmpty().withMessage('Danh mục không được để trống')
    .isMongoId().withMessage('Danh mục không hợp lệ'),
  body('description')
    .optional()
    .trim()
    .notEmpty().withMessage('Mô tả sản phẩm không được để trống'),
  body('attributes')
    .optional()
    .isObject().withMessage('Thuộc tính sản phẩm phải là một đối tượng'),
  body('attributes.brand')
    .optional()
    .custom((value) => {
      if (value === null || value === undefined || value === '') return true;
      return require('mongoose').Types.ObjectId.isValid(value);
    }).withMessage('Thương hiệu phải là ObjectId hợp lệ'),
  body('attributes.gender')
    .optional()
    .custom((value) => {
      if (value === null || value === undefined || value === '') return true;
      return require('mongoose').Types.ObjectId.isValid(value);
    }).withMessage('Giới tính phải là ObjectId hợp lệ'),
  body('attributes.origin')
    .optional()
    .custom((value) => {
      if (value === null || value === undefined || value === '') return true;
      return require('mongoose').Types.ObjectId.isValid(value);
    }).withMessage('Xuất xứ phải là ObjectId hợp lệ'),
  body('attributes.concentration')
    .optional()
    .custom((value) => {
      if (value === null || value === undefined || value === '') return true;
      return require('mongoose').Types.ObjectId.isValid(value);
    }).withMessage('Nồng độ phải là ObjectId hợp lệ'),
  body('attributes.perfumer')
    .optional()
    .custom((value) => {
      if (value === null || value === undefined || value === '') return true;
      return require('mongoose').Types.ObjectId.isValid(value);
    }).withMessage('Nhà điều chế phải là ObjectId hợp lệ'),
  body('attributes.scentGroup')
    .optional()
    .custom((value) => {
      if (value === null || value === undefined || value === '') return true;
      return require('mongoose').Types.ObjectId.isValid(value);
    }).withMessage('Nhóm hương phải là ObjectId hợp lệ'),
  body('attributes.style')
    .optional()
    .trim(),
  body('variants')
    .optional()
    .isArray({ min: 1 }).withMessage('Phải có ít nhất một biến thể'),
  body('variants.*.volume')
    .optional()
    .trim()
    .notEmpty().withMessage('Volume của biến thể là bắt buộc'),
  body('variants.*.price')
    .optional()
    .isFloat({ min: 0 }).withMessage('Giá của biến thể phải là số dương'),
  body('images')
    .optional()
    .isArray({ min: 1 }).withMessage('Danh sách ảnh phải là một mảng'),
  body('images.*')
    .optional()
    .isString().withMessage('Đường dẫn ảnh không hợp lệ')
    .bail()
    .notEmpty().withMessage('Đường dẫn ảnh không được để trống'),
  body('promotion')
    .optional()
    .isObject().withMessage('Khuyến mãi phải là một đối tượng'),
  body('promotion.isActive')
    .optional()
    .isBoolean().withMessage('Trạng thái khuyến mãi không hợp lệ'),
  body('promotion.discountPercent')
    .optional()
    .isFloat({ min: 0, max: 100 }).withMessage('Phần trăm giảm giá phải từ 0-100'),
  body('promotion.discountAmount')
    .optional()
    .isFloat({ min: 0 }).withMessage('Số tiền giảm giá phải là số dương'),
  body('isActive')
    .optional()
    .isBoolean().withMessage('Trạng thái không hợp lệ'),
];

const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (errors.isEmpty()) {
    return next();
  }

  const formattedErrors = errors.array().map((error) => error.msg);
  return res.status(400).json({ errors: formattedErrors });
};

module.exports = {
  registerValidation,
  loginValidation,
  resendOtpValidation,
  verifyOtpValidation,
  forgotPasswordValidation,
  resetPasswordValidation,
  productCreateValidation,
  productUpdateValidation,
  handleValidationErrors,
  categoryCreateValidation: [
    body('name')
      .trim()
      .notEmpty().withMessage('Tên danh mục là bắt buộc')
  ],
  categoryUpdateValidation: [
    body('name')
      .trim()
      .notEmpty().withMessage('Tên danh mục là bắt buộc')
  ]
};

