const express = require('express');
const router = express.Router();
const { query, get } = require('../config/database');

router.get('/', (req, res) => {
  const { entity, action, limit } = req.query;
  let sql = 'SELECT * FROM activity_logs WHERE 1=1';
  const params = [];
  if (entity) { sql += ' AND entity = ?'; params.push(entity); }
  if (action) { sql += ' AND action = ?'; params.push(action); }
  sql += ' ORDER BY created_at DESC';
  if (limit) { sql += ` LIMIT ${parseInt(limit)}`; }
  else sql += ' LIMIT 200';
  res.json(query(sql, params));
});

module.exports = router;
