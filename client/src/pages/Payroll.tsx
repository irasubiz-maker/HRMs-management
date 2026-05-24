import { useEffect, useState } from 'react';
import api from '../api';
import type { Payroll, Employee } from '../types';
import DataTable from '../components/DataTable';
import Modal from '../components/Modal';
import { useToast } from '../components/Toast';

export default function PayrollPage() {
  const [list, setList] = useState<Payroll[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState({ employee_id: '', period: '', basic_salary: '', allowances: '', deductions: '', payment_date: '' });
  const [editing, setEditing] = useState<Payroll | null>(null);
  const { addToast } = useToast();

  const load = () => api.get('/payroll').then((r) => setList(r.data));
  useEffect(() => { load(); api.get('/employees').then((r) => setEmployees(r.data)); }, []);

  const openCreate = () => { setEditing(null); setForm({ employee_id: '', period: '', basic_salary: '', allowances: '', deductions: '', payment_date: '' }); setModal(true); };

  const handleEdit = (p: Payroll) => {
    setEditing(p);
    setForm({ employee_id: p.employee_id.toString(), period: p.period, basic_salary: p.basic_salary.toString(), allowances: p.allowances.toString(), deductions: p.deductions.toString(), payment_date: p.payment_date || '' });
    setModal(true);
  };

  const handleDelete = async (p: Payroll) => {
    if (!confirm('Delete this payroll entry?')) return;
    try { await api.delete(`/payroll/${p.id}`); addToast('Payroll deleted', 'success'); load(); }
    catch { addToast('Failed to delete', 'error'); }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      employee_id: Number(form.employee_id), period: form.period,
      basic_salary: Number(form.basic_salary) || 0, allowances: Number(form.allowances) || 0,
      deductions: Number(form.deductions) || 0, payment_date: form.payment_date || null,
      status: editing ? (form as any).status || 'paid' : 'pending',
    };
    try {
      if (editing) {
        await api.put(`/payroll/${editing.id}`, payload);
        addToast('Payroll updated', 'success');
      } else {
        await api.post('/payroll', payload);
        addToast('Payroll added', 'success');
      }
      setModal(false);
      load();
    } catch (err: any) { addToast(err.response?.data?.error || 'Error', 'error'); }
  };

  const columns = [
    { key: 'employee', label: 'Employee', render: (p: Payroll) => `${p.first_name} ${p.last_name}` },
    { key: 'period', label: 'Period' },
    { key: 'basic_salary', label: 'Basic', render: (p: Payroll) => `$${p.basic_salary.toLocaleString()}` },
    { key: 'allowances', label: 'Allowances', render: (p: Payroll) => `$${p.allowances.toLocaleString()}` },
    { key: 'deductions', label: 'Deductions', render: (p: Payroll) => `$${p.deductions.toLocaleString()}` },
    { key: 'net_salary', label: 'Net', render: (p: Payroll) => <strong>$${p.net_salary.toLocaleString()}</strong> },
    {
      key: 'status', label: 'Status', render: (p: Payroll) => (
        <span style={{ color: p.status === 'paid' ? '#38a169' : '#d69e2e', fontWeight: 500 }}>{p.status}</span>
      ),
    },
  ];

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
        <h1 style={{ margin: 0 }}>Payroll</h1>
        <button onClick={openCreate} style={{ padding: '0.45rem 1rem', background: '#1a1a2e', color: '#fff', border: 'none', borderRadius: 6, cursor: 'pointer', fontSize: '0.9rem' }}>+ Add Payroll</button>
      </div>
      <DataTable columns={columns} data={list} keyExtractor={(p) => p.id} onEdit={handleEdit} onDelete={handleDelete} searchable pageSize={10} />
      <Modal open={modal} onClose={() => setModal(false)} title={editing ? 'Edit Payroll' : 'Add Payroll'}>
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
            <label style={{ display: 'block', marginBottom: '0.25rem', fontWeight: 500, fontSize: '0.85rem' }}>Period * (e.g. 2024-01)</label>
            <input value={form.period} onChange={(e) => setForm({ ...form, period: e.target.value })} required
              style={{ width: '100%', padding: '0.45rem 0.6rem', borderRadius: 6, border: '1px solid #d1d5db', fontSize: '0.9rem', boxSizing: 'border-box' }} />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.75rem', marginBottom: '0.75rem' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '0.25rem', fontWeight: 500, fontSize: '0.85rem' }}>Basic</label>
              <input type="number" value={form.basic_salary} onChange={(e) => setForm({ ...form, basic_salary: e.target.value })}
                style={{ width: '100%', padding: '0.45rem 0.6rem', borderRadius: 6, border: '1px solid #d1d5db', fontSize: '0.9rem', boxSizing: 'border-box' }} />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '0.25rem', fontWeight: 500, fontSize: '0.85rem' }}>Allowances</label>
              <input type="number" value={form.allowances} onChange={(e) => setForm({ ...form, allowances: e.target.value })}
                style={{ width: '100%', padding: '0.45rem 0.6rem', borderRadius: 6, border: '1px solid #d1d5db', fontSize: '0.9rem', boxSizing: 'border-box' }} />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '0.25rem', fontWeight: 500, fontSize: '0.85rem' }}>Deductions</label>
              <input type="number" value={form.deductions} onChange={(e) => setForm({ ...form, deductions: e.target.value })}
                style={{ width: '100%', padding: '0.45rem 0.6rem', borderRadius: 6, border: '1px solid #d1d5db', fontSize: '0.9rem', boxSizing: 'border-box' }} />
            </div>
          </div>
          <div style={{ marginBottom: '1rem' }}>
            <label style={{ display: 'block', marginBottom: '0.25rem', fontWeight: 500, fontSize: '0.85rem' }}>Payment Date</label>
            <input type="date" value={form.payment_date} onChange={(e) => setForm({ ...form, payment_date: e.target.value })}
              style={{ width: '100%', padding: '0.45rem 0.6rem', borderRadius: 6, border: '1px solid #d1d5db', fontSize: '0.9rem', boxSizing: 'border-box' }} />
          </div>
          <button type="submit" style={{ width: '100%', padding: '0.5rem', background: '#1a1a2e', color: '#fff', border: 'none', borderRadius: 6, cursor: 'pointer', fontSize: '0.9rem' }}>
            {editing ? 'Save Changes' : 'Add Payroll'}
          </button>
        </form>
      </Modal>
    </div>
  );
}
