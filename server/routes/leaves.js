const express = require('express');
const router = express.Router();
const { query, get } = require('../config/database');

router.get('/', (req, res) => {
  const { employee_id, status } = req.query;
  let sql = `
    SELECT l.*, e.first_name, e.last_name, e.employee_code
    FROM leaves l
    JOIN employees e ON l.employee_id = e.id
    WHERE 1=1
  `;
  const params = [];
  if (employee_id) { sql += ' AND l.employee_id = ?'; params.push(employee_id); }
  if (status) { sql += ' AND l.status = ?'; params.push(status); }
  sql += ' ORDER BY l.created_at DESC';
  res.json(query(sql, params));
});

router.post('/', (req, res) => {
  const { employee_id, leave_type, start_date, end_date, reason } = req.body;
  if (!employee_id || !leave_type || !start_date || !end_date) {
    return res.status(400).json({ error: 'Missing required fields' });
  }
  const result = query(`
    INSERT INTO leaves (employee_id, leave_type, start_date, end_date, reason)
    VALUES (?, ?, ?, ?, ?)
  `, [employee_id, leave_type, start_date, end_date, reason]);
  res.status(201).json({ id: result.lastInsertRowid });
});

router.put('/:id/status', (req, res) => {
  const { status } = req.body;
  if (!['pending', 'approved', 'rejected'].includes(status)) {
    return res.status(400).json({ error: 'Invalid status' });
  }
  const result = query('UPDATE leaves SET status = ?, approved_by = ? WHERE id = ?',
    [status, req.user.id, req.params.id]);
  if (result.changes === 0) return res.status(404).json({ error: 'Leave not found' });
  res.json({ message: 'Updated' });
});

module.exports = router;
