const express = require('express');
const router = express.Router();
const db = require('../config/database');
const { verifyToken, isAdmin } = require('../middleware/auth');

// Get all staff
router.get('/', verifyToken, isAdmin, async (req, res) => {
  try {
    const [staff] = await db.query(
      `SELECT s.*, f.faculty_name, f.faculty_code 
       FROM staff s
       LEFT JOIN faculties f ON s.faculty_id = f.faculty_id
       WHERE s.is_active = 1
       ORDER BY s.created_at DESC`
    );
    res.json(staff);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create staff
router.post('/', verifyToken, isAdmin, async (req, res) => {
  try {
    const { faculty_id, first_name, last_name, email, phone_number, position, specialization, office_location, hire_date } = req.body;
    
    const [result] = await db.query(
      `INSERT INTO staff (faculty_id, first_name, last_name, email, phone_number, position, specialization, office_location, hire_date) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [faculty_id, first_name, last_name, email, phone_number, position, specialization, office_location, hire_date]
    );
    
    res.status(201).json({ 
      message: 'Staff member created successfully',
      staff_id: result.insertId
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update staff
router.put('/:id', verifyToken, isAdmin, async (req, res) => {
  try {
    const { faculty_id, first_name, last_name, email, phone_number, position, specialization, office_location, hire_date } = req.body;
    
    await db.query(
      `UPDATE staff 
       SET faculty_id = ?, first_name = ?, last_name = ?, email = ?, phone_number = ?, 
           position = ?, specialization = ?, office_location = ?, hire_date = ?
       WHERE staff_id = ?`,
      [faculty_id, first_name, last_name, email, phone_number, position, specialization, office_location, hire_date, req.params.id]
    );
    
    res.json({ message: 'Staff member updated successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete staff
router.delete('/:id', verifyToken, isAdmin, async (req, res) => {
  try {
    await db.query('UPDATE staff SET is_active = 0 WHERE staff_id = ?', [req.params.id]);
    res.json({ message: 'Staff member deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;

