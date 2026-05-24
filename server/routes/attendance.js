const express = require('express');
const router = express.Router();
const { query, get } = require('../config/database');

router.get('/', (req, res) => {
  const { employee_id, date, start_date, end_date } = req.query;
  let sql = `
    SELECT a.*, e.first_name, e.last_name, e.employee_code
    FROM attendance a
    JOIN employees e ON a.employee_id = e.id
    WHERE 1=1
  `;
  const params = [];
  if (employee_id) { sql += ' AND a.employee_id = ?'; params.push(employee_id); }
  if (date) { sql += ' AND a.date = ?'; params.push(date); }
  if (start_date) { sql += ' AND a.date >= ?'; params.push(start_date); }
  if (end_date) { sql += ' AND a.date <= ?'; params.push(end_date); }
  sql += ' ORDER BY a.date DESC, e.last_name';
  res.json(query(sql, params));
});

router.post('/', (req, res) => {
  const { employee_id, date, clock_in, clock_out, status, notes } = req.body;
  if (!employee_id || !date) return res.status(400).json({ error: 'Employee and date required' });
  try {
    const result = query(`
      INSERT INTO attendance (employee_id, date, clock_in, clock_out, status, notes)
      VALUES (?, ?, ?, ?, ?, ?)
    `, [employee_id, date, clock_in || null, clock_out || null, status || 'present', notes]);
    res.status(201).json({ id: result.lastInsertRowid });
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

router.put('/:id', (req, res) => {
  const { clock_in, clock_out, status, notes } = req.body;
  const result = query('UPDATE attendance SET clock_in=?, clock_out=?, status=?, notes=? WHERE id=?',
    [clock_in, clock_out, status, notes, req.params.id]);
  if (result.changes === 0) return res.status(404).json({ error: 'Attendance not found' });
  res.json({ message: 'Updated' });
});

router.delete('/:id', (req, res) => {
  const result = query('DELETE FROM attendance WHERE id = ?', [req.params.id]);
  if (result.changes === 0) return res.status(404).json({ error: 'Attendance not found' });
  res.json({ message: 'Deleted' });
});

module.exports = router;
