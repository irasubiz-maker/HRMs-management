import { useEffect, useState } from 'react';
import api from '../api';
import type { Leave, Employee } from '../types';
import DataTable from '../components/DataTable';
import Modal from '../components/Modal';
import { useToast } from '../components/Toast';

export default function LeavesPage() {
  const [list, setList] = useState<Leave[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState({ employee_id: '', leave_type: 'annual', start_date: '', end_date: '', reason: '' });
  const { addToast } = useToast();

  const load = () => api.get('/leaves').then((r) => setList(r.data));
  useEffect(() => { load(); api.get('/employees').then((r) => setEmployees(r.data)); }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/leaves', { ...form, employee_id: Number(form.employee_id) });
      addToast('Leave request submitted', 'success');
      setModal(false);
      setForm({ employee_id: '', leave_type: 'annual', start_date: '', end_date: '', reason: '' });
      load();
    } catch (err: any) { addToast(err.response?.data?.error || 'Error', 'error'); }
  };

  const handleStatus = async (id: number, status: string) => {
    try {
      await api.put(`/leaves/${id}/status`, { status });
      addToast(`Leave ${status}`, 'success');
      load();
    } catch (err: any) { addToast(err.response?.data?.error || 'Error', 'error'); }
  };

  const columns = [
    { key: 'employee', label: 'Employee', render: (l: Leave) => `${l.first_name} ${l.last_name}` },
    { key: 'leave_type', label: 'Type' },
    { key: 'start_date', label: 'Start' },
    { key: 'end_date', label: 'End' },
    { key: 'reason', label: 'Reason' },
    {
      key: 'status', label: 'Status', render: (l: Leave) => (
        <span style={{
          color: l.status === 'approved' ? '#38a169' : l.status === 'rejected' ? '#e53e3e' : '#d69e2e', fontWeight: 500,
          background: l.status === 'approved' ? '#f0fff4' : l.status === 'rejected' ? '#fff5f5' : '#fffbeb',
          padding: '0.15rem 0.5rem', borderRadius: 4, fontSize: '0.8rem',
        }}>{l.status}</span>
      ),
    },
    {
      key: 'actions', label: 'Actions', sortable: false, render: (l: Leave) => l.status === 'pending' ? (
        <div style={{ display: 'flex', gap: 4 }}>
          <button onClick={() => handleStatus(l.id, 'approved')} style={{ padding: '0.25rem 0.5rem', background: '#38a169', color: '#fff', border: 'none', borderRadius: 4, cursor: 'pointer', fontSize: '0.8rem' }}>Approve</button>
          <button onClick={() => handleStatus(l.id, 'rejected')} style={{ padding: '0.25rem 0.5rem', background: '#e53e3e', color: '#fff', border: 'none', borderRadius: 4, cursor: 'pointer', fontSize: '0.8rem' }}>Reject</button>
        </div>
      ) : null,
    },
  ];

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
        <h1 style={{ margin: 0 }}>Leaves</h1>
        <button onClick={() => setModal(true)} style={{ padding: '0.45rem 1rem', background: '#1a1a2e', color: '#fff', border: 'none', borderRadius: 6, cursor: 'pointer', fontSize: '0.9rem' }}>+ New Leave Request</button>
      </div>
      <DataTable columns={columns} data={list} keyExtractor={(l) => l.id} searchable pageSize={10} />
      <Modal open={modal} onClose={() => setModal(false)} title="New Leave Request">
        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: '0.75rem' }}>
            <label style={{ display: 'block', marginBottom: '0.25rem', fontWeight: 500, fontSize: '0.85rem' }}>Employee *</label>
            <select value={form.employee_id} onChange={(e) => setForm({ ...form, employee_id: e.target.value })} required
              style={{ width: '100%', padding: '0.45rem 0.6rem', borderRadius: 6, border: '1px solid #d1d5db', fontSize: '0.9rem' }}>
              <option value="">-- Select --</option>
              {employees.map((e) => <option key={e.id} value={e.id}>{e.first_name} {e.last_name}</option>)}
            </select>
          </div>
          <div style={{ marginBottom: '0.75rem' }}>
            <label style={{ display: 'block', marginBottom: '0.25rem', fontWeight: 500, fontSize: '0.85rem' }}>Leave Type</label>
            <select value={form.leave_type} onChange={(e) => setForm({ ...form, leave_type: e.target.value })}
              style={{ width: '100%', padding: '0.45rem 0.6rem', borderRadius: 6, border: '1px solid #d1d5db', fontSize: '0.9rem' }}>
              <option value="annual">Annual</option><option value="sick">Sick</option><option value="personal">Personal</option><option value="other">Other</option>
            </select>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', marginBottom: '0.75rem' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '0.25rem', fontWeight: 500, fontSize: '0.85rem' }}>Start Date *</label>
              <input type="date" value={form.start_date} onChange={(e) => setForm({ ...form, start_date: e.target.value })} required
                style={{ width: '100%', padding: '0.45rem 0.6rem', borderRadius: 6, border: '1px solid #d1d5db', fontSize: '0.9rem', boxSizing: 'border-box' }} />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '0.25rem', fontWeight: 500, fontSize: '0.85rem' }}>End Date *</label>
              <input type="date" value={form.end_date} onChange={(e) => setForm({ ...form, end_date: e.target.value })} required
                style={{ width: '100%', padding: '0.45rem 0.6rem', borderRadius: 6, border: '1px solid #d1d5db', fontSize: '0.9rem', boxSizing: 'border-box' }} />
            </div>
          </div>
          <div style={{ marginBottom: '1rem' }}>
            <label style={{ display: 'block', marginBottom: '0.25rem', fontWeight: 500, fontSize: '0.85rem' }}>Reason</label>
            <textarea value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })}
              style={{ width: '100%', padding: '0.45rem 0.6rem', borderRadius: 6, border: '1px solid #d1d5db', fontSize: '0.9rem', boxSizing: 'border-box', resize: 'vertical', minHeight: 60 }} />
          </div>
          <button type="submit" style={{ width: '100%', padding: '0.5rem', background: '#1a1a2e', color: '#fff', border: 'none', borderRadius: 6, cursor: 'pointer', fontSize: '0.9rem' }}>Submit</button>
        </form>
      </Modal>
    </div>
  );
}
