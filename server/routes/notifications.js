const express = require('express');
const router = express.Router();
const { query, get } = require('../config/database');

router.get('/', (req, res) => {
  const { unreadOnly } = req.query;
  let sql = 'SELECT * FROM notifications WHERE 1=1';
  const params = [];
  if (unreadOnly === 'true') { sql += ' AND read = 0'; }
  sql += ' ORDER BY created_at DESC LIMIT 50';
  res.json(query(sql, params));
});

router.put('/:id/read', (req, res) => {
  query('UPDATE notifications SET read = 1 WHERE id = ?', [req.params.id]);
  res.json({ message: 'Marked as read' });
});

router.put('/read-all', (req, res) => {
  query('UPDATE notifications SET read = 1 WHERE read = 0');
  res.json({ message: 'All marked as read' });
});

router.delete('/:id', (req, res) => {
  query('DELETE FROM notifications WHERE id = ?', [req.params.id]);
  res.json({ message: 'Deleted' });
});

function createNotification(title, message, type, entity, entityId) {
  try {
    query(
      'INSERT INTO notifications (title, message, type, entity, entity_id) VALUES (?, ?, ?, ?, ?)',
      [title, message, type, entity, entityId]
    );
  } catch (e) { console.error('Failed to create notification:', e.message); }
}

module.exports = { router, createNotification };
