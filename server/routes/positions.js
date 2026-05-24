const express = require('express');
const router = express.Router();
const { query, get } = require('../config/database');

router.get('/', (req, res) => {
  res.json(query(`
    SELECT p.*, d.name as department_name
    FROM positions p
    LEFT JOIN departments d ON p.department_id = d.id
    ORDER BY p.title
  `));
});

router.post('/', (req, res) => {
  const { title, department_id, salary_min, salary_max } = req.body;
  if (!title) return res.status(400).json({ error: 'Title is required' });
  try {
    const result = query('INSERT INTO positions (title, department_id, salary_min, salary_max) VALUES (?, ?, ?, ?)',
      [title, department_id || null, salary_min || null, salary_max || null]);
    res.status(201).json({ id: result.lastInsertRowid });
  } catch (e) {
    res.status(400).json({ error: 'Position already exists' });
  }
});

router.put('/:id', (req, res) => {
  const { title, department_id, salary_min, salary_max } = req.body;
  const result = query('UPDATE positions SET title=?, department_id=?, salary_min=?, salary_max=? WHERE id=?',
    [title, department_id || null, salary_min || null, salary_max || null, req.params.id]);
  if (result.changes === 0) return res.status(404).json({ error: 'Position not found' });
  res.json({ message: 'Updated' });
});

router.delete('/:id', (req, res) => {
  const result = query('DELETE FROM positions WHERE id = ?', [req.params.id]);
  if (result.changes === 0) return res.status(404).json({ error: 'Position not found' });
  res.json({ message: 'Deleted' });
});

module.exports = router;
