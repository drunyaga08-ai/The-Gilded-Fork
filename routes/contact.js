const express = require('express');
const router = express.Router();
const { createMessage, getAllMessages } = require('../models/messageModel');

router.post('/', async (req, res) => {
  try {
    const { sender_name, sender_email, sender_phone, subject, body } = req.body;
    if (!sender_name || !body) return res.status(400).json({ error: 'Name and message required' });
    const id = await createMessage({ sender_name, sender_email, sender_phone, subject, body });
    res.status(201).json({ message: 'Message sent', id });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Could not send message' });
  }
});

router.get('/', async (req, res) => {
  try {
    const rows = await getAllMessages();
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;