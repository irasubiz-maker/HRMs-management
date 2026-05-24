import { useEffect, useState } from 'react';
import api from '../api';
import DataTable from '../components/DataTable';

interface LeaveBalance {
  id: number;
  employee_id: number;
  employee_code: string;
  first_name: string;
  last_name: string;
  annual_total: number;
  annual_used: number;
  sick_total: number;
  sick_used: number;
  personal_total: number;
  personal_used: number;
  year: number;
}

export default function LeaveBalances() {
  const [list, setList] = useState<LeaveBalance[]>([]);
  const [year, setYear] = useState(new Date().getFullYear().toString());

  const load = () => {
    api.get(`/leave-balances?year=${year}`).then((r) => setList(r.data));
  };

  useEffect(() => { load(); }, [year]);

  const recalculate = async (empId: number) => {
    await api.get(`/leave-balances/calculate/${empId}?year=${year}`);
    load();
  };

  const bar = (used: number, total: number) => {
    const pct = total > 0 ? (used / total) * 100 : 0;
    const remaining = total - used;
    return (
      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
        <div style={{ flex: 1, height: 8, background: '#e2e8f0', borderRadius: 4, overflow: 'hidden' }}>
          <div style={{ width: `${Math.min(pct, 100)}%`, height: '100%', background: pct > 80 ? '#e53e3e' : pct > 50 ? '#d69e2e' : '#38a169', borderRadius: 4, transition: 'width 0.3s' }} />
        </div>
        <span style={{ fontSize: '0.8rem', fontWeight: 500, minWidth: 40, textAlign: 'right' }}>{remaining}/{total}</span>
      </div>
    );
  };

  const columns = [
    { key: 'employee', label: 'Employee', render: (b: LeaveBalance) => `${b.first_name} ${b.last_name}` },
    { key: 'annual', label: 'Annual Leave', render: (b: LeaveBalance) => bar(b.annual_used, b.annual_total) },
    { key: 'sick', label: 'Sick Leave', render: (b: LeaveBalance) => bar(b.sick_used, b.sick_total) },
    { key: 'personal', label: 'Personal Leave', render: (b: LeaveBalance) => bar(b.personal_used, b.personal_total) },
    {
      key: 'actions', label: '', sortable: false, render: (b: LeaveBalance) => (
        <button onClick={() => recalculate(b.employee_id)} style={{ padding: '0.25rem 0.6rem', background: '#3182ce', color: '#fff', border: 'none', borderRadius: 4, cursor: 'pointer', fontSize: '0.8rem' }}>Sync</button>
      ),
    },
  ];

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
        <h1 style={{ margin: 0 }}>Leave Balances</h1>
        <div>
          <label style={{ fontSize: '0.85rem', marginRight: 6 }}>Year:</label>
          <select value={year} onChange={(e) => setYear(e.target.value)}
            style={{ padding: '0.35rem 0.6rem', borderRadius: 6, border: '1px solid #d1d5db', fontSize: '0.85rem' }}>
            {[2024, 2025, 2026, 2027].map((y) => <option key={y} value={y}>{y}</option>)}
          </select>
        </div>
      </div>
      <DataTable columns={columns} data={list} keyExtractor={(b) => b.id} searchable pageSize={10} />
    </div>
  );
}
