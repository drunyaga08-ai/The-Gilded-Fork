const express = require('express');
const router = express.Router();
const { createReservation, getReservationsByEmail } = require('../models/reservationModel');

router.post('/', async (req, res) => {
  try {
    const d = req.body;
    if (!d.customer_name || !d.customer_email || !d.reservation_date || !d.reservation_time || !d.guests) {
      return res.status(400).json({ error: 'Missing required fields' });
    }
    const id = await createReservation(d);
    res.status(201).json({ message: 'Reservation created', id });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Could not create reservation' });
  }
});

router.get('/', async (req, res) => {
  try {
    const { email } = req.query;
    if (!email) return res.status(400).json({ error: 'Email required' });
    const rows = await getReservationsByEmail(email);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;