import { useEffect, useState } from 'react';
import api from '../api';
import type { Position, Department } from '../types';
import DataTable from '../components/DataTable';
import Modal from '../components/Modal';
import { useToast } from '../components/Toast';

export default function Positions() {
  const [list, setList] = useState<Position[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState({ title: '', department_id: '', salary_min: '', salary_max: '' });
  const [editing, setEditing] = useState<Position | null>(null);
  const { addToast } = useToast();

  const load = () => api.get('/positions').then((r) => setList(r.data));
  useEffect(() => { load(); api.get('/departments').then((r) => setDepartments(r.data)); }, []);

  const openCreate = () => { setEditing(null); setForm({ title: '', department_id: '', salary_min: '', salary_max: '' }); setModal(true); };

  const handleEdit = (p: Position) => {
    setEditing(p);
    setForm({ title: p.title, department_id: p.department_id?.toString() || '', salary_min: p.salary_min?.toString() || '', salary_max: p.salary_max?.toString() || '' });
    setModal(true);
  };

  const handleDelete = async (p: Position) => {
    if (!confirm(`Delete "${p.title}"?`)) return;
    try { await api.delete(`/positions/${p.id}`); addToast('Position deleted', 'success'); load(); }
    catch { addToast('Failed to delete', 'error'); }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = { title: form.title, department_id: form.department_id ? Number(form.department_id) : null, salary_min: form.salary_min ? Number(form.salary_min) : null, salary_max: form.salary_max ? Number(form.salary_max) : null };
    try {
      if (editing) {
        await api.put(`/positions/${editing.id}`, payload);
        addToast('Position updated', 'success');
      } else {
        await api.post('/positions', payload);
        addToast('Position created', 'success');
      }
      setModal(false);
      load();
    } catch (err: any) {
      addToast(err.response?.data?.error || 'Error', 'error');
    }
  };

  const columns = [
    { key: 'title', label: 'Title' },
    { key: 'department_name', label: 'Department' },
    { key: 'salary_min', label: 'Min Salary', render: (p: Position) => p.salary_min ? `$${p.salary_min.toLocaleString()}` : '-' },
    { key: 'salary_max', label: 'Max Salary', render: (p: Position) => p.salary_max ? `$${p.salary_max.toLocaleString()}` : '-' },
  ];

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
        <h1 style={{ margin: 0 }}>Positions</h1>
        <button onClick={openCreate} style={{ padding: '0.45rem 1rem', background: '#1a1a2e', color: '#fff', border: 'none', borderRadius: 6, cursor: 'pointer', fontSize: '0.9rem' }}>+ New Position</button>
      </div>
      <DataTable columns={columns} data={list} keyExtractor={(p) => p.id} onEdit={handleEdit} onDelete={handleDelete} searchable pageSize={10} />
      <Modal open={modal} onClose={() => setModal(false)} title={editing ? 'Edit Position' : 'New Position'}>
        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: '0.75rem' }}>
            <label style={{ display: 'block', marginBottom: '0.25rem', fontWeight: 500, fontSize: '0.85rem' }}>Title *</label>
            <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required
              style={{ width: '100%', padding: '0.45rem 0.6rem', borderRadius: 6, border: '1px solid #d1d5db', fontSize: '0.9rem', boxSizing: 'border-box' }} />
          </div>
          <div style={{ marginBottom: '0.75rem' }}>
            <label style={{ display: 'block', marginBottom: '0.25rem', fontWeight: 500, fontSize: '0.85rem' }}>Department</label>
            <select value={form.department_id} onChange={(e) => setForm({ ...form, department_id: e.target.value })}
              style={{ width: '100%', padding: '0.45rem 0.6rem', borderRadius: 6, border: '1px solid #d1d5db', fontSize: '0.9rem' }}>
              <option value="">--</option>
              {departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
            </select>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', marginBottom: '1rem' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '0.25rem', fontWeight: 500, fontSize: '0.85rem' }}>Min Salary</label>
              <input type="number" value={form.salary_min} onChange={(e) => setForm({ ...form, salary_min: e.target.value })}
                style={{ width: '100%', padding: '0.45rem 0.6rem', borderRadius: 6, border: '1px solid #d1d5db', fontSize: '0.9rem', boxSizing: 'border-box' }} />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '0.25rem', fontWeight: 500, fontSize: '0.85rem' }}>Max Salary</label>
              <input type="number" value={form.salary_max} onChange={(e) => setForm({ ...form, salary_max: e.target.value })}
                style={{ width: '100%', padding: '0.45rem 0.6rem', borderRadius: 6, border: '1px solid #d1d5db', fontSize: '0.9rem', boxSizing: 'border-box' }} />
            </div>
          </div>
          <button type="submit" style={{ width: '100%', padding: '0.5rem', background: '#1a1a2e', color: '#fff', border: 'none', borderRadius: 6, cursor: 'pointer', fontSize: '0.9rem' }}>
            {editing ? 'Save Changes' : 'Create'}
          </button>
        </form>
      </Modal>
    </div>
  );
}
