const express = require('express');
const router = express.Router();
const { query, get } = require('../config/database');

router.get('/', (req, res) => {
  const totalEmployees = query("SELECT COUNT(*) as count FROM employees WHERE status = 'active'")[0].count;
  const totalDepartments = query('SELECT COUNT(*) as count FROM departments')[0].count;
  const totalStockItems = query('SELECT COUNT(*) as count FROM stock_items')[0].count;
  const lowStockItems = query('SELECT COUNT(*) as count FROM stock_items WHERE quantity <= min_stock')[0].count;
  const pendingLeaves = query("SELECT COUNT(*) as count FROM leaves WHERE status = 'pending'")[0].count;
  const todayPresent = query('SELECT COUNT(*) as count FROM attendance WHERE date = date("now")')[0].count;

  const recentTransactions = query(`
    SELECT t.*, i.name as item_name
    FROM stock_transactions t
    JOIN stock_items i ON t.item_id = i.id
    ORDER BY t.transaction_date DESC LIMIT 5
  `);

  const departmentStats = query(`
    SELECT d.name, COUNT(e.id) as employee_count
    FROM departments d
    LEFT JOIN employees e ON e.department_id = d.id AND e.status = 'active'
    GROUP BY d.id
  `);

  res.json({
    totalEmployees,
    totalDepartments,
    totalStockItems,
    lowStockItems,
    pendingLeaves,
    todayPresent,
    recentTransactions,
    departmentStats
  });
});

module.exports = router;
