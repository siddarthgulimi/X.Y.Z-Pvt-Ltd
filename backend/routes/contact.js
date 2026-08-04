const express = require('express');
const pool = require('../db/pool');

const router = express.Router();

const VALID_SERVICES = [
  'Consulting',
  'Human Resource Solutions',
  'Software Development',
  'AI & Innovative Solutions',
  'Cybersecurity',
];

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// POST /api/contact
router.post('/', async (req, res) => {
  const { name, email, service, message } = req.body || {};

  if (!name || !email || !service || !message) {
    return res.status(400).json({ success: false, message: 'All fields are required.' });
  }
  if (typeof name !== 'string' || name.trim().length < 2 || name.length > 200) {
    return res.status(400).json({ success: false, message: 'Please provide a valid name.' });
  }
  if (typeof email !== 'string' || !EMAIL_RE.test(email) || email.length > 320) {
    return res.status(400).json({ success: false, message: 'Please provide a valid email address.' });
  }
  if (!VALID_SERVICES.includes(service)) {
    return res.status(400).json({ success: false, message: 'Please select a valid service.' });
  }
  if (typeof message !== 'string' || message.trim().length < 5 || message.length > 5000) {
    return res.status(400).json({ success: false, message: 'Message must be between 5 and 5000 characters.' });
  }

  try {
    // Parameterised query — never string-concatenate user input into SQL.
    await pool.query(
      'INSERT INTO enquiries (name, email, service, message) VALUES ($1, $2, $3, $4)',
      [name.trim(), email.trim().toLowerCase(), service, message.trim()]
    );
    return res.status(200).json({ success: true, message: 'Enquiry received and logged successfully.' });
  } catch (err) {
    console.error('POST /api/contact error:', err.message);
    return res.status(500).json({ success: false, message: 'Something went wrong. Please try again later.' });
  }
});

module.exports = router;
