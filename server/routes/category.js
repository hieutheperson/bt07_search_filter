const express = require('express');
const categoryController = require('../controllers/categoryController');
const { verifyToken, authorizeRoles } = require('../middleware/auth');
const {
  categoryCreateValidation,
  categoryUpdateValidation,
  handleValidationErrors
} = require('../middleware/validationRules');

const router = express.Router();

router.get('/categories', categoryController.getCategories);

router.post(
  '/categories',
  verifyToken,
  authorizeRoles('admin'),
  categoryCreateValidation,
  handleValidationErrors,
  categoryController.createCategory
);

router.put(
  '/categories/:id',
  verifyToken,
  authorizeRoles('admin'),
  categoryUpdateValidation,
  handleValidationErrors,
  categoryController.updateCategory
);

router.delete(
  '/categories/:id',
  verifyToken,
  authorizeRoles('admin'),
  categoryController.deleteCategory
);

module.exports = router;


