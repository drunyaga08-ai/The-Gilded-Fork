const pool = require('../config/db');

async function findStaff(username, password) {
  const [rows] = await pool.execute(
    'SELECT id, username, role, display_name FROM staff WHERE username = ? AND password_hash = ?',
    [username, password]
  );
  return rows.length ? rows[0] : null;
}

module.exports = { findStaff };