import { useEffect, useState } from 'react';
import api from '../api';
import type { Department } from '../types';
import DataTable from '../components/DataTable';
import Modal from '../components/Modal';
import { useToast } from '../components/Toast';

export default function Departments() {
  const [list, setList] = useState<Department[]>([]);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState({ name: '', description: '' });
  const [editing, setEditing] = useState<Department | null>(null);
  const { addToast } = useToast();

  const load = () => api.get('/departments').then((r) => setList(r.data));
  useEffect(() => { load(); }, []);

  const openCreate = () => { setEditing(null); setForm({ name: '', description: '' }); setModal(true); };

  const handleEdit = (d: Department) => {
    setEditing(d);
    setForm({ name: d.name, description: d.description || '' });
    setModal(true);
  };

  const handleDelete = async (d: Department) => {
    if (!confirm(`Delete "${d.name}"?`)) return;
    try {
      await api.delete(`/departments/${d.id}`);
      addToast('Department deleted', 'success');
      load();
    } catch { addToast('Failed to delete', 'error'); }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editing) {
        await api.put(`/departments/${editing.id}`, form);
        addToast('Department updated', 'success');
      } else {
        await api.post('/departments', form);
        addToast('Department created', 'success');
      }
      setModal(false);
      load();
    } catch (err: any) {
      addToast(err.response?.data?.error || 'Error', 'error');
    }
  };

  const columns = [
    { key: 'name', label: 'Name' },
    { key: 'description', label: 'Description' },
  ];

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
        <h1 style={{ margin: 0 }}>Departments</h1>
        <button onClick={openCreate} style={{ padding: '0.45rem 1rem', background: '#1a1a2e', color: '#fff', border: 'none', borderRadius: 6, cursor: 'pointer', fontSize: '0.9rem' }}>+ New Department</button>
      </div>

      <DataTable columns={columns} data={list} keyExtractor={(d) => d.id} onEdit={handleEdit} onDelete={handleDelete} searchable pageSize={10} />

      <Modal open={modal} onClose={() => setModal(false)} title={editing ? 'Edit Department' : 'New Department'}>
        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: '0.75rem' }}>
            <label style={{ display: 'block', marginBottom: '0.25rem', fontWeight: 500, fontSize: '0.85rem' }}>Name *</label>
            <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required
              style={{ width: '100%', padding: '0.45rem 0.6rem', borderRadius: 6, border: '1px solid #d1d5db', fontSize: '0.9rem', boxSizing: 'border-box' }} />
          </div>
          <div style={{ marginBottom: '1rem' }}>
            <label style={{ display: 'block', marginBottom: '0.25rem', fontWeight: 500, fontSize: '0.85rem' }}>Description</label>
            <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })}
              style={{ width: '100%', padding: '0.45rem 0.6rem', borderRadius: 6, border: '1px solid #d1d5db', fontSize: '0.9rem', boxSizing: 'border-box', resize: 'vertical', minHeight: 60 }} />
          </div>
          <button type="submit" style={{ width: '100%', padding: '0.5rem', background: '#1a1a2e', color: '#fff', border: 'none', borderRadius: 6, cursor: 'pointer', fontSize: '0.9rem' }}>
            {editing ? 'Save Changes' : 'Create'}
          </button>
        </form>
      </Modal>
    </div>
  );
}
