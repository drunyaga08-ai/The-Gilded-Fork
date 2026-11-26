const express = require('express');
const router = express.Router();
const { createReservation, getReservationsByEmail } = require('../models/reservationModel');

router.post('/', async (req, res) => {
  try {
    const data = req.body;
    if (!data.customer_name || !data.customer_email || !data.reservation_date || !data.reservation_time || !data.guests) {
      return res.status(400).json({ error: 'Missing required fields' });
    }
    const id = await createReservation(data);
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