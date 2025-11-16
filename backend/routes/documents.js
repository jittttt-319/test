const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const db = require('../config/database');
const { verifyToken, isAdmin } = require('../middleware/auth');

// Create uploads directory if it doesn't exist
const uploadDir = path.join(__dirname, '../uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Configure multer for file upload
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const fileFilter = (req, file, cb) => {
  // Accept pdf, doc, docx, jpg, jpeg, png
  const allowedTypes = /pdf|doc|docx|jpg|jpeg|png/;
  const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
  const mimetype = allowedTypes.test(file.mimetype);
  
  if (extname && mimetype) {
    return cb(null, true);
  } else {
    cb(new Error('Only PDF, DOC, DOCX, JPG, JPEG, and PNG files are allowed!'));
  }
};

const upload = multer({
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: fileFilter
});

// Upload document with file
router.post('/upload', verifyToken, upload.single('document'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const { document_type } = req.body;
    const user_id = req.user.user_id;
    const document_name = req.file.originalname;
    const file_path = req.file.path;
    const file_size_kb = Math.round(req.file.size / 1024);

    const [result] = await db.query(
      `INSERT INTO documents (user_id, document_type, document_name, file_path, file_size_kb) 
       VALUES (?, ?, ?, ?, ?)`,
      [user_id, document_type, document_name, file_path, file_size_kb]
    );

    res.status(201).json({ 
      message: 'Document uploaded successfully',
      document_id: result.insertId,
      document: {
        document_id: result.insertId,
        document_name,
        document_type,
        file_size_kb
      }
    });
  } catch (error) {
    // Delete uploaded file if database insert fails
    if (req.file && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }
    res.status(500).json({ error: error.message });
  }
});

// Get user's documents
router.get('/my-documents', verifyToken, async (req, res) => {
  try {
    const [documents] = await db.query(
      'SELECT * FROM documents WHERE user_id = ? ORDER BY upload_date DESC',
      [req.user.user_id]
    );

    res.json(documents);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get all documents (Admin only)
router.get('/', verifyToken, isAdmin, async (req, res) => {
  try {
    const [documents] = await db.query(
      `SELECT d.*, u.first_name, u.last_name, u.email 
       FROM documents d 
       LEFT JOIN users u ON d.user_id = u.user_id 
       ORDER BY d.upload_date DESC`
    );

    res.json(documents);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Verify document (Admin only)
router.put('/:id/verify', verifyToken, isAdmin, async (req, res) => {
  try {
    const { verification_status } = req.body;
    const admin_id = req.user.admin_id;

    await db.query(
      'UPDATE documents SET verification_status = ?, verified_by = ? WHERE document_id = ?',
      [verification_status, admin_id, req.params.id]
    );

    res.json({ message: 'Document verification updated' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// View document inline (Admin only) - supports token in query param for iframe/img access
router.get('/view/:id', async (req, res) => {
  try {
    // Get token from query parameter (for iframe/img) or Authorization header
    const jwt = require('jsonwebtoken');
    let token = req.query.token || req.header('Authorization')?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({ error: 'Access denied. No token provided.' });
    }

    // Verify token
    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (err) {
      return res.status(401).json({ error: 'Invalid token' });
    }

    // Check if user is admin
    if (decoded.role !== 'admin') {
      return res.status(403).json({ error: 'Access denied. Admin only.' });
    }

    // Get document
    const [docs] = await db.query('SELECT * FROM documents WHERE document_id = ?', [req.params.id]);
    
    if (docs.length === 0) {
      return res.status(404).json({ error: 'Document not found' });
    }
    
    const document = docs[0];
    const fs = require('fs');
    const path = require('path');
    
    if (!fs.existsSync(document.file_path)) {
      return res.status(404).json({ error: 'File not found on server' });
    }
    
    // Set content type based on file extension
    const ext = path.extname(document.document_name).toLowerCase();
    const contentTypeMap = {
      '.pdf': 'application/pdf',
      '.jpg': 'image/jpeg',
      '.jpeg': 'image/jpeg',
      '.png': 'image/png',
      '.gif': 'image/gif',
      '.doc': 'application/msword',
      '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    };
    
    const contentType = contentTypeMap[ext] || 'application/octet-stream';
    
    // Set headers for inline viewing
    res.setHeader('Content-Type', contentType);
    res.setHeader('Content-Disposition', `inline; filename="${document.document_name}"`);
    
    // Stream the file
    const fileStream = fs.createReadStream(document.file_path);
    fileStream.pipe(res);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Download document (Admin only)
router.get('/download/:id', verifyToken, isAdmin, async (req, res) => {
  try {
    const [docs] = await db.query('SELECT * FROM documents WHERE document_id = ?', [req.params.id]);
    
    if (docs.length === 0) {
      return res.status(404).json({ error: 'Document not found' });
    }
    
    const document = docs[0];
    const fs = require('fs');
    
    if (!fs.existsSync(document.file_path)) {
      return res.status(404).json({ error: 'File not found on server' });
    }
    
    res.download(document.file_path, document.document_name);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete document (Admin only)
router.delete('/:id', verifyToken, isAdmin, async (req, res) => {
  try {
    // Get document file path before deleting
    const [docs] = await db.query('SELECT file_path FROM documents WHERE document_id = ?', [req.params.id]);
    
    // Delete from database
    await db.query('DELETE FROM documents WHERE document_id = ?', [req.params.id]);
    
    // Delete file from filesystem if it exists
    if (docs.length > 0 && docs[0].file_path) {
      const fs = require('fs');
      if (fs.existsSync(docs[0].file_path)) {
        fs.unlinkSync(docs[0].file_path);
      }
    }
    
    res.json({ message: 'Document deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
