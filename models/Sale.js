const pool = require('../config/database');

const Sale = {
  // Get all sales
  async findAll() {
    try {
      const query = `
        SELECT s.*, p.model, p.imei, p.purchase_price,
               EXTRACT(EPOCH FROM s.sale_date) as sale_date_ts
        FROM sales s
        JOIN phones p ON s.phone_id = p.id
        ORDER BY s.sale_date DESC
      `;
      const result = await pool.query(query);
      return result.rows;
    } catch (error) {
      throw error;
    }
  },

  // Get sale by ID
  async findById(id) {
    try {
      const query = `
        SELECT s.*, p.model, p.imei, p.purchase_price, p.supplier_name,
               EXTRACT(EPOCH FROM s.sale_date) as sale_date_ts
        FROM sales s
        JOIN phones p ON s.phone_id = p.id
        WHERE s.id = $1
      `;
      const result = await pool.query(query, [id]);
      return result.rows[0];
    } catch (error) {
      throw error;
    }
  },

  // Create new sale
  async create(saleData) {
    const { phoneId, salePrice, customerName, dateOut } = saleData;
    const client = await pool.connect();
    
    try {
      await client.query('BEGIN');

      // Create sale record
      const saleQuery = `
        INSERT INTO sales (phone_id, sale_price, customer_name, date_out)
        VALUES ($1, $2, $3, $4)
        RETURNING *, EXTRACT(EPOCH FROM sale_date) as sale_date_ts
      `;
      const saleResult = await client.query(saleQuery, [
        phoneId, salePrice, customerName, dateOut
      ]);

      // Update phone status to 'sold'
      await client.query(
        'UPDATE phones SET status = $1, date_updated = CURRENT_TIMESTAMP WHERE id = $2',
        ['sold', phoneId]
      );

      await client.query('COMMIT');
      
      // Get complete sale info with phone details
      const completeSale = await this.findById(saleResult.rows[0].id);
      return completeSale;

    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  },

  // Get sales statistics
  async getSalesStats() {
    try {
      const query = `
        SELECT 
          COUNT(*) as total_sales,
          COALESCE(SUM(s.sale_price), 0) as total_revenue,
          COALESCE(SUM(s.sale_price - p.purchase_price), 0) as total_profit
        FROM sales s
        JOIN phones p ON s.phone_id = p.id
      `;
      const result = await pool.query(query);
      return result.rows[0];
    } catch (error) {
      throw error;
    }
  },

  // Get recent sales
  async getRecentSales(limit = 5) {
    try {
      const query = `
        SELECT s.*, p.model, p.imei, p.purchase_price,
               EXTRACT(EPOCH FROM s.sale_date) as sale_date_ts
        FROM sales s
        JOIN phones p ON s.phone_id = p.id
        ORDER BY s.sale_date DESC
        LIMIT $1
      `;
      const result = await pool.query(query, [limit]);
      return result.rows;
    } catch (error) {
      throw error;
    }
  }
};

module.exports = Sale;