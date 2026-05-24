const express = require('express');
const router = express.Router();
const { query, get } = require('../config/database');

function ensureBalance(employeeId, year) {
  const existing = query('SELECT * FROM leave_balances WHERE employee_id = ? AND year = ?', [employeeId, year]);
  if (existing.length === 0) {
    query('INSERT INTO leave_balances (employee_id, year) VALUES (?, ?)', [employeeId, year]);
    return query('SELECT * FROM leave_balances WHERE employee_id = ? AND year = ?', [employeeId, year])[0];
  }
  return existing[0];
}

router.get('/', (req, res) => {
  const { employee_id, year } = req.query;
  let sql = `
    SELECT lb.*, e.first_name, e.last_name, e.employee_code
    FROM leave_balances lb
    JOIN employees e ON lb.employee_id = e.id
    WHERE 1=1
  `;
  const params = [];
  if (employee_id) { sql += ' AND lb.employee_id = ?'; params.push(employee_id); }
  if (year) { sql += ' AND lb.year = ?'; params.push(year); }
  sql += ' ORDER BY e.last_name';
  res.json(query(sql, params));
});

router.get('/calculate/:employeeId', (req, res) => {
  const year = req.query.year || new Date().getFullYear();
  const empId = parseInt(req.params.employeeId);
  const balance = ensureBalance(empId, year);

  const approvedLeaves = query(
    "SELECT leave_type, SUM(julianday(end_date) - julianday(start_date) + 1) as days FROM leaves WHERE employee_id = ? AND status = 'approved' AND strftime('%Y', start_date) = ? GROUP BY leave_type",
    [empId, year.toString()]
  );

  const used = { annual: 0, sick: 0, personal: 0 };
  approvedLeaves.forEach((l) => {
    if (l.leave_type === 'annual') used.annual = l.days;
    else if (l.leave_type === 'sick') used.sick = l.days;
    else if (l.leave_type === 'personal') used.personal = l.days;
  });

  query('UPDATE leave_balances SET annual_used=?, sick_used=?, personal_used=? WHERE employee_id=? AND year=?',
    [used.annual, used.sick, used.personal, empId, year]);

  const updated = query('SELECT * FROM leave_balances WHERE employee_id = ? AND year = ?', [empId, year])[0];
  res.json(updated);
});

router.put('/:id', (req, res) => {
  const { annual_total, sick_total, personal_total } = req.body;
  query('UPDATE leave_balances SET annual_total=?, sick_total=?, personal_total=? WHERE id=?',
    [annual_total, sick_total, personal_total, req.params.id]);
  res.json({ message: 'Updated' });
});

module.exports = router;
