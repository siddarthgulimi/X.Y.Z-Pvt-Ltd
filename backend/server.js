require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static frontend files (Points one level up to the frontend folder)
app.use(express.static(path.join(__dirname, '../frontend')));

// Serve upload files
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Import Routes (Directly from local routes folder)
const contactRoutes = require('./routes/contact');
const applyRoutes = require('./routes/apply');
const adminRoutes = require('./routes/admin');
const navigatorRoutes = require('./routes/navigator');
const authRoutes = require('./routes/auth');
const enquiryRoutes = require('./routes/enquiries');

// Mount API Endpoints
app.use('/api/navigate', navigatorRoutes);
app.use('/api/contact', contactRoutes);
app.use('/api/apply', applyRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/enquiries', enquiryRoutes);

// Fallback route to serve index.html
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, '../frontend', 'index.html'));
});

// Start Server
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});