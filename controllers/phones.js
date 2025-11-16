const Phone = require('../models/Phone');

const phoneController = {
  // Get all phones
  async getAllPhones(req, res) {
    try {
      const phones = await Phone.findAll();
      res.json({
        success: true,
        data: phones,
        count: phones.length
      });
    } catch (error) {
      console.error('Get all phones error:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to fetch phones'
      });
    }
  },

  // Get available phones
  async getAvailablePhones(req, res) {
    try {
      const phones = await Phone.findAvailable();
      res.json({
        success: true,
        data: phones,
        count: phones.length
      });
    } catch (error) {
      console.error('Get available phones error:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to fetch available phones'
      });
    }
  },

  // Get phone by ID
  async getPhoneById(req, res) {
    try {
      const phone = await Phone.findById(req.params.id);
      if (!phone) {
        return res.status(404).json({
          success: false,
          error: 'Phone not found'
        });
      }
      res.json({
        success: true,
        data: phone
      });
    } catch (error) {
      console.error('Get phone by ID error:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to fetch phone'
      });
    }
  },

  // Create new phone
  async createPhone(req, res) {
    try {
      // Check if IMEI already exists
      const existingPhone = await Phone.findByImei(req.body.imei);
      if (existingPhone) {
        return res.status(409).json({
          success: false,
          error: 'Phone with this IMEI already exists'
        });
      }

      const phone = await Phone.create(req.body);
      res.status(201).json({
        success: true,
        message: 'Phone registered successfully',
        data: phone
      });
    } catch (error) {
      console.error('Create phone error:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to register phone'
      });
    }
  },

  // Delete phone
  async deletePhone(req, res) {
    try {
      const phone = await Phone.findById(req.params.id);
      if (!phone) {
        return res.status(404).json({
          success: false,
          error: 'Phone not found'
        });
      }

      if (phone.status === 'sold') {
        return res.status(400).json({
          success: false,
          error: 'Cannot delete a phone that has been sold'
        });
      }

      await Phone.delete(req.params.id);
      res.json({
        success: true,
        message: 'Phone deleted successfully'
      });
    } catch (error) {
      console.error('Delete phone error:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to delete phone'
      });
    }
  },

  // Get phone statistics
  async getPhoneStats(req, res) {
    try {
      const stats = await Phone.getStats();
      res.json({
        success: true,
        data: stats
      });
    } catch (error) {
      console.error('Get phone stats error:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to fetch phone statistics'
      });
    }
  }
};

module.exports = phoneController;