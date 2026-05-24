const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { query, get } = require('../config/database');

const docDir = path.join(__dirname, '..', 'uploads', 'documents');
if (!fs.existsSync(docDir)) fs.mkdirSync(docDir, { recursive: true });

const storage = multer.diskStorage({
  destination: docDir,
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `doc_${Date.now()}_${Math.random().toString(36).slice(2, 8)}${ext}`);
  }
});
const upload = multer({ storage, limits: { fileSize: 10 * 1024 * 1024 } });

router.get('/:employeeId', (req, res) => {
  const docs = query('SELECT * FROM employee_documents WHERE employee_id = ? ORDER BY created_at DESC', [req.params.employeeId]);
  res.json(docs);
});

router.post('/:employeeId/upload', upload.single('file'), (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No file uploaded' });
  const { name, type } = req.body;
  query(
    'INSERT INTO employee_documents (employee_id, name, type, file_path, file_size, uploaded_by) VALUES (?, ?, ?, ?, ?, ?)',
    [req.params.employeeId, name || req.file.originalname, type || path.extname(req.file.originalname).slice(1),
     `/uploads/documents/${req.file.filename}`, req.file.size, req.user.id]
  );
  res.status(201).json({ message: 'Uploaded', file: req.file.filename });
});

router.delete('/:id', (req, res) => {
  const doc = get('SELECT * FROM employee_documents WHERE id = ?', [req.params.id]);
  if (!doc) return res.status(404).json({ error: 'Document not found' });
  const filePath = path.join(__dirname, '..', doc.file_path);
  if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
  query('DELETE FROM employee_documents WHERE id = ?', [req.params.id]);
  res.json({ message: 'Deleted' });
});

module.exports = router;
