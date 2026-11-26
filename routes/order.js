const express = require('express');
const router = express.Router();
const { createOrder, getOrderById } = require('../models/orderModel');

router.post('/', async (req, res) => {
  try {
    const { customer_name, customer_email, allergies, special_occasion, source, table_number, items } = req.body;
    if (!customer_name || !Array.isArray(items) || !items.length) {
      return res.status(400).json({ error: 'Missing name or items' });
    }
    const result = await createOrder({
      customer_name, customer_email, allergies, special_occasion, source, table_number, items
    });
    res.status(201).json({ message: 'Order placed', ...result });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Could not place order' });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const order = await getOrderById(req.params.id);
    if (!order) return res.status(404).json({ error: 'Not found' });
    res.json(order);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;