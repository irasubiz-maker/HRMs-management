const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const { query, get } = require('../config/database');

router.get('/', (req, res) => {
  const users = query('SELECT id, username, role, created_at FROM users ORDER BY username');
  res.json(users);
});

router.post('/', (req, res) => {
  const { username, password, role } = req.body;
  if (!username || !password) return res.status(400).json({ error: 'Username and password required' });
  try {
    const hash = bcrypt.hashSync(password, 10);
    const result = query('INSERT INTO users (username, password, role) VALUES (?, ?, ?)',
      [username, hash, role || 'admin']);
    res.status(201).json({ id: result.lastInsertRowid });
  } catch (e) {
    res.status(400).json({ error: 'Username already exists' });
  }
});

router.put('/:id', (req, res) => {
  const { username, password, role } = req.body;
  if (!username) return res.status(400).json({ error: 'Username required' });
  try {
    if (password) {
      const hash = bcrypt.hashSync(password, 10);
      query('UPDATE users SET username=?, password=?, role=? WHERE id=?', [username, hash, role, req.params.id]);
    } else {
      query('UPDATE users SET username=?, role=? WHERE id=?', [username, role, req.params.id]);
    }
    res.json({ message: 'Updated' });
  } catch (e) {
    res.status(400).json({ error: 'Username already exists' });
  }
});

router.delete('/:id', (req, res) => {
  if (req.params.id === req.user.id.toString()) return res.status(400).json({ error: 'Cannot delete yourself' });
  const result = query('DELETE FROM users WHERE id = ?', [req.params.id]);
  if (result.changes === 0) return res.status(404).json({ error: 'User not found' });
  res.json({ message: 'Deleted' });
});

module.exports = router;
