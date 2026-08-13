
const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const pool = require('../db/pool'); 

const router = express.Router();

// 1. User Sign Up
router.post('/signup', async (req, res) => {
    const { email, password } = req.body;

    try {
        // Encrypt the password (salt 10 rounds)
        const hashedPassword = await bcrypt.hash(password, 10);
        
        // Save to database
        const newUser = await pool.query(
            'INSERT INTO users (email, password_hash) VALUES ($1, $2) RETURNING id, email',
            [email, hashedPassword]
        );
        
        res.status(201).json({ success: true, message: 'Account created successfully!', user: newUser.rows[0] });
    } catch (err) {
        console.error('Signup Error:', err.message);
        res.status(500).json({ success: false, message: 'Email might already exist.' });
    }
});

// 2. User Login
router.post('/login', async (req, res) => {
    const { email, password } = req.body;

    try {
        // Find the user by email
        const user = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
        if (user.rows.length === 0) {
            return res.status(400).json({ success: false, message: 'User not found.' });
        }

        // Compare entered password with the hashed password in the database
        const validPassword = await bcrypt.compare(password, user.rows[0].password_hash);
        if (!validPassword) {
            return res.status(400).json({ success: false, message: 'Invalid password.' });
        }

        // Generate a login token that expires in 2 hours
        const token = jwt.sign({ id: user.rows[0].id }, process.env.JWT_SECRET, { expiresIn: '2h' });
        
        res.json({ success: true, message: 'Logged in successfully!', token, userId: user.rows[0].id });
    } catch (err) {
        console.error('Login Error:', err.message);
        res.status(500).json({ success: false, message: 'Server error during login.' });
    }
});

module.exports = router;