const express = require('express');
const router = express.Router();
const { getWeeklySchedule, getAllStaff, createShift } = require('../models/scheduleModel');

router.get('/week', async (req, res) => {
  try {
    const start = req.query.start || new Date().toISOString().split('T')[0];
    const rows = await getWeeklySchedule(start);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

router.get('/staff', async (req, res) => {
  try {
    const rows = await getAllStaff();
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

router.post('/shift', async (req, res) => {
  try {
    const { staff_id, shift_date, start_time, end_time, role, notes } = req.body;
    if (!staff_id || !shift_date || !start_time || !end_time || !role) {
      return res.status(400).json({ error: 'Missing fields' });
    }
    const id = await createShift({ staff_id, shift_date, start_time, end_time, role, notes });
    res.status(201).json({ message: 'Shift added', id });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;