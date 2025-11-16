const express = require('express');
const router = express.Router();
const phoneController = require('../controllers/phones');
const { validatePhone } = require('../middleware/validation');

// GET /api/phones - Get all phones
router.get('/', phoneController.getAllPhones);

// GET /api/phones/available - Get available phones
router.get('/available', phoneController.getAvailablePhones);

// GET /api/phones/stats - Get phone statistics
router.get('/stats', phoneController.getPhoneStats);

// GET /api/phones/:id - Get phone by ID
router.get('/:id', phoneController.getPhoneById);

// POST /api/phones - Create new phone
router.post('/', validatePhone, phoneController.createPhone);

// DELETE /api/phones/:id - Delete phone
router.delete('/:id', phoneController.deletePhone);

module.exports = router;