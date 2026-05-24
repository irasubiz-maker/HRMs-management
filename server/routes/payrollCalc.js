const express = require('express');
const router = express.Router();
const { query, get } = require('../config/database');

function getWorkingDays(employeeId, period) {
  const [year, month] = period.split('-').map(Number);
  if (!year || !month) return 22;
  const daysInMonth = new Date(year, month, 0).getDate();
  const startDate = `${year}-${String(month).padStart(2, '0')}-01`;
  const endDate = `${year}-${String(month).padStart(2, '0')}-${daysInMonth}`;

  const attendances = query(
    "SELECT date, status FROM attendance WHERE employee_id = ? AND date >= ? AND date <= ?",
    [employeeId, startDate, endDate]
  );

  let presentDays = 0;
  let absentDays = 0;
  let halfDays = 0;
  let lateDays = 0;

  attendances.forEach((a) => {
    if (a.status === 'present') presentDays++;
    else if (a.status === 'absent') absentDays++;
    else if (a.status === 'half-day') halfDays += 0.5;
    else if (a.status === 'late') lateDays++;
  });

  const leaves = query(
    "SELECT SUM(julianday(end_date) - julianday(start_date) + 1) as days FROM leaves WHERE employee_id = ? AND status = 'approved' AND start_date >= ? AND end_date <= ?",
    [employeeId, startDate, endDate]
  );
  const leaveDays = leaves[0]?.days || 0;

  return { daysInMonth, presentDays, absentDays, halfDays, lateDays, leaveDays: Math.round(leaveDays) };
}

router.get('/calculate', (req, res) => {
  const { employee_id, period } = req.query;
  if (!employee_id || !period) return res.status(400).json({ error: 'Employee and period required' });

  const emp = get('SELECT * FROM employees WHERE id = ?', [employee_id]);
  if (!emp) return res.status(404).json({ error: 'Employee not found' });

  const attend = getWorkingDays(parseInt(employee_id), period);
  const dailyRate = emp.salary / attend.daysInMonth;

  const overtimeHours = attend.presentDays * 0.5;
  const overtimePay = overtimeHours * dailyRate * 1.5 * 8;
  const deductionPerDay = dailyRate;
  const deductions = attend.absentDays * deductionPerDay + attend.halfDays * deductionPerDay;

  const basicSalary = emp.salary;
  const totalAllowances = 0;
  const totalDeductions = Math.round(deductions);
  const netSalary = basicSalary + overtimePay + totalAllowances - totalDeductions;

  res.json({
    employee: { id: emp.id, name: `${emp.first_name} ${emp.last_name}`, code: emp.employee_code, salary: emp.salary },
    period,
    attendance: attend,
    overtimeHours: Math.round(overtimeHours * 100) / 100,
    overtimePay: Math.round(overtimePay),
    dailyRate: Math.round(dailyRate),
    basicSalary,
    allowances: totalAllowances,
    deductions: totalDeductions,
    netSalary: Math.round(netSalary),
  });
});

module.exports = router;
