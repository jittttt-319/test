const express = require('express');
const router = express.Router();
const db = require('../config/database');
const { verifyToken, isAdmin } = require('../middleware/auth');

// Get all payments (Admin only)
router.get('/', verifyToken, isAdmin, async (req, res) => {
  try {
    const [payments] = await db.query(
      `SELECT p.*, u.first_name, u.last_name, u.email 
       FROM payments p 
       LEFT JOIN users u ON p.user_id = u.user_id 
       ORDER BY p.created_at DESC`
    );
    res.json(payments);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete payment (Admin only)
router.delete('/:id', verifyToken, isAdmin, async (req, res) => {
  try {
    await db.query('DELETE FROM payments WHERE payment_id = ?', [req.params.id]);
    res.json({ message: 'Payment deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create payment
router.post('/', verifyToken, async (req, res) => {
  try {
    const { application_id, payment_type, amount, payment_method } = req.body;
    const user_id = req.user.user_id;
    const transaction_id = 'TXN' + Date.now();

    const [result] = await db.query(
      `INSERT INTO payments (user_id, application_id, payment_type, amount, payment_method, transaction_id, payment_status) 
       VALUES (?, ?, ?, ?, ?, ?, 'completed')`,
      [user_id, application_id, payment_type, amount, payment_method, transaction_id]
    );

    // Update payment date
    await db.query(
      'UPDATE payments SET payment_date = NOW() WHERE payment_id = ?',
      [result.insertId]
    );

    res.status(201).json({ 
      message: 'Payment processed successfully',
      payment_id: result.insertId,
      transaction_id
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get user's payments
router.get('/my-payments', verifyToken, async (req, res) => {
  try {
    const [payments] = await db.query(
      'SELECT * FROM payments WHERE user_id = ? ORDER BY created_at DESC',
      [req.user.user_id]
    );

    res.json(payments);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
