const express = require('express');
const router = express.Router();
const db = require('../config/database');
const { verifyToken, isAdmin } = require('../middleware/auth');

// Get all active departments
router.get('/', async (req, res) => {
  try {
    const [departments] = await db.query(
      'SELECT * FROM departments WHERE is_active = 1 ORDER BY department_name'
    );

    res.json(departments);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create department
router.post('/', verifyToken, isAdmin, async (req, res) => {
  try {
    const { department_name, department_code, contact_email, contact_phone, office_location, description } = req.body;
    
    const [result] = await db.query(
      `INSERT INTO departments (department_name, department_code, contact_email, contact_phone, office_location, description) 
       VALUES (?, ?, ?, ?, ?, ?)`,
      [department_name, department_code, contact_email, contact_phone, office_location, description]
    );
    
    res.status(201).json({ 
      message: 'Department created successfully',
      department_id: result.insertId
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update department
router.put('/:id', verifyToken, isAdmin, async (req, res) => {
  try {
    const { department_name, department_code, contact_email, contact_phone, office_location, description } = req.body;
    
    await db.query(
      `UPDATE departments 
       SET department_name = ?, department_code = ?, contact_email = ?, contact_phone = ?, office_location = ?, description = ?
       WHERE department_id = ?`,
      [department_name, department_code, contact_email, contact_phone, office_location, description, req.params.id]
    );
    
    res.json({ message: 'Department updated successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete department (soft delete)
router.delete('/:id', verifyToken, isAdmin, async (req, res) => {
  try {
    await db.query('UPDATE departments SET is_active = 0 WHERE department_id = ?', [req.params.id]);
    res.json({ message: 'Department deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
