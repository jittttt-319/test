const express = require('express');
const router = express.Router();
const db = require('../config/database');
const { verifyToken, isAdmin } = require('../middleware/auth');

// Get all active programs
router.get('/', async (req, res) => {
  try {
    const [programs] = await db.query(
      `SELECT p.*, f.faculty_name, f.faculty_code 
       FROM programs p
       JOIN faculties f ON p.faculty_id = f.faculty_id
       WHERE p.is_active = 1
       ORDER BY f.faculty_name, p.program_name`
    );

    res.json(programs);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get program by ID
router.get('/:id', async (req, res) => {
  try {
    const [programs] = await db.query(
      `SELECT p.*, f.faculty_name 
       FROM programs p
       JOIN faculties f ON p.faculty_id = f.faculty_id
       WHERE p.program_id = ?`,
      [req.params.id]
    );

    if (programs.length === 0) {
      return res.status(404).json({ error: 'Program not found' });
    }

    res.json(programs[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create program
router.post('/', verifyToken, isAdmin, async (req, res) => {
  try {
    const { program_name, program_code, faculty_id, degree_level, duration_years, description } = req.body;
    
    const [result] = await db.query(
      `INSERT INTO programs (program_name, program_code, faculty_id, degree_level, duration_years, description) 
       VALUES (?, ?, ?, ?, ?, ?)`,
      [program_name, program_code, faculty_id, degree_level, duration_years, description]
    );
    
    res.status(201).json({ 
      message: 'Program created successfully',
      program_id: result.insertId
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update program
router.put('/:id', verifyToken, isAdmin, async (req, res) => {
  try {
    const { program_name, program_code, faculty_id, degree_level, duration_years, description } = req.body;
    
    await db.query(
      `UPDATE programs 
       SET program_name = ?, program_code = ?, faculty_id = ?, degree_level = ?, duration_years = ?, description = ?
       WHERE program_id = ?`,
      [program_name, program_code, faculty_id, degree_level, duration_years, description, req.params.id]
    );
    
    res.json({ message: 'Program updated successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete program (soft delete)
router.delete('/:id', verifyToken, isAdmin, async (req, res) => {
  try {
    await db.query('UPDATE programs SET is_active = 0 WHERE program_id = ?', [req.params.id]);
    res.json({ message: 'Program deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
