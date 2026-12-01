const pool = require('../config/db');

async function getWeeklySchedule(startDate) {
  const [rows] = await pool.execute(
    `SELECT s.id, s.staff_id, s.shift_date, s.start_time, s.end_time, s.role,
            st.display_name
     FROM staff_schedule s
     JOIN staff st ON st.id = s.staff_id
     WHERE s.shift_date BETWEEN ? AND DATE_ADD(?, INTERVAL 6 DAY)
     ORDER BY s.shift_date, s.start_time`,
    [startDate, startDate]
  );
  return rows;
}

async function getAllStaff() {
  const [rows] = await pool.execute('SELECT id, username, role, display_name FROM staff ORDER BY role, display_name');
  return rows;
}

async function createShift(data) {
  const { staff_id, shift_date, start_time, end_time, role, notes } = data;
  const [r] = await pool.execute(
    'INSERT INTO staff_schedule (staff_id, shift_date, start_time, end_time, role, notes) VALUES (?, ?, ?, ?, ?, ?)',
    [staff_id, shift_date, start_time, end_time, role, notes || null]
  );
  return r.insertId;
}

module.exports = { getWeeklySchedule, getAllStaff, createShift };