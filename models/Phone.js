const pool = require('../config/database');

const Phone = {
  // Get all phones
  async findAll() {
    try {
      const query = `
        SELECT *, 
               EXTRACT(EPOCH FROM date_added) as date_added_ts,
               EXTRACT(EPOCH FROM date_updated) as date_updated_ts
        FROM phones 
        ORDER BY date_added DESC
      `;
      const result = await pool.query(query);
      return result.rows;
    } catch (error) {
      throw error;
    }
  },

  // Get available phones
  async findAvailable() {
    try {
      const query = `
        SELECT *, 
               EXTRACT(EPOCH FROM date_added) as date_added_ts,
               EXTRACT(EPOCH FROM date_updated) as date_updated_ts
        FROM phones 
        WHERE status = 'available' 
        ORDER BY date_added DESC
      `;
      const result = await pool.query(query);
      return result.rows;
    } catch (error) {
      throw error;
    }
  },

  // Get phone by ID
  async findById(id) {
    try {
      const query = `
        SELECT *, 
               EXTRACT(EPOCH FROM date_added) as date_added_ts,
               EXTRACT(EPOCH FROM date_updated) as date_updated_ts
        FROM phones 
        WHERE id = $1
      `;
      const result = await pool.query(query, [id]);
      return result.rows[0];
    } catch (error) {
      throw error;
    }
  },

  // Find phone by IMEI
  async findByImei(imei) {
    try {
      const query = 'SELECT * FROM phones WHERE imei = $1';
      const result = await pool.query(query, [imei]);
      return result.rows[0];
    } catch (error) {
      throw error;
    }
  },

  // Create new phone
  async create(phoneData) {
    try {
      const { model, imei, supplierName, purchasePrice, dateIn } = phoneData;
      const query = `
        INSERT INTO phones (model, imei, supplier_name, purchase_price, date_in)
        VALUES ($1, $2, $3, $4, $5)
        RETURNING *, 
                  EXTRACT(EPOCH FROM date_added) as date_added_ts,
                  EXTRACT(EPOCH FROM date_updated) as date_updated_ts
      `;
      const result = await pool.query(query, [
        model, imei, supplierName, purchasePrice, dateIn
      ]);
      return result.rows[0];
    } catch (error) {
      throw error;
    }
  },

  // Update phone status
  async updateStatus(id, status) {
    try {
      const query = `
        UPDATE phones 
        SET status = $1, date_updated = CURRENT_TIMESTAMP 
        WHERE id = $2
        RETURNING *, 
                  EXTRACT(EPOCH FROM date_added) as date_added_ts,
                  EXTRACT(EPOCH FROM date_updated) as date_updated_ts
      `;
      const result = await pool.query(query, [status, id]);
      return result.rows[0];
    } catch (error) {
      throw error;
    }
  },

  // Delete phone
  async delete(id) {
    try {
      const query = 'DELETE FROM phones WHERE id = $1';
      await pool.query(query, [id]);
      return true;
    } catch (error) {
      throw error;
    }
  },

  // Get phone statistics
  async getStats() {
    try {
      const query = `
        SELECT 
          COUNT(*) as total_phones,
          COUNT(CASE WHEN status = 'available' THEN 1 END) as available_phones,
          COUNT(CASE WHEN status = 'sold' THEN 1 END) as sold_phones
        FROM phones
      `;
      const result = await pool.query(query);
      return result.rows[0];
    } catch (error) {
      throw error;
    }
  }
};

module.exports = Phone;