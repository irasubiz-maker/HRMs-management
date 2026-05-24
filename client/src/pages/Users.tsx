import { useEffect, useState } from 'react';
import api from '../api';
import { useToast } from '../components/Toast';
import Modal from '../components/Modal';

interface User {
  id: number;
  username: string;
  role: string;
  created_at: string;
}

export default function Users() {
  const [list, setList] = useState<User[]>([]);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState({ username: '', password: '', role: 'admin' });
  const [editing, setEditing] = useState<User | null>(null);
  const { addToast } = useToast();

  const load = () => api.get('/users').then((r) => setList(r.data));
  useEffect(() => { load(); }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editing) {
        await api.put(`/users/${editing.id}`, form);
        addToast('User updated', 'success');
      } else {
        await api.post('/users', form);
        addToast('User created', 'success');
      }
      setModal(false);
      setEditing(null);
      setForm({ username: '', password: '', role: 'admin' });
      load();
    } catch (err: any) {
      addToast(err.response?.data?.error || 'Error', 'error');
    }
  };

  const handleEdit = (u: User) => {
    setEditing(u);
    setForm({ username: u.username, password: '', role: u.role });
    setModal(true);
  };

  const handleDelete = async (u: User) => {
    if (!confirm(`Delete user "${u.username}"?`)) return;
    try {
      await api.delete(`/users/${u.id}`);
      addToast('User deleted', 'success');
      load();
    } catch (err: any) {
      addToast(err.response?.data?.error || 'Error', 'error');
    }
  };

  const openCreate = () => {
    setEditing(null);
    setForm({ username: '', password: '', role: 'admin' });
    setModal(true);
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
        <h1 style={{ margin: 0 }}>User Management</h1>
        <button onClick={openCreate} style={{ padding: '0.45rem 1rem', background: '#1a1a2e', color: '#fff', border: 'none', borderRadius: 6, cursor: 'pointer', fontSize: '0.9rem' }}>+ New User</button>
      </div>

      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', background: '#fff', borderRadius: 8, overflow: 'hidden', fontSize: '0.85rem' }}>
          <thead>
            <tr style={{ background: '#f8fafc', borderBottom: '2px solid #e2e8f0' }}>
              <th style={{ textAlign: 'left', padding: '0.6rem 0.75rem' }}>ID</th>
              <th style={{ textAlign: 'left', padding: '0.6rem 0.75rem' }}>Username</th>
              <th style={{ textAlign: 'center', padding: '0.6rem 0.75rem' }}>Role</th>
              <th style={{ textAlign: 'left', padding: '0.6rem 0.75rem' }}>Created</th>
              <th style={{ textAlign: 'center', padding: '0.6rem 0.75rem', width: 140 }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {list.map((u) => (
              <tr key={u.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                <td style={{ padding: '0.6rem 0.75rem' }}>{u.id}</td>
                <td style={{ padding: '0.6rem 0.75rem' }}>{u.username}</td>
                <td style={{ padding: '0.6rem 0.75rem', textAlign: 'center' }}>
                  <span style={{ background: u.role === 'admin' ? '#1a1a2e' : '#3182ce', color: '#fff', padding: '0.15rem 0.5rem', borderRadius: 4, fontSize: '0.75rem' }}>{u.role}</span>
                </td>
                <td style={{ padding: '0.6rem 0.75rem' }}>{new Date(u.created_at).toLocaleDateString()}</td>
                <td style={{ padding: '0.6rem 0.75rem', textAlign: 'center' }}>
                  <button onClick={() => handleEdit(u)} style={{ padding: '0.25rem 0.6rem', background: '#38a169', color: '#fff', border: 'none', borderRadius: 4, cursor: 'pointer', fontSize: '0.8rem', marginRight: 4 }}>Edit</button>
                  <button onClick={() => handleDelete(u)} style={{ padding: '0.25rem 0.6rem', background: '#e53e3e', color: '#fff', border: 'none', borderRadius: 4, cursor: 'pointer', fontSize: '0.8rem' }}>Del</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal open={modal} onClose={() => setModal(false)} title={editing ? 'Edit User' : 'New User'}>
        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: '0.75rem' }}>
            <label style={{ display: 'block', marginBottom: '0.25rem', fontWeight: 500, fontSize: '0.85rem' }}>Username</label>
            <input value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} required
              style={{ width: '100%', padding: '0.45rem 0.6rem', borderRadius: 6, border: '1px solid #d1d5db', fontSize: '0.9rem', boxSizing: 'border-box' }} />
          </div>
          <div style={{ marginBottom: '0.75rem' }}>
            <label style={{ display: 'block', marginBottom: '0.25rem', fontWeight: 500, fontSize: '0.85rem' }}>
              {editing ? 'New Password (leave blank to keep)' : 'Password'}
            </label>
            <input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })}
              required={!editing}
              style={{ width: '100%', padding: '0.45rem 0.6rem', borderRadius: 6, border: '1px solid #d1d5db', fontSize: '0.9rem', boxSizing: 'border-box' }} />
          </div>
          <div style={{ marginBottom: '1rem' }}>
            <label style={{ display: 'block', marginBottom: '0.25rem', fontWeight: 500, fontSize: '0.85rem' }}>Role</label>
            <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}
              style={{ width: '100%', padding: '0.45rem 0.6rem', borderRadius: 6, border: '1px solid #d1d5db', fontSize: '0.9rem' }}>
              <option value="admin">Admin</option>
              <option value="manager">Manager</option>
              <option value="viewer">Viewer</option>
            </select>
          </div>
          <button type="submit" style={{ width: '100%', padding: '0.5rem', background: '#1a1a2e', color: '#fff', border: 'none', borderRadius: 6, cursor: 'pointer', fontSize: '0.9rem' }}>
            {editing ? 'Save Changes' : 'Create User'}
          </button>
        </form>
      </Modal>
    </div>
  );
}
