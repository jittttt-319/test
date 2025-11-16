const express = require('express');
const router = express.Router();
const db = require('../config/database');
const { verifyToken, isAdmin } = require('../middleware/auth');

// Get admin profile
router.get('/profile', verifyToken, isAdmin, async (req, res) => {
  try {
    const [admins] = await db.query(
      `SELECT a.admin_id, a.username, a.email, a.first_name, a.last_name, a.role, a.faculty_id, f.faculty_name 
       FROM admins a
       LEFT JOIN faculties f ON a.faculty_id = f.faculty_id
       WHERE a.admin_id = ?`,
      [req.user.admin_id]
    );

    if (admins.length === 0) {
      return res.status(404).json({ error: 'Admin not found' });
    }

    res.json(admins[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
