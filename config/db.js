/**
 * XAMPP MySQL connection pool
 * Defaults: host=localhost, port=3306, user=root, password='' (blank)
 */
const mysql = require('mysql2/promise');
require('dotenv').config();

const pool = mysql.createPool({
  host:     process.env.DB_HOST     || 'localhost',
  port:     Number(process.env.DB_PORT || 3306),
  user:     process.env.DB_USER     || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME     || 'gilded_fork',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  dateStrings: true,
  charset: 'utf8mb4'
});

(async () => {
  try {
    const conn = await pool.getConnection();
    await conn.query('SELECT 1');
    conn.release();
    console.log(`✅ MySQL (XAMPP) connected — database: ${process.env.DB_NAME}`);
  } catch (err) {
    console.error('❌ MySQL (XAMPP) connection failed:', err.code || err.message);
    console.error('   1. Is MySQL running in the XAMPP Control Panel?');
    console.error('   2. Did you import database/schema.sql in phpMyAdmin?');
    console.error('   3. Is .env DB_PASSWORD= blank?');
  }
})();

module.exports = pool;