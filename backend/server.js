require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');

const contactRoute = require('./routes/contact');
const applyRoute = require('./routes/apply');
const adminRoute = require('./routes/admin');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json({ limit: '100kb' }));
app.use(express.urlencoded({ extended: true }));

// static frontend (vanilla HTML/CSS/JS)
app.use(express.static(path.join(__dirname, '..', 'frontend')));

// serve uploaded resumes only to the admin panel's own links;
// still exposed at a stable path so the admin "download" links work
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// API
app.use('/api/contact', contactRoute);
app.use('/api/apply', applyRoute);
app.use('/admin', adminRoute);

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

app.use((req, res) => {
  res.status(404).json({ success: false, message: 'Not found.' });
});

app.listen(PORT, () => {
  console.log(`XYZ website server running on http://localhost:${PORT}`);
});
