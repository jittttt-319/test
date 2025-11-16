const express = require('express');
const router = express.Router();
const db = require('../config/database');
const { verifyToken, isAdmin } = require('../middleware/auth');

// Enroll student (Admin only)
router.post('/', verifyToken, isAdmin, async (req, res) => {
  try {
    const { user_id, application_id, program_id, enrollment_date, expected_graduation_date } = req.body;

    // Generate student number
    const student_number = 'STU' + Date.now();

    const [result] = await db.query(
      `INSERT INTO enrolled_students (user_id, application_id, program_id, student_number, enrollment_date, expected_graduation_date) 
       VALUES (?, ?, ?, ?, ?, ?)`,
      [user_id, application_id, program_id, student_number, enrollment_date, expected_graduation_date]
    );

    res.status(201).json({ 
      message: 'Student enrolled successfully',
      enrollment_id: result.insertId,
      student_number
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get all enrolled students (Admin only)
router.get('/', verifyToken, isAdmin, async (req, res) => {
  try {
    const [students] = await db.query(
      `SELECT es.*, u.first_name, u.last_name, u.email, p.program_name 
       FROM enrolled_students es
       JOIN users u ON es.user_id = u.user_id
       JOIN programs p ON es.program_id = p.program_id
       ORDER BY es.enrollment_date DESC`
    );

    res.json(students);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
