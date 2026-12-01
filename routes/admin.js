const express = require('express');
const router = express.Router();
const pool = require('../config/db');

router.get('/stats', async (req, res) => {
  try {
    const [[week]] = await pool.execute(
      "SELECT COALESCE(SUM(total),0) AS revenue, COUNT(*) AS orders FROM orders WHERE created_at >= DATE_SUB(NOW(), INTERVAL 7 DAY) AND status != 'cancelled'"
    );
    const [[month]] = await pool.execute(
      "SELECT COALESCE(SUM(total),0) AS revenue, COUNT(*) AS orders FROM orders WHERE created_at >= DATE_SUB(NOW(), INTERVAL 30 DAY) AND status != 'cancelled'"
    );
    const [[resWeek]] = await pool.execute(
      "SELECT COUNT(*) AS reservations FROM reservations WHERE created_at >= DATE_SUB(NOW(), INTERVAL 7 DAY)"
    );
    const [[pending]] = await pool.execute(
      "SELECT COUNT(*) AS pending FROM orders WHERE status IN ('pending','preparing')"
    );
    const [[staffCount]] = await pool.execute("SELECT COUNT(*) AS total FROM staff");

    res.json({
      week: { revenue: Number(week.revenue), orders: week.orders },
      month: { revenue: Number(month.revenue), orders: month.orders },
      reservationsThisWeek: resWeek.reservations,
      pendingOrders: pending.pending,
      totalStaff: staffCount.total
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

router.get('/recent-orders', async (req, res) => {
  try {
    const [rows] = await pool.execute(
      'SELECT id, customer_name, total, status, source, table_number, created_at FROM orders ORDER BY created_at DESC LIMIT 10'
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

router.get('/recent-reservations', async (req, res) => {
  try {
    const [rows] = await pool.execute(
      'SELECT id, customer_name, reservation_date, reservation_time, guests FROM reservations ORDER BY created_at DESC LIMIT 10'
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;