const express = require('express');
const productController = require('../controllers/productController');
const { verifyToken, authorizeRoles } = require('../middleware/auth');
const {
  productCreateValidation,
  productUpdateValidation,
  handleValidationErrors
} = require('../middleware/validationRules');

const router = express.Router();

router.get('/products', productController.getProducts);
router.get('/products/:id', productController.getProductDetail);

router.post(
  '/products',
  verifyToken,
  authorizeRoles('admin'),
  productCreateValidation,
  handleValidationErrors,
  productController.createProduct
);

router.put(
  '/products/:id',
  verifyToken,
  authorizeRoles('admin'),
  productUpdateValidation,
  handleValidationErrors,
  productController.updateProduct
);

module.exports = router;

