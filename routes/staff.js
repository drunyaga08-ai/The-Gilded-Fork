const express = require('express');
const router = express.Router();
const { findStaff } = require('../models/staffModel');

router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) {
      return res.status(400).json({ error: 'Username and password required' });
    }
    const user = await findStaff(username, password);
    if (!user) return res.status(401).json({ error: 'Invalid credentials' });
    res.json({ message: 'Login OK', user });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;