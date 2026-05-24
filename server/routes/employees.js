const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const { query, get } = require('../config/database');

const photoStorage = multer.diskStorage({
  destination: path.join(__dirname, '..', 'uploads'),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `emp_${req.params.id}${ext}`);
  }
});
const upload = multer({ storage: photoStorage, limits: { fileSize: 2 * 1024 * 1024 }, fileFilter: (req, file, cb) => {
  if (!file.mimetype.startsWith('image/')) return cb(new Error('Only images allowed'));
  cb(null, true);
} });

router.get('/', (req, res) => {
  res.json(query(`
    SELECT e.*, d.name as department_name, p.title as position_title
    FROM employees e
    LEFT JOIN departments d ON e.department_id = d.id
    LEFT JOIN positions p ON e.position_id = p.id
    ORDER BY e.last_name, e.first_name
  `));
});

router.get('/:id', (req, res) => {
  const rows = query(`
    SELECT e.*, d.name as department_name, p.title as position_title
    FROM employees e
    LEFT JOIN departments d ON e.department_id = d.id
    LEFT JOIN positions p ON e.position_id = p.id
    WHERE e.id = ?
  `, [req.params.id]);
  if (rows.length === 0) return res.status(404).json({ error: 'Employee not found' });
  res.json(rows[0]);
});

router.post('/', (req, res) => {
  const { employee_code, first_name, last_name, email, phone, gender, date_of_birth, hire_date, department_id, position_id, salary, address } = req.body;
  if (!employee_code || !first_name || !last_name || !email || !hire_date) {
    return res.status(400).json({ error: 'Required fields missing' });
  }
  try {
    const result = query(`
      INSERT INTO employees (employee_code, first_name, last_name, email, phone, gender, date_of_birth, hire_date, department_id, position_id, salary, address)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [employee_code, first_name, last_name, email, phone, gender, date_of_birth, hire_date, department_id || null, position_id || null, salary || 0, address]);
    res.status(201).json({ id: result.lastInsertRowid });
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

router.put('/:id', (req, res) => {
  const { first_name, last_name, email, phone, gender, date_of_birth, hire_date, department_id, position_id, salary, status, address } = req.body;
  const result = query(`
    UPDATE employees SET first_name=?, last_name=?, email=?, phone=?, gender=?, date_of_birth=?, hire_date=?, department_id=?, position_id=?, salary=?, status=?, address=?
    WHERE id=?
  `, [first_name, last_name, email, phone, gender, date_of_birth, hire_date, department_id || null, position_id || null, salary || 0, status || 'active', address, req.params.id]);
  if (result.changes === 0) return res.status(404).json({ error: 'Employee not found' });
  res.json({ message: 'Updated' });
});

router.delete('/:id', (req, res) => {
  const result = query('DELETE FROM employees WHERE id = ?', [req.params.id]);
  if (result.changes === 0) return res.status(404).json({ error: 'Employee not found' });
  res.json({ message: 'Deleted' });
});

router.post('/:id/photo', upload.single('photo'), (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No file uploaded' });
  const photoPath = `/uploads/${req.file.filename}`;
  query('UPDATE employees SET photo = ? WHERE id = ?', [photoPath, req.params.id]);
  res.json({ photo: photoPath });
});

module.exports = router;
