import { useEffect, useState } from 'react';
import api from '../api';

export default function PayrollCalc() {
  const [employees, setEmployees] = useState<any[]>([]);
  const [selectedEmp, setSelectedEmp] = useState('');
  const [period, setPeriod] = useState(() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  });
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => { api.get('/employees').then((r) => setEmployees(r.data)); }, []);

  const calculate = async () => {
    if (!selectedEmp || !period) return;
    setLoading(true);
    try {
      const res = await api.get(`/payroll-calc/calculate?employee_id=${selectedEmp}&period=${period}`);
      setResult(res.data);
    } catch (err: any) {
      alert(err.response?.data?.error || 'Error');
    }
    setLoading(false);
  };

  const saveToPayroll = async () => {
    if (!result) return;
    try {
      await api.post('/payroll', {
        employee_id: Number(selectedEmp), period,
        basic_salary: result.basicSalary,
        allowances: result.allowances,
        deductions: result.deductions,
        payment_date: new Date().toISOString().split('T')[0],
      });
      alert('Saved to payroll!');
    } catch (err: any) { alert(err.response?.data?.error || 'Error'); }
  };

  return (
    <div>
      <h1 style={{ marginBottom: '1rem' }}>Payroll Calculator</h1>
      <div style={{ background: '#fff', padding: '1.5rem', borderRadius: 10, boxShadow: '0 1px 4px rgba(0,0,0,0.06)', maxWidth: 600, marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', alignItems: 'end' }}>
          <div style={{ flex: 1, minWidth: 200 }}>
            <label style={{ display: 'block', marginBottom: '0.25rem', fontWeight: 500, fontSize: '0.85rem' }}>Employee</label>
            <select value={selectedEmp} onChange={(e) => setSelectedEmp(e.target.value)}
              style={{ width: '100%', padding: '0.45rem 0.6rem', borderRadius: 6, border: '1px solid #d1d5db', fontSize: '0.9rem' }}>
              <option value="">-- Select --</option>
              {employees.map((e) => <option key={e.id} value={e.id}>{e.first_name} {e.last_name}</option>)}
            </select>
          </div>
          <div style={{ width: 130 }}>
            <label style={{ display: 'block', marginBottom: '0.25rem', fontWeight: 500, fontSize: '0.85rem' }}>Period</label>
            <input type="month" value={period} onChange={(e) => setPeriod(e.target.value)}
              style={{ width: '100%', padding: '0.4rem 0.5rem', borderRadius: 6, border: '1px solid #d1d5db', fontSize: '0.9rem', boxSizing: 'border-box' }} />
          </div>
          <button onClick={calculate} disabled={loading || !selectedEmp}
            style={{ padding: '0.45rem 1.2rem', background: '#1a1a2e', color: '#fff', border: 'none', borderRadius: 6, cursor: loading || !selectedEmp ? 'default' : 'pointer', fontSize: '0.9rem' }}>
            {loading ? 'Calculating...' : 'Calculate'}
          </button>
        </div>
      </div>

      {result && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
          <div style={{ background: '#fff', padding: '1.2rem', borderRadius: 10, boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>
            <h3 style={{ marginBottom: '0.8rem', fontSize: '0.95rem' }}>Attendance Summary</h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem', fontSize: '0.85rem' }}>
              {[
                { label: 'Days in Month', value: result.attendance.daysInMonth },
                { label: 'Present', value: result.attendance.presentDays },
                { label: 'Absent', value: result.attendance.absentDays },
                { label: 'Half Days', value: result.attendance.halfDays },
                { label: 'Late', value: result.attendance.lateDays },
                { label: 'Leave Days', value: result.attendance.leaveDays },
              ].map((r) => (
                <div key={r.label} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.4rem 0', borderBottom: '1px solid #f1f5f9' }}>
                  <span style={{ color: '#475569' }}>{r.label}</span>
                  <span style={{ fontWeight: 600 }}>{r.value}</span>
                </div>
              ))}
            </div>
          </div>

          <div style={{ background: '#fff', padding: '1.2rem', borderRadius: 10, boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>
            <h3 style={{ marginBottom: '0.8rem', fontSize: '0.95rem' }}>Payroll Summary</h3>
            <div style={{ fontSize: '0.85rem' }}>
              {[
                { label: 'Basic Salary', value: `$${result.basicSalary.toLocaleString()}` },
                { label: 'Overtime Hours', value: result.overtimeHours },
                { label: 'Overtime Pay', value: `$${result.overtimePay.toLocaleString()}` },
                { label: 'Allowances', value: `$${result.allowances.toLocaleString()}` },
                { label: 'Deductions', value: `-$${result.deductions.toLocaleString()}` },
              ].map((r) => (
                <div key={r.label} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.4rem 0', borderBottom: '1px solid #f1f5f9' }}>
                  <span style={{ color: '#475569' }}>{r.label}</span>
                  <span style={{ fontWeight: 600 }}>{r.value}</span>
                </div>
              ))}
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.6rem 0', marginTop: '0.3rem', borderTop: '2px solid #1a1a2e', fontWeight: 700, fontSize: '1rem' }}>
                <span>Net Salary</span>
                <span style={{ color: '#38a169' }}>${result.netSalary.toLocaleString()}</span>
              </div>
            </div>
            <button onClick={saveToPayroll} style={{ marginTop: '1rem', width: '100%', padding: '0.5rem', background: '#38a169', color: '#fff', border: 'none', borderRadius: 6, cursor: 'pointer', fontSize: '0.9rem' }}>
              Save to Payroll
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
