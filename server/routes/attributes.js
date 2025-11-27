const express = require('express');
const router = express.Router();
const attributeController = require('../controllers/attributeController');
const { verifyToken, authorizeRoles } = require('../middleware/auth');

// Public routes
router.get('/', attributeController.getAttributes);
router.get('/:type', attributeController.getAttributesByType);

// Admin routes
router.post('/', verifyToken, authorizeRoles('admin'), attributeController.createAttribute);
router.put('/:id', verifyToken, authorizeRoles('admin'), attributeController.updateAttribute);
router.delete('/:id', verifyToken, authorizeRoles('admin'), attributeController.deleteAttribute);

module.exports = router;

