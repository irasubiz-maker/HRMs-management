import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';
import type { Employee } from '../types';
import { useToast } from '../components/Toast';
import Modal from '../components/Modal';

export default function Employees() {
  const [list, setList] = useState<Employee[]>([]);
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState<Employee | null>(null);
  const [form, setForm] = useState<any>({});
  const { addToast } = useToast();
  const navigate = useNavigate();

  const load = () => api.get('/employees').then((r) => setList(r.data));
  useEffect(() => { load(); }, []);

  const openCreate = () => {
    setEditing(null);
    setForm({ employee_code: '', first_name: '', last_name: '', email: '', phone: '', gender: '', date_of_birth: '', hire_date: '', department_id: '', position_id: '', salary: '', address: '' });
    setModal(true);
  };

  const handleEdit = (e: Employee) => {
    setEditing(e);
    setForm({
      employee_code: e.employee_code, first_name: e.first_name, last_name: e.last_name, email: e.email,
      phone: e.phone || '', gender: e.gender || '', date_of_birth: e.date_of_birth || '', hire_date: e.hire_date,
      department_id: e.department_id?.toString() || '', position_id: e.position_id?.toString() || '',
      salary: e.salary.toString(), address: e.address || '', status: e.status,
    });
    setModal(true);
  };

  const handleDelete = async (e: Employee) => {
    if (!confirm(`Delete ${e.first_name} ${e.last_name}?`)) return;
    try { await api.delete(`/employees/${e.id}`); addToast('Employee deleted', 'success'); load(); }
    catch { addToast('Failed to delete', 'error'); }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      ...form,
      department_id: form.department_id ? Number(form.department_id) : null,
      position_id: form.position_id ? Number(form.position_id) : null,
      salary: Number(form.salary) || 0,
    };
    try {
      if (editing) {
        await api.put(`/employees/${editing.id}`, payload);
        addToast('Employee updated', 'success');
      } else {
        await api.post('/employees', payload);
        addToast('Employee created', 'success');
      }
      setModal(false);
      load();
    } catch (err: any) {
      addToast(err.response?.data?.error || 'Error', 'error');
    }
  };

  const fields = [
    { key: 'employee_code', label: 'Code *', req: true },
    { key: 'first_name', label: 'First Name *', req: true },
    { key: 'last_name', label: 'Last Name *', req: true },
    { key: 'email', label: 'Email *', type: 'email', req: true },
    { key: 'phone', label: 'Phone' },
    { key: 'gender', label: 'Gender', type: 'select', options: ['', 'Male', 'Female'] },
    { key: 'date_of_birth', label: 'DOB', type: 'date' },
    { key: 'hire_date', label: 'Hire Date *', type: 'date', req: true },
    { key: 'salary', label: 'Salary', type: 'number' },
    { key: 'address', label: 'Address' },
    { key: 'status', label: 'Status', type: 'select', options: ['active', 'inactive'] },
  ];

  const [departments, setDepartments] = useState<any[]>([]);
  const [positions, setPositions] = useState<any[]>([]);
  useEffect(() => {
    api.get('/departments').then((r) => setDepartments(r.data));
    api.get('/positions').then((r) => setPositions(r.data));
  }, []);

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
        <h1 style={{ margin: 0 }}>Employees</h1>
        <button onClick={openCreate} style={{ padding: '0.45rem 1rem', background: '#1a1a2e', color: '#fff', border: 'none', borderRadius: 6, cursor: 'pointer', fontSize: '0.9rem' }}>+ New Employee</button>
      </div>

      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', background: '#fff', borderRadius: 8, overflow: 'hidden', fontSize: '0.85rem' }}>
          <thead>
            <tr style={{ background: '#f8fafc', borderBottom: '2px solid #e2e8f0' }}>
              {['Code', 'Name', 'Email', 'Department', 'Position', 'Salary', 'Status', ''].map((h) => (
                <th key={h} style={{ textAlign: h === 'Salary' || h === '' ? 'center' : 'left', padding: '0.6rem 0.75rem', fontWeight: 600, color: '#475569' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {list.map((e) => (
              <tr key={e.id} style={{ borderBottom: '1px solid #f1f5f9', cursor: 'pointer' }}
                onMouseEnter={(el) => (el.currentTarget.style.background = '#f8fafc')}
                onMouseLeave={(el) => (el.currentTarget.style.background = '')}
                onClick={() => navigate(`/employees/${e.id}`)}
              >
                <td style={{ padding: '0.6rem 0.75rem' }}>{e.employee_code}</td>
                <td style={{ padding: '0.6rem 0.75rem' }}>{e.first_name} {e.last_name}</td>
                <td style={{ padding: '0.6rem 0.75rem' }}>{e.email}</td>
                <td style={{ padding: '0.6rem 0.75rem' }}>{e.department_name}</td>
                <td style={{ padding: '0.6rem 0.75rem' }}>{e.position_title}</td>
                <td style={{ padding: '0.6rem 0.75rem', textAlign: 'center' }}>${e.salary?.toLocaleString()}</td>
                <td style={{ padding: '0.6rem 0.75rem', textAlign: 'center' }}>
                  <span style={{ color: e.status === 'active' ? '#38a169' : '#e53e3e', fontSize: '0.8rem', fontWeight: 500 }}>{e.status}</span>
                </td>
                <td style={{ padding: '0.6rem 0.75rem', textAlign: 'center' }}>
                  <button onClick={(ev) => { ev.stopPropagation(); handleEdit(e); }} style={{ padding: '0.25rem 0.6rem', background: '#38a169', color: '#fff', border: 'none', borderRadius: 4, cursor: 'pointer', fontSize: '0.8rem', marginRight: 4 }}>Edit</button>
                  <button onClick={(ev) => { ev.stopPropagation(); handleDelete(e); }} style={{ padding: '0.25rem 0.6rem', background: '#e53e3e', color: '#fff', border: 'none', borderRadius: 4, cursor: 'pointer', fontSize: '0.8rem' }}>Del</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal open={modal} onClose={() => setModal(false)} title={editing ? 'Edit Employee' : 'New Employee'} wide>
        <form onSubmit={handleSubmit}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
            {fields.map((f) => (
              <div key={f.key}>
                <label style={{ display: 'block', marginBottom: '0.2rem', fontWeight: 500, fontSize: '0.8rem', color: '#475569' }}>{f.label}</label>
                {f.type === 'select' ? (
                  <select value={form[f.key] || ''} onChange={(e) => setForm({ ...form, [f.key]: e.target.value })}
                    style={{ width: '100%', padding: '0.4rem 0.5rem', borderRadius: 6, border: '1px solid #d1d5db', fontSize: '0.85rem', boxSizing: 'border-box' }}>
                    {f.options?.map((o: string) => <option key={o} value={o}>{o || '--'}</option>)}
                  </select>
                ) : (
                  <input type={f.type || 'text'} value={form[f.key] || ''} onChange={(e) => setForm({ ...form, [f.key]: e.target.value })}
                    required={f.req}
                    style={{ width: '100%', padding: '0.4rem 0.5rem', borderRadius: 6, border: '1px solid #d1d5db', fontSize: '0.85rem', boxSizing: 'border-box' }} />
                )}
              </div>
            ))}
            <div>
              <label style={{ display: 'block', marginBottom: '0.2rem', fontWeight: 500, fontSize: '0.8rem', color: '#475569' }}>Department</label>
              <select value={form.department_id || ''} onChange={(e) => setForm({ ...form, department_id: e.target.value })}
                style={{ width: '100%', padding: '0.4rem 0.5rem', borderRadius: 6, border: '1px solid #d1d5db', fontSize: '0.85rem' }}>
                <option value="">--</option>
                {departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
              </select>
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '0.2rem', fontWeight: 500, fontSize: '0.8rem', color: '#475569' }}>Position</label>
              <select value={form.position_id || ''} onChange={(e) => setForm({ ...form, position_id: e.target.value })}
                style={{ width: '100%', padding: '0.4rem 0.5rem', borderRadius: 6, border: '1px solid #d1d5db', fontSize: '0.85rem' }}>
                <option value="">--</option>
                {positions.map((p) => <option key={p.id} value={p.id}>{p.title}</option>)}
              </select>
            </div>
          </div>
          <button type="submit" style={{ marginTop: '1rem', width: '100%', padding: '0.5rem', background: '#1a1a2e', color: '#fff', border: 'none', borderRadius: 6, cursor: 'pointer', fontSize: '0.9rem' }}>
            {editing ? 'Save Changes' : 'Create Employee'}
          </button>
        </form>
      </Modal>
    </div>
  );
}
