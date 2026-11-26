const pool = require('../config/db');

async function createOrder({ customer_name, customer_email, allergies, special_occasion, source, table_number, items }) {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const subtotal = items.reduce((s, i) => s + i.price * i.quantity, 0);
    const total = +(subtotal * 1.08).toFixed(2);

    const [r] = await conn.execute(
      `INSERT INTO orders
       (customer_name, customer_email, total, allergies, special_occasion, source, table_number)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        customer_name,
        customer_email || null,
        total,
        allergies || null,
        special_occasion || null,
        source || 'customer',
        table_number || null
      ]
    );
    const orderId = r.insertId;
    for (const item of items) {
      await conn.execute(
        'INSERT INTO order_items (order_id, item_name, unit_price, quantity) VALUES (?, ?, ?, ?)',
        [orderId, item.name, item.price, item.quantity]
      );
    }
    await conn.commit();
    return { orderId, total };
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}

async function getOrderById(id) {
  const [orders] = await pool.execute('SELECT * FROM orders WHERE id = ?', [id]);
  if (!orders.length) return null;
  const [items] = await pool.execute('SELECT * FROM order_items WHERE order_id = ?', [id]);
  return { ...orders[0], items };
}

module.exports = { createOrder, getOrderById };