import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api';
import type { Employee } from '../types';
import Modal from '../components/Modal';
import { useToast } from '../components/Toast';

export default function EmployeeProfile() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToast } = useToast();
  const [emp, setEmp] = useState<Employee | null>(null);
  const [editModal, setEditModal] = useState(false);
  const [form, setForm] = useState<any>({});

  useEffect(() => {
    api.get(`/employees/${id}`).then((r) => {
      setEmp(r.data);
      setForm(r.data);
    }).catch(() => navigate('/employees'));
  }, [id]);

  if (!emp) return <p>Loading...</p>;

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.put(`/employees/${id}`, form);
      setEmp({ ...emp, ...form });
      setEditModal(false);
      addToast('Employee updated', 'success');
    } catch (err: any) {
      addToast(err.response?.data?.error || 'Error', 'error');
    }
  };

  const infoRow = (label: string, value: string | undefined) => (
    <div style={{ display: 'flex', padding: '0.5rem 0', borderBottom: '1px solid #f1f5f9' }}>
      <span style={{ width: 150, fontWeight: 500, color: '#475569', fontSize: '0.85rem' }}>{label}</span>
      <span style={{ color: '#1e293b', fontSize: '0.9rem' }}>{value || '-'}</span>
    </div>
  );

  return (
    <div>
      <div style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        <button onClick={() => navigate('/employees')} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '1rem', color: '#3182ce' }}>← Back</button>
      </div>

      <div style={{ background: '#fff', borderRadius: 10, overflow: 'hidden', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>
        <div style={{ background: 'linear-gradient(135deg, #1a1a2e, #2d3748)', padding: '2rem', color: '#fff', display: 'flex', alignItems: 'center', gap: '1.5rem', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
            <div style={{ width: 80, height: 80, borderRadius: '50%', background: 'rgba(255,255,255,0.1)', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, border: '3px solid rgba(255,255,255,0.2)' }}>
              {emp.photo ? (
                <img src={`http://localhost:5000${emp.photo}`} alt="photo" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              ) : (
                <span style={{ fontSize: '1.8rem', opacity: 0.6 }}>👤</span>
              )}
            </div>
            <div>
              <h2 style={{ margin: '0 0 0.3rem' }}>{emp.first_name} {emp.last_name}</h2>
              <p style={{ margin: 0, opacity: 0.8, fontSize: '0.9rem' }}>{emp.position_title} · {emp.department_name}</p>
              <p style={{ margin: '0.3rem 0 0', opacity: 0.6, fontSize: '0.8rem' }}>Code: {emp.employee_code}</p>
            </div>
          </div>
          <div style={{ textAlign: 'right', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            <span style={{ background: emp.status === 'active' ? '#38a169' : '#e53e3e', padding: '0.25rem 0.75rem', borderRadius: 20, fontSize: '0.8rem', alignSelf: 'flex-end' }}>{emp.status}</span>
            <div style={{ display: 'flex', gap: '0.4rem' }}>
              <label style={{ padding: '0.35rem 0.8rem', background: 'rgba(255,255,255,0.15)', color: '#fff', border: '1px solid rgba(255,255,255,0.3)', borderRadius: 6, cursor: 'pointer', fontSize: '0.8rem' }}>
                {emp.photo ? 'Change Photo' : 'Upload Photo'}
                <input type="file" accept="image/*" style={{ display: 'none' }} onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  const fd = new FormData();
                  fd.append('photo', file);
                  try {
                    const res = await api.post(`/employees/${id}/photo`, fd, { headers: { 'Content-Type': 'multipart/form-data' } });
                    setEmp({ ...emp, photo: res.data.photo });
                    addToast('Photo uploaded', 'success');
                  } catch (err: any) { addToast(err.response?.data?.error || 'Upload failed', 'error'); }
                }} />
              </label>
              <button onClick={() => setEditModal(true)} style={{ padding: '0.35rem 0.8rem', background: 'rgba(255,255,255,0.15)', color: '#fff', border: '1px solid rgba(255,255,255,0.3)', borderRadius: 6, cursor: 'pointer', fontSize: '0.8rem' }}>Edit</button>
            </div>
          </div>
        </div>

        <div style={{ padding: '1.5rem', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
          <div>
            <h4 style={{ marginBottom: '0.5rem', color: '#475569', fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: 1 }}>Personal Info</h4>
            {infoRow('Email', emp.email)}
            {infoRow('Phone', emp.phone)}
            {infoRow('Gender', emp.gender)}
            {infoRow('Date of Birth', emp.date_of_birth)}
            {infoRow('Address', emp.address)}
          </div>
          <div>
            <h4 style={{ marginBottom: '0.5rem', color: '#475569', fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: 1 }}>Employment Info</h4>
            {infoRow('Department', emp.department_name)}
            {infoRow('Position', emp.position_title)}
            {infoRow('Hire Date', emp.hire_date)}
            {infoRow('Salary', emp.salary ? `$${emp.salary.toLocaleString()}` : '-')}
          </div>
        </div>
      </div>

      <Modal open={editModal} onClose={() => setEditModal(false)} title="Edit Employee" wide>
        <form onSubmit={handleUpdate}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
            {[
              { key: 'first_name', label: 'First Name', req: true },
              { key: 'last_name', label: 'Last Name', req: true },
              { key: 'email', label: 'Email', req: true },
              { key: 'phone', label: 'Phone' },
              { key: 'gender', label: 'Gender', type: 'select', options: ['', 'Male', 'Female'] },
              { key: 'date_of_birth', label: 'Date of Birth', type: 'date' },
              { key: 'hire_date', label: 'Hire Date', type: 'date', req: true },
              { key: 'salary', label: 'Salary', type: 'number' },
              { key: 'address', label: 'Address' },
              { key: 'status', label: 'Status', type: 'select', options: ['active', 'inactive'] },
            ].map((f) => (
              <div key={f.key}>
                <label style={{ display: 'block', marginBottom: '0.25rem', fontWeight: 500, fontSize: '0.8rem' }}>{f.label}</label>
                {f.type === 'select' ? (
                  <select value={form[f.key] || ''} onChange={(e) => setForm({ ...form, [f.key]: e.target.value })}
                    style={{ width: '100%', padding: '0.4rem 0.5rem', borderRadius: 6, border: '1px solid #d1d5db', fontSize: '0.85rem', boxSizing: 'border-box' }}>
                    {f.options?.map((o) => <option key={o} value={o}>{o || 'Select...'}</option>)}
                  </select>
                ) : (
                  <input type={f.type || 'text'} value={form[f.key] || ''} onChange={(e) => setForm({ ...form, [f.key]: e.target.value })}
                    required={f.req}
                    style={{ width: '100%', padding: '0.4rem 0.5rem', borderRadius: 6, border: '1px solid #d1d5db', fontSize: '0.85rem', boxSizing: 'border-box' }} />
                )}
              </div>
            ))}
          </div>
          <button type="submit" style={{ marginTop: '1rem', width: '100%', padding: '0.5rem', background: '#1a1a2e', color: '#fff', border: 'none', borderRadius: 6, cursor: 'pointer', fontSize: '0.9rem' }}>Save Changes</button>
        </form>
      </Modal>
    </div>
  );
}
