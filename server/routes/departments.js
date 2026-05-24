const express = require('express');
const router = express.Router();
const { query, get } = require('../config/database');

router.get('/', (req, res) => {
  res.json(query('SELECT * FROM departments ORDER BY name'));
});

router.get('/:id', (req, res) => {
  const rows = query('SELECT * FROM departments WHERE id = ?', [req.params.id]);
  if (rows.length === 0) return res.status(404).json({ error: 'Department not found' });
  res.json(rows[0]);
});

router.post('/', (req, res) => {
  const { name, description } = req.body;
  if (!name) return res.status(400).json({ error: 'Name is required' });
  try {
    const result = query('INSERT INTO departments (name, description) VALUES (?, ?)', [name, description]);
    res.status(201).json({ id: result.lastInsertRowid, name, description });
  } catch (e) {
    res.status(400).json({ error: 'Department already exists' });
  }
});

router.put('/:id', (req, res) => {
  const { name, description } = req.body;
  if (!name) return res.status(400).json({ error: 'Name is required' });
  const result = query('UPDATE departments SET name = ?, description = ? WHERE id = ?', [name, description, req.params.id]);
  if (result.changes === 0) return res.status(404).json({ error: 'Department not found' });
  res.json({ message: 'Updated' });
});

router.delete('/:id', (req, res) => {
  const result = query('DELETE FROM departments WHERE id = ?', [req.params.id]);
  if (result.changes === 0) return res.status(404).json({ error: 'Department not found' });
  res.json({ message: 'Deleted' });
});

module.exports = router;
