const pool = require('../config/db');

async function createReservation(data) {
  const {
    customer_name, customer_email, reservation_date, reservation_time,
    guests, notes, allergies, special_occasion
  } = data;
  const [r] = await pool.execute(
    `INSERT INTO reservations
     (customer_name, customer_email, reservation_date, reservation_time, guests, notes, allergies, special_occasion)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [customer_name, customer_email, reservation_date, reservation_time, guests,
     notes || null, allergies || null, special_occasion || null]
  );
  return r.insertId;
}

async function getReservationsByEmail(email) {
  const [rows] = await pool.execute(
    'SELECT * FROM reservations WHERE customer_email = ? ORDER BY reservation_date DESC',
    [email]
  );
  return rows;
}

module.exports = { createReservation, getReservationsByEmail };