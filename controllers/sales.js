const Sale = require('../models/Sale');
const Phone = require('../models/Phone');

const saleController = {
  // Get all sales
  async getAllSales(req, res) {
    try {
      const sales = await Sale.findAll();
      res.json({
        success: true,
        data: sales,
        count: sales.length
      });
    } catch (error) {
      console.error('Get all sales error:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to fetch sales'
      });
    }
  },

  // Get sale by ID
  async getSaleById(req, res) {
    try {
      const sale = await Sale.findById(req.params.id);
      if (!sale) {
        return res.status(404).json({
          success: false,
          error: 'Sale not found'
        });
      }
      res.json({
        success: true,
        data: sale
      });
    } catch (error) {
      console.error('Get sale by ID error:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to fetch sale'
      });
    }
  },

  // Create new sale
  async createSale(req, res) {
    try {
      const { phoneId, salePrice, customerName, dateOut } = req.body;

      // Check if phone exists and is available
      const phone = await Phone.findById(phoneId);
      if (!phone) {
        return res.status(404).json({
          success: false,
          error: 'Phone not found'
        });
      }

      if (phone.status !== 'available') {
        return res.status(400).json({
          success: false,
          error: 'Phone is not available for sale'
        });
      }

      const sale = await Sale.create({
        phoneId,
        salePrice,
        customerName,
        dateOut
      });

      res.status(201).json({
        success: true,
        message: 'Sale completed successfully',
        data: sale
      });
    } catch (error) {
      console.error('Create sale error:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to complete sale'
      });
    }
  },

  // Get sales statistics
  async getSalesStats(req, res) {
    try {
      const stats = await Sale.getSalesStats();
      res.json({
        success: true,
        data: stats
      });
    } catch (error) {
      console.error('Get sales stats error:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to fetch sales statistics'
      });
    }
  },

  // Get recent sales
  async getRecentSales(req, res) {
    try {
      const limit = parseInt(req.query.limit) || 5;
      const sales = await Sale.getRecentSales(limit);
      res.json({
        success: true,
        data: sales,
        count: sales.length
      });
    } catch (error) {
      console.error('Get recent sales error:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to fetch recent sales'
      });
    }
  }
};

module.exports = saleController;