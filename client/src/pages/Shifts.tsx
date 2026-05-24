import { useEffect, useState } from 'react';
import api from '../api';
import DataTable from '../components/DataTable';
import Modal from '../components/Modal';
import { useToast } from '../components/Toast';

interface Shift {
  id: number;
  name: string;
  start_time: string;
  end_time: string;
  description: string;
}

interface Assignment {
  id: number;
  employee_id: number;
  shift_id: number;
  shift_name: string;
  start_time: string;
  end_time: string;
  first_name: string;
  last_name: string;
  employee_code: string;
  effective_from: string;
  effective_to: string;
}

export default function Shifts() {
  const [shifts, setShifts] = useState<Shift[]>([]);
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [employees, setEmployees] = useState<any[]>([]);
  const [tab, setTab] = useState<'shifts' | 'assignments'>('shifts');
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState({ name: '', start_time: '', end_time: '', description: '' });
  const [assignForm, setAssignForm] = useState({ employee_id: '', shift_id: '', effective_from: '', effective_to: '' });
  const [editing, setEditing] = useState<Shift | null>(null);
  const [assignModal, setAssignModal] = useState(false);
  const { addToast } = useToast();

  const load = () => {
    api.get('/shifts').then((r) => setShifts(r.data));
    api.get('/shifts/assignments').then((r) => setAssignments(r.data));
  };
  useEffect(() => { load(); api.get('/employees').then((r) => setEmployees(r.data)); }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editing) { await api.put(`/shifts/${editing.id}`, form); addToast('Shift updated', 'success'); }
      else { await api.post('/shifts', form); addToast('Shift created', 'success'); }
      setModal(false); setEditing(null); setForm({ name: '', start_time: '', end_time: '', description: '' }); load();
    } catch (err: any) { addToast(err.response?.data?.error || 'Error', 'error'); }
  };

  const handleDelete = async (s: Shift) => {
    if (!confirm(`Delete shift "${s.name}"?`)) return;
    try { await api.delete(`/shifts/${s.id}`); addToast('Shift deleted', 'success'); load(); }
    catch { addToast('Failed to delete', 'error'); }
  };

  const handleAssign = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/shifts/assignments', assignForm);
      addToast('Assignment created', 'success');
      setAssignModal(false);
      setAssignForm({ employee_id: '', shift_id: '', effective_from: '', effective_to: '' });
      load();
    } catch (err: any) { addToast(err.response?.data?.error || 'Error', 'error'); }
  };

  const removeAssignment = async (a: Assignment) => {
    if (!confirm('Remove this assignment?')) return;
    try { await api.delete(`/shifts/assignments/${a.id}`); addToast('Assignment removed', 'success'); load(); }
    catch { addToast('Failed', 'error'); }
  };

  const shiftCols = [
    { key: 'name', label: 'Shift Name' },
    { key: 'start_time', label: 'Start' },
    { key: 'end_time', label: 'End' },
    { key: 'description', label: 'Description' },
  ];

  const assignCols = [
    { key: 'employee', label: 'Employee', render: (a: Assignment) => `${a.first_name} ${a.last_name}` },
    { key: 'shift_name', label: 'Shift' },
    { key: 'start_time', label: 'From' },
    { key: 'end_time', label: 'To' },
    { key: 'effective_from', label: 'Effective From' },
    { key: 'effective_to', label: 'Effective To', render: (a: Assignment) => a.effective_to || 'Indefinite' },
    { key: 'actions', label: '', sortable: false, render: (a: Assignment) => <button onClick={() => removeAssignment(a)} style={{ padding: '0.2rem 0.5rem', background: '#e53e3e', color: '#fff', border: 'none', borderRadius: 4, cursor: 'pointer', fontSize: '0.8rem' }}>Remove</button> },
  ];

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.5rem' }}>
        <h1 style={{ margin: 0 }}>Shift Management</h1>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button onClick={() => setTab('shifts')} style={{ padding: '0.35rem 0.8rem', borderRadius: 6, border: '1px solid #d1d5db', cursor: 'pointer', fontSize: '0.85rem', background: tab === 'shifts' ? '#1a1a2e' : '#fff', color: tab === 'shifts' ? '#fff' : '#333' }}>Shifts</button>
          <button onClick={() => setTab('assignments')} style={{ padding: '0.35rem 0.8rem', borderRadius: 6, border: '1px solid #d1d5db', cursor: 'pointer', fontSize: '0.85rem', background: tab === 'assignments' ? '#1a1a2e' : '#fff', color: tab === 'assignments' ? '#fff' : '#333' }}>Assignments</button>
          <button onClick={() => { setEditing(null); setForm({ name: '', start_time: '', end_time: '', description: '' }); setModal(true); }} style={{ padding: '0.35rem 0.8rem', background: '#3182ce', color: '#fff', border: 'none', borderRadius: 6, cursor: 'pointer', fontSize: '0.85rem' }}>+ Shift</button>
          {tab === 'assignments' && <button onClick={() => setAssignModal(true)} style={{ padding: '0.35rem 0.8rem', background: '#38a169', color: '#fff', border: 'none', borderRadius: 6, cursor: 'pointer', fontSize: '0.85rem' }}>+ Assign</button>}
        </div>
      </div>

      {tab === 'shifts' && (
        <DataTable columns={shiftCols} data={shifts} keyExtractor={(s) => s.id}
          onEdit={(s) => { setEditing(s); setForm({ name: s.name, start_time: s.start_time, end_time: s.end_time, description: s.description || '' }); setModal(true); }}
          onDelete={handleDelete} searchable pageSize={10} />
      )}

      {tab === 'assignments' && (
        <DataTable columns={assignCols} data={assignments} keyExtractor={(a) => a.id} searchable pageSize={10} />
      )}

      <Modal open={modal} onClose={() => setModal(false)} title={editing ? 'Edit Shift' : 'New Shift'}>
        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: '0.75rem' }}>
            <label style={{ display: 'block', marginBottom: '0.25rem', fontWeight: 500, fontSize: '0.85rem' }}>Name *</label>
            <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required
              style={{ width: '100%', padding: '0.4rem 0.5rem', borderRadius: 6, border: '1px solid #d1d5db', fontSize: '0.9rem', boxSizing: 'border-box' }} />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', marginBottom: '0.75rem' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '0.25rem', fontWeight: 500, fontSize: '0.85rem' }}>Start Time *</label>
              <input type="time" value={form.start_time} onChange={(e) => setForm({ ...form, start_time: e.target.value })} required
                style={{ width: '100%', padding: '0.4rem 0.5rem', borderRadius: 6, border: '1px solid #d1d5db', fontSize: '0.9rem', boxSizing: 'border-box' }} />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '0.25rem', fontWeight: 500, fontSize: '0.85rem' }}>End Time *</label>
              <input type="time" value={form.end_time} onChange={(e) => setForm({ ...form, end_time: e.target.value })} required
                style={{ width: '100%', padding: '0.4rem 0.5rem', borderRadius: 6, border: '1px solid #d1d5db', fontSize: '0.9rem', boxSizing: 'border-box' }} />
            </div>
          </div>
          <div style={{ marginBottom: '1rem' }}>
            <label style={{ display: 'block', marginBottom: '0.25rem', fontWeight: 500, fontSize: '0.85rem' }}>Description</label>
            <input value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })}
              style={{ width: '100%', padding: '0.4rem 0.5rem', borderRadius: 6, border: '1px solid #d1d5db', fontSize: '0.9rem', boxSizing: 'border-box' }} />
          </div>
          <button type="submit" style={{ width: '100%', padding: '0.5rem', background: '#1a1a2e', color: '#fff', border: 'none', borderRadius: 6, cursor: 'pointer' }}>{editing ? 'Save' : 'Create'}</button>
        </form>
      </Modal>

      <Modal open={assignModal} onClose={() => setAssignModal(false)} title="Assign Shift">
        <form onSubmit={handleAssign}>
          <div style={{ marginBottom: '0.75rem' }}>
            <label style={{ display: 'block', marginBottom: '0.25rem', fontWeight: 500, fontSize: '0.85rem' }}>Employee *</label>
            <select value={assignForm.employee_id} onChange={(e) => setAssignForm({ ...assignForm, employee_id: e.target.value })} required
              style={{ width: '100%', padding: '0.45rem 0.6rem', borderRadius: 6, border: '1px solid #d1d5db', fontSize: '0.9rem' }}>
              <option value="">-- Select --</option>
              {employees.map((e) => <option key={e.id} value={e.id}>{e.first_name} {e.last_name}</option>)}
            </select>
          </div>
          <div style={{ marginBottom: '0.75rem' }}>
            <label style={{ display: 'block', marginBottom: '0.25rem', fontWeight: 500, fontSize: '0.85rem' }}>Shift *</label>
            <select value={assignForm.shift_id} onChange={(e) => setAssignForm({ ...assignForm, shift_id: e.target.value })} required
              style={{ width: '100%', padding: '0.45rem 0.6rem', borderRadius: 6, border: '1px solid #d1d5db', fontSize: '0.9rem' }}>
              <option value="">-- Select --</option>
              {shifts.map((s) => <option key={s.id} value={s.id}>{s.name} ({s.start_time}-{s.end_time})</option>)}
            </select>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', marginBottom: '1rem' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '0.25rem', fontWeight: 500, fontSize: '0.85rem' }}>Effective From</label>
              <input type="date" value={assignForm.effective_from} onChange={(e) => setAssignForm({ ...assignForm, effective_from: e.target.value })}
                style={{ width: '100%', padding: '0.4rem 0.5rem', borderRadius: 6, border: '1px solid #d1d5db', fontSize: '0.9rem', boxSizing: 'border-box' }} />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '0.25rem', fontWeight: 500, fontSize: '0.85rem' }}>Effective To</label>
              <input type="date" value={assignForm.effective_to} onChange={(e) => setAssignForm({ ...assignForm, effective_to: e.target.value })}
                style={{ width: '100%', padding: '0.4rem 0.5rem', borderRadius: 6, border: '1px solid #d1d5db', fontSize: '0.9rem', boxSizing: 'border-box' }} />
            </div>
          </div>
          <button type="submit" style={{ width: '100%', padding: '0.5rem', background: '#1a1a2e', color: '#fff', border: 'none', borderRadius: 6, cursor: 'pointer' }}>Assign</button>
        </form>
      </Modal>
    </div>
  );
}
