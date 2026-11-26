const express = require('express');
const router = express.Router();
const pool = require('../config/db');

// GET all pending/preparing orders for kitchen view
router.get('/orders', async (req, res) => {
  try {
    const [orders] = await pool.execute(
      `SELECT id, customer_name, total, status, source, table_number, allergies, special_occasion, created_at
       FROM orders
       WHERE status IN ('pending','preparing')
       ORDER BY created_at ASC`
    );
    const result = [];
    for (const o of orders) {
      const [items] = await pool.execute(
        'SELECT item_name, quantity FROM order_items WHERE order_id = ?',
        [o.id]
      );
      result.push({ ...o, items });
    }
    res.json(result);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// PUT mark order as preparing / completed
router.put('/orders/:id/status', async (req, res) => {
  try {
    const { status } = req.body;
    if (!['pending', 'preparing', 'completed'].includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }
    await pool.execute('UPDATE orders SET status = ? WHERE id = ?', [status, req.params.id]);
    res.json({ message: 'Updated' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;