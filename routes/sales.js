const express = require('express');
const router = express.Router();
const saleController = require('../controllers/sales');
const { validateSale } = require('../middleware/validation');

// GET /api/sales - Get all sales
router.get('/', saleController.getAllSales);

// GET /api/sales/stats - Get sales statistics
router.get('/stats', saleController.getSalesStats);

// GET /api/sales/recent - Get recent sales
router.get('/recent', saleController.getRecentSales);

// GET /api/sales/:id - Get sale by ID
router.get('/:id', saleController.getSaleById);

// POST /api/sales - Create new sale
router.post('/', validateSale, saleController.createSale);

module.exports = router;