const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { query, get } = require('../config/database');
const { SECRET } = require('../middleware/auth');

router.post('/login', (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) return res.status(400).json({ error: 'Username and password required' });

  const users = query('SELECT * FROM users WHERE username = ?', [username]);
  if (users.length === 0) return res.status(401).json({ error: 'Invalid credentials' });
  const user = users[0];

  if (!bcrypt.compareSync(password, user.password)) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }

  const token = jwt.sign({ id: user.id, username: user.username, role: user.role }, SECRET, { expiresIn: '24h' });
  res.json({ token, user: { id: user.id, username: user.username, role: user.role } });
});

router.post('/register', (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) return res.status(400).json({ error: 'Username and password required' });
  if (password.length < 6) return res.status(400).json({ error: 'Password must be at least 6 characters' });

  const existing = query('SELECT id FROM users WHERE username = ?', [username]);
  if (existing.length > 0) return res.status(409).json({ error: 'Username already exists' });

  const hash = bcrypt.hashSync(password, 10);
  const result = query('INSERT INTO users (username, password, role) VALUES (?, ?, ?)', [username, hash, 'staff']);
  const userId = result.lastInsertRowid;

  const token = jwt.sign({ id: userId, username, role: 'staff' }, SECRET, { expiresIn: '24h' });
  res.status(201).json({ token, user: { id: userId, username, role: 'staff' } });
});

module.exports = router;
