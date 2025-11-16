const { Client } = require('pg');
require('dotenv').config();

const initSQL = `
-- Create tables if they don't exist
CREATE TABLE IF NOT EXISTS phones (
    id SERIAL PRIMARY KEY,
    model VARCHAR(255) NOT NULL,
    imei VARCHAR(255) UNIQUE NOT NULL,
    supplier_name VARCHAR(255) NOT NULL,
    purchase_price DECIMAL(10,2) NOT NULL,
    date_in DATE NOT NULL,
    status VARCHAR(50) DEFAULT 'available',
    date_added TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    date_updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS sales (
    id SERIAL PRIMARY KEY,
    phone_id INTEGER REFERENCES phones(id) ON DELETE CASCADE,
    sale_price DECIMAL(10,2) NOT NULL,
    customer_name VARCHAR(255) NOT NULL,
    date_out DATE NOT NULL,
    sale_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_phones_status ON phones(status);
CREATE INDEX IF NOT EXISTS idx_phones_imei ON phones(imei);
CREATE INDEX IF NOT EXISTS idx_sales_phone_id ON sales(phone_id);
CREATE INDEX IF NOT EXISTS idx_sales_date_out ON sales(date_out);
`;

async function initializeDatabase() {
  const client = new Client({
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    database: process.env.DB_NAME,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false
  });

  try {
    await client.connect();
    console.log('Connected to database successfully');
    
    console.log('Creating tables...');
    await client.query(initSQL);
    console.log('Tables created successfully');
    
    console.log('Database initialization completed!');
  } catch (error) {
    console.error('Database initialization failed:', error);
    process.exit(1);
  } finally {
    await client.end();
  }
}

initializeDatabase();