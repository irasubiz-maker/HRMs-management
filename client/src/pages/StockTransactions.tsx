import { useEffect, useState } from 'react';
import api from '../api';
import type { StockTransaction, StockItem, Employee } from '../types';
import DataTable from '../components/DataTable';
import Modal from '../components/Modal';
import { useToast } from '../components/Toast';

export default function StockTransactionsPage() {
  const [list, setList] = useState<StockTransaction[]>([]);
  const [items, setItems] = useState<StockItem[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState({ item_id: '', type: 'in', quantity: '', reference: '', notes: '', employee_id: '' });
  const { addToast } = useToast();

  const load = () => api.get('/stock/transactions').then((r) => setList(r.data));
  useEffect(() => { load(); api.get('/stock/items').then((r) => setItems(r.data)); api.get('/employees').then((r) => setEmployees(r.data)); }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await api.post('/stock/transactions', {
        ...form, item_id: Number(form.item_id), quantity: Number(form.quantity),
        employee_id: form.employee_id ? Number(form.employee_id) : null,
      });
      addToast(`Transaction recorded. New qty: ${res.data.new_quantity}`, 'success');
      setModal(false);
      setForm({ item_id: '', type: 'in', quantity: '', reference: '', notes: '', employee_id: '' });
      load();
    } catch (err: any) {
      addToast(err.response?.data?.error || 'Error', 'error');
    }
  };

  const columns = [
    { key: 'item_name', label: 'Item' },
    {
      key: 'type', label: 'Type', render: (t: StockTransaction) => (
        <span style={{ color: t.type === 'in' ? '#38a169' : '#e53e3e', fontWeight: 700 }}>
          {t.type === 'in' ? 'IN' : 'OUT'}
        </span>
      ),
    },
    { key: 'quantity', label: 'Quantity' },
    { key: 'reference', label: 'Reference' },
    { key: 'notes', label: 'Notes' },
    { key: 'transaction_date', label: 'Date', render: (t: StockTransaction) => new Date(t.transaction_date).toLocaleString() },
  ];

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
        <h1 style={{ margin: 0 }}>Stock Transactions</h1>
        <button onClick={() => setModal(true)} style={{ padding: '0.45rem 1rem', background: '#1a1a2e', color: '#fff', border: 'none', borderRadius: 6, cursor: 'pointer', fontSize: '0.9rem' }}>+ New Transaction</button>
      </div>
      <DataTable columns={columns} data={list} keyExtractor={(t) => t.id} searchable pageSize={10} />
      <Modal open={modal} onClose={() => setModal(false)} title="New Stock Transaction">
        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: '0.75rem' }}>
            <label style={{ display: 'block', marginBottom: '0.25rem', fontWeight: 500, fontSize: '0.85rem' }}>Item *</label>
            <select value={form.item_id} onChange={(e) => setForm({ ...form, item_id: e.target.value })} required
              style={{ width: '100%', padding: '0.45rem 0.6rem', borderRadius: 6, border: '1px solid #d1d5db', fontSize: '0.9rem' }}>
              <option value="">-- Select --</option>
              {items.map((i) => <option key={i.id} value={i.id}>{i.name} (qty: {i.quantity})</option>)}
            </select>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', marginBottom: '0.75rem' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '0.25rem', fontWeight: 500, fontSize: '0.85rem' }}>Type</label>
              <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}
                style={{ width: '100%', padding: '0.45rem 0.6rem', borderRadius: 6, border: '1px solid #d1d5db', fontSize: '0.9rem' }}>
                <option value="in">Stock In</option>
                <option value="out">Stock Out</option>
              </select>
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '0.25rem', fontWeight: 500, fontSize: '0.85rem' }}>Quantity *</label>
              <input type="number" value={form.quantity} onChange={(e) => setForm({ ...form, quantity: e.target.value })} required
                style={{ width: '100%', padding: '0.45rem 0.6rem', borderRadius: 6, border: '1px solid #d1d5db', fontSize: '0.9rem', boxSizing: 'border-box' }} />
            </div>
          </div>
          <div style={{ marginBottom: '0.75rem' }}>
            <label style={{ display: 'block', marginBottom: '0.25rem', fontWeight: 500, fontSize: '0.85rem' }}>Reference (PO#, etc)</label>
            <input value={form.reference} onChange={(e) => setForm({ ...form, reference: e.target.value })}
              style={{ width: '100%', padding: '0.45rem 0.6rem', borderRadius: 6, border: '1px solid #d1d5db', fontSize: '0.9rem', boxSizing: 'border-box' }} />
          </div>
          <div style={{ marginBottom: '0.75rem' }}>
            <label style={{ display: 'block', marginBottom: '0.25rem', fontWeight: 500, fontSize: '0.85rem' }}>Notes</label>
            <input value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })}
              style={{ width: '100%', padding: '0.45rem 0.6rem', borderRadius: 6, border: '1px solid #d1d5db', fontSize: '0.9rem', boxSizing: 'border-box' }} />
          </div>
          <div style={{ marginBottom: '1rem' }}>
            <label style={{ display: 'block', marginBottom: '0.25rem', fontWeight: 500, fontSize: '0.85rem' }}>Employee (optional)</label>
            <select value={form.employee_id} onChange={(e) => setForm({ ...form, employee_id: e.target.value })}
              style={{ width: '100%', padding: '0.45rem 0.6rem', borderRadius: 6, border: '1px solid #d1d5db', fontSize: '0.9rem' }}>
              <option value="">--</option>
              {employees.map((e) => <option key={e.id} value={e.id}>{e.first_name} {e.last_name}</option>)}
            </select>
          </div>
          <button type="submit" style={{ width: '100%', padding: '0.5rem', background: '#1a1a2e', color: '#fff', border: 'none', borderRadius: 6, cursor: 'pointer', fontSize: '0.9rem' }}>Record Transaction</button>
        </form>
      </Modal>
    </div>
  );
}
