const express = require('express');
const router = express.Router();
const db = require('../config/database');
const { verifyToken, isAdmin } = require('../middleware/auth');

// Get all active faculties
router.get('/', async (req, res) => {
  try {
    const [faculties] = await db.query(
      'SELECT * FROM faculties WHERE is_active = 1 ORDER BY faculty_name'
    );

    res.json(faculties);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create faculty
router.post('/', verifyToken, isAdmin, async (req, res) => {
  try {
    const { faculty_name, faculty_code, dean_name, contact_email, contact_phone, building_location } = req.body;
    
    const [result] = await db.query(
      `INSERT INTO faculties (faculty_name, faculty_code, dean_name, contact_email, contact_phone, building_location) 
       VALUES (?, ?, ?, ?, ?, ?)`,
      [faculty_name, faculty_code, dean_name, contact_email, contact_phone, building_location]
    );
    
    res.status(201).json({ 
      message: 'Faculty created successfully',
      faculty_id: result.insertId
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update faculty
router.put('/:id', verifyToken, isAdmin, async (req, res) => {
  try {
    const { faculty_name, faculty_code, dean_name, contact_email, contact_phone, building_location } = req.body;
    
    await db.query(
      `UPDATE faculties 
       SET faculty_name = ?, faculty_code = ?, dean_name = ?, contact_email = ?, contact_phone = ?, building_location = ?
       WHERE faculty_id = ?`,
      [faculty_name, faculty_code, dean_name, contact_email, contact_phone, building_location, req.params.id]
    );
    
    res.json({ message: 'Faculty updated successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete faculty (soft delete)
router.delete('/:id', verifyToken, isAdmin, async (req, res) => {
  try {
    await db.query('UPDATE faculties SET is_active = 0 WHERE faculty_id = ?', [req.params.id]);
    res.json({ message: 'Faculty deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
