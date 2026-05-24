const express = require('express');
const router = express.Router();
const { query, get } = require('../config/database');

router.get('/', (req, res) => {
  res.json(query('SELECT * FROM shifts ORDER BY name'));
});

router.post('/', (req, res) => {
  const { name, start_time, end_time, description } = req.body;
  if (!name || !start_time || !end_time) return res.status(400).json({ error: 'Name, start and end time required' });
  const result = query('INSERT INTO shifts (name, start_time, end_time, description) VALUES (?, ?, ?, ?)',
    [name, start_time, end_time, description]);
  res.status(201).json({ id: result.lastInsertRowid });
});

router.put('/:id', (req, res) => {
  const { name, start_time, end_time, description } = req.body;
  query('UPDATE shifts SET name=?, start_time=?, end_time=?, description=? WHERE id=?',
    [name, start_time, end_time, description, req.params.id]);
  res.json({ message: 'Updated' });
});

router.delete('/:id', (req, res) => {
  query('DELETE FROM shifts WHERE id = ?', [req.params.id]);
  res.json({ message: 'Deleted' });
});

// Employee shift assignments
router.get('/assignments', (req, res) => {
  const { employee_id } = req.query;
  let sql = `
    SELECT es.*, s.name as shift_name, s.start_time, s.end_time,
           e.first_name, e.last_name, e.employee_code
    FROM employee_shifts es
    JOIN shifts s ON es.shift_id = s.id
    JOIN employees e ON es.employee_id = e.id
    WHERE 1=1
  `;
  const params = [];
  if (employee_id) { sql += ' AND es.employee_id = ?'; params.push(employee_id); }
  sql += ' ORDER BY e.last_name';
  res.json(query(sql, params));
});

router.post('/assignments', (req, res) => {
  const { employee_id, shift_id, effective_from, effective_to } = req.body;
  if (!employee_id || !shift_id) return res.status(400).json({ error: 'Employee and shift required' });
  const result = query(
    'INSERT INTO employee_shifts (employee_id, shift_id, effective_from, effective_to) VALUES (?, ?, ?, ?)',
    [employee_id, shift_id, effective_from, effective_to || null]
  );
  res.status(201).json({ id: result.lastInsertRowid });
});

router.delete('/assignments/:id', (req, res) => {
  query('DELETE FROM employee_shifts WHERE id = ?', [req.params.id]);
  res.json({ message: 'Deleted' });
});

module.exports = router;
