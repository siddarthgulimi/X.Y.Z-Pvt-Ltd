const express = require('express');
const pool = require('../db/pool');
const router = express.Router();

// 1. File a new problem/enquiry (Triggered by the Chatbot/Form)
router.post('/', async (req, res) => {
    const { user_id, problem_statement } = req.body;

    try {
        const newEnquiry = await pool.query(
            'INSERT INTO enquiries (user_id, problem_statement) VALUES ($1, $2) RETURNING *',
            [user_id, problem_statement]
        );
        res.status(201).json({ success: true, enquiry: newEnquiry.rows[0] });
    } catch (err) {
        console.error('Enquiry Error:', err.message);
        res.status(500).json({ success: false, message: 'Failed to file enquiry.' });
    }
});

// 2. Get a user's specific history (To show on their dashboard)
router.get('/history/:userId', async (req, res) => {
    const { userId } = req.params;

    try {
        const history = await pool.query(
            'SELECT * FROM enquiries WHERE user_id = $1 ORDER BY created_at DESC', 
            [userId]
        );
        res.json({ success: true, history: history.rows });
    } catch (err) {
        console.error('History Error:', err.message);
        res.status(500).json({ success: false, message: 'Failed to fetch history.' });
    }
});

module.exports = router;