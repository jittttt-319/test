const express = require('express');
const router = express.Router();
const db = require('../config/database');
const { verifyToken, isAdmin } = require('../middleware/auth');

// Create application
router.post('/', verifyToken, async (req, res) => {
  try {
    const { program_id, admission_year } = req.body;
    const user_id = req.user.user_id;

    const [result] = await db.query(
      `INSERT INTO applications (user_id, program_id, application_date, admission_year) 
       VALUES (?, ?, CURDATE(), ?)`,
      [user_id, program_id, admission_year]
    );

    res.status(201).json({ 
      message: 'Application submitted successfully',
      application_id: result.insertId
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get user's applications
router.get('/my-applications', verifyToken, async (req, res) => {
  try {
    const [applications] = await db.query(
      `SELECT a.*, p.program_name, p.program_code, f.faculty_name 
       FROM applications a
       JOIN programs p ON a.program_id = p.program_id
       JOIN faculties f ON p.faculty_id = f.faculty_id
       WHERE a.user_id = ?
       ORDER BY a.created_at DESC`,
      [req.user.user_id]
    );

    res.json(applications);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get all applications (Admin only)
router.get('/', verifyToken, isAdmin, async (req, res) => {
  try {
    const [applications] = await db.query(
      `SELECT a.*, u.first_name, u.last_name, u.email, p.program_name, f.faculty_name 
       FROM applications a
       JOIN users u ON a.user_id = u.user_id
       JOIN programs p ON a.program_id = p.program_id
       JOIN faculties f ON p.faculty_id = f.faculty_id
       ORDER BY a.created_at DESC`
    );

    res.json(applications);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update application status (Admin only)
router.put('/:id/status', verifyToken, isAdmin, async (req, res) => {
  try {
    const { application_status, notes } = req.body;
    const application_id = req.params.id;
    const admin_id = req.user.admin_id;

    await db.query(
      `UPDATE applications 
       SET application_status = ?, reviewed_by = ?, notes = ?, updated_at = NOW()
       WHERE application_id = ?`,
      [application_status, admin_id, notes, application_id]
    );

    res.json({ message: 'Application status updated successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete application (Admin only)
router.delete('/:id', verifyToken, isAdmin, async (req, res) => {
  try {
    await db.query('DELETE FROM applications WHERE application_id = ?', [req.params.id]);
    res.json({ message: 'Application deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
