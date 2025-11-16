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

-- Insert sample data for testing
INSERT INTO phones (model, imei, supplier_name, purchase_price, date_in) VALUES
('Samsung Galaxy S23', '123456789012345', 'John Supplier', 800.00, '2024-01-15'),
('iPhone 14 Pro', '234567890123456', 'Mike Wholesaler', 900.00, '2024-01-16'),
('Google Pixel 7', '345678901234567', 'Sarah Dealer', 600.00, '2024-01-17')
ON CONFLICT (imei) DO NOTHING;
`;

async function initializeDatabase() {
  const client = new Client({
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: 'postgres' // Connect to default database first
  });

  try {
    await client.connect();
    
    // Check if database exists, create if it doesn't
    const dbCheck = await client.query(
      "SELECT 1 FROM pg_database WHERE datname = $1", 
      [process.env.DB_NAME]
    );

    if (dbCheck.rows.length === 0) {
      console.log(`Creating database: ${process.env.DB_NAME}`);
      await client.query(`CREATE DATABASE ${process.env.DB_NAME}`);
      console.log('Database created successfully');
    } else {
      console.log('Database already exists');
    }

    await client.end();

    // Connect to the target database and create tables
    const targetClient = new Client({
      host: process.env.DB_HOST,
      port: process.env.DB_PORT,
      database: process.env.DB_NAME,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
    });

    await targetClient.connect();
    console.log('Creating tables...');
    await targetClient.query(initSQL);
    console.log('Tables created successfully');
    await targetClient.end();

    console.log('Database initialization completed!');
  } catch (error) {
    console.error('Database initialization failed:', error);
    process.exit(1);
  }
}

initializeDatabase();