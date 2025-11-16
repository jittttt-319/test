const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../config/database');

// User Registration
router.post('/register', async (req, res) => {
  try {
    const { username, email, password } = req.body;

    // Validate required fields
    if (!username || !email || !password) {
      return res.status(400).json({ error: 'Username, email, and password are required' });
    }

    // Check if user exists
    const [existing] = await db.query('SELECT * FROM users WHERE username = ? OR email = ?', [username, email]);
    if (existing.length > 0) {
      return res.status(400).json({ error: 'Username or email already exists' });
    }

    // Hash password
    const password_hash = await bcrypt.hash(password, 10);

    // Generate application number
    const application_number = 'APP' + Date.now();

    // Extract names from email if not provided
    const emailUsername = email.split('@')[0];
    const first_name = emailUsername.split('.')[0] || username;
    const last_name = emailUsername.split('.')[1] || '';

    // Insert user with minimal required data
    const [result] = await db.query(
      `INSERT INTO users (application_number, username, email, password_hash, first_name, last_name, date_of_birth) 
       VALUES (?, ?, ?, ?, ?, ?, '2000-01-01')`,
      [application_number, username, email, password_hash, first_name, last_name]
    );

    res.status(201).json({ 
      message: 'User registered successfully',
      application_number,
      user_id: result.insertId
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// User Login
router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;

    // Find user
    const [users] = await db.query('SELECT * FROM users WHERE username = ? AND is_active = 1', [username]);
    if (users.length === 0) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const user = users[0];

    // Verify password
    const isValid = await bcrypt.compare(password, user.password_hash);
    if (!isValid) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Update last login
    await db.query('UPDATE users SET last_login = NOW() WHERE user_id = ?', [user.user_id]);

    // Generate token
    const token = jwt.sign(
      { user_id: user.user_id, username: user.username, role: 'user' },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.json({
      message: 'Login successful',
      token,
      user: {
        user_id: user.user_id,
        username: user.username,
        email: user.email,
        first_name: user.first_name,
        last_name: user.last_name,
        application_number: user.application_number,
        role: 'user'
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Admin Login
router.post('/admin/login', async (req, res) => {
  try {
    const { username, password } = req.body;

    // Find admin
    const [admins] = await db.query('SELECT * FROM admins WHERE username = ? AND is_active = 1', [username]);
    if (admins.length === 0) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const admin = admins[0];

    // Verify password
    const isValid = await bcrypt.compare(password, admin.password_hash);
    if (!isValid) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Update last login
    await db.query('UPDATE admins SET last_login = NOW() WHERE admin_id = ?', [admin.admin_id]);

    // Generate token
    const token = jwt.sign(
      { admin_id: admin.admin_id, username: admin.username, role: 'admin', department_id: admin.department_id },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.json({
      message: 'Admin login successful',
      token,
      admin: {
        admin_id: admin.admin_id,
        username: admin.username,
        email: admin.email,
        first_name: admin.first_name,
        last_name: admin.last_name,
        role: 'admin',
        department_id: admin.department_id
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
