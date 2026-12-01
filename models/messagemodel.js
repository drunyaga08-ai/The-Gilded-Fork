const pool = require('../config/db');

async function createMessage(data) {
  const { sender_name, sender_email, sender_phone, subject, body } = data;
  const [r] = await pool.execute(
    'INSERT INTO messages (sender_name, sender_email, sender_phone, subject, body) VALUES (?, ?, ?, ?, ?)',
    [sender_name, sender_email || null, sender_phone || null, subject || null, body]
  );
  return r.insertId;
}

async function getAllMessages() {
  const [rows] = await pool.execute('SELECT * FROM messages ORDER BY created_at DESC');
  return rows;
}

module.exports = { createMessage, getAllMessages };