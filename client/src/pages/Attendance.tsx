import { useEffect, useState } from 'react';
import api from '../api';
import type { Attendance, Employee } from '../types';
import DataTable from '../components/DataTable';
import Modal from '../components/Modal';
import { useToast } from '../components/Toast';

export default function AttendancePage() {
  const [list, setList] = useState<Attendance[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState({ employee_id: '', date: '', clock_in: '', clock_out: '', status: 'present', notes: '' });
  const { addToast } = useToast();

  const load = () => api.get('/attendance').then((r) => setList(r.data));
  useEffect(() => { load(); api.get('/employees').then((r) => setEmployees(r.data)); }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/attendance', { ...form, employee_id: Number(form.employee_id) });
      addToast('Attendance recorded', 'success');
      setForm({ employee_id: '', date: '', clock_in: '', clock_out: '', status: 'present', notes: '' });
      setModal(false);
      load();
    } catch (err: any) { addToast(err.response?.data?.error || 'Error', 'error'); }
  };

  const columns = [
    { key: 'employee', label: 'Employee', render: (a: Attendance) => `${a.first_name} ${a.last_name}` },
    { key: 'date', label: 'Date' },
    { key: 'clock_in', label: 'Clock In', render: (a: Attendance) => a.clock_in || '-' },
    { key: 'clock_out', label: 'Clock Out', render: (a: Attendance) => a.clock_out || '-' },
    {
      key: 'status', label: 'Status', render: (a: Attendance) => (
        <span style={{ color: a.status === 'present' ? '#38a169' : a.status === 'late' ? '#d69e2e' : '#e53e3e', fontWeight: 500 }}>{a.status}</span>
      ),
    },
    { key: 'notes', label: 'Notes' },
  ];

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
        <h1 style={{ margin: 0 }}>Attendance</h1>
        <button onClick={() => setModal(true)} style={{ padding: '0.45rem 1rem', background: '#1a1a2e', color: '#fff', border: 'none', borderRadius: 6, cursor: 'pointer', fontSize: '0.9rem' }}>+ Record Attendance</button>
      </div>
      <DataTable columns={columns} data={list} keyExtractor={(a) => a.id} searchable pageSize={10} />
      <Modal open={modal} onClose={() => setModal(false)} title="Record Attendance">
        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: '0.75rem' }}>
            <label style={{ display: 'block', marginBottom: '0.25rem', fontWeight: 500, fontSize: '0.85rem' }}>Employee *</label>
            <select value={form.employee_id} onChange={(e) => setForm({ ...form, employee_id: e.target.value })} required
              style={{ width: '100%', padding: '0.45rem 0.6rem', borderRadius: 6, border: '1px solid #d1d5db', fontSize: '0.9rem' }}>
              <option value="">-- Select --</option>
              {employees.map((e) => <option key={e.id} value={e.id}>{e.first_name} {e.last_name}</option>)}
            </select>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', marginBottom: '0.75rem' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '0.25rem', fontWeight: 500, fontSize: '0.85rem' }}>Date *</label>
              <input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} required
                style={{ width: '100%', padding: '0.45rem 0.6rem', borderRadius: 6, border: '1px solid #d1d5db', fontSize: '0.9rem', boxSizing: 'border-box' }} />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '0.25rem', fontWeight: 500, fontSize: '0.85rem' }}>Status</label>
              <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}
                style={{ width: '100%', padding: '0.45rem 0.6rem', borderRadius: 6, border: '1px solid #d1d5db', fontSize: '0.9rem' }}>
                <option value="present">Present</option><option value="absent">Absent</option><option value="late">Late</option><option value="half-day">Half Day</option>
              </select>
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', marginBottom: '0.75rem' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '0.25rem', fontWeight: 500, fontSize: '0.85rem' }}>Clock In</label>
              <input type="time" value={form.clock_in} onChange={(e) => setForm({ ...form, clock_in: e.target.value })}
                style={{ width: '100%', padding: '0.45rem 0.6rem', borderRadius: 6, border: '1px solid #d1d5db', fontSize: '0.9rem', boxSizing: 'border-box' }} />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '0.25rem', fontWeight: 500, fontSize: '0.85rem' }}>Clock Out</label>
              <input type="time" value={form.clock_out} onChange={(e) => setForm({ ...form, clock_out: e.target.value })}
                style={{ width: '100%', padding: '0.45rem 0.6rem', borderRadius: 6, border: '1px solid #d1d5db', fontSize: '0.9rem', boxSizing: 'border-box' }} />
            </div>
          </div>
          <div style={{ marginBottom: '1rem' }}>
            <label style={{ display: 'block', marginBottom: '0.25rem', fontWeight: 500, fontSize: '0.85rem' }}>Notes</label>
            <input value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })}
              style={{ width: '100%', padding: '0.45rem 0.6rem', borderRadius: 6, border: '1px solid #d1d5db', fontSize: '0.9rem', boxSizing: 'border-box' }} />
          </div>
          <button type="submit" style={{ width: '100%', padding: '0.5rem', background: '#1a1a2e', color: '#fff', border: 'none', borderRadius: 6, cursor: 'pointer', fontSize: '0.9rem' }}>Record</button>
        </form>
      </Modal>
    </div>
  );
}
