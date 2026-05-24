import { useEffect, useState } from 'react';
import api from '../api';
import type { StockItem, StockCategory } from '../types';
import DataTable from '../components/DataTable';
import Modal from '../components/Modal';
import { useToast } from '../components/Toast';

export default function StockPage() {
  const [items, setItems] = useState<StockItem[]>([]);
  const [categories, setCategories] = useState<StockCategory[]>([]);
  const [showLow, setShowLow] = useState(false);
  const [modal, setModal] = useState(false);
  const [catModal, setCatModal] = useState(false);
  const [form, setForm] = useState({ code: '', name: '', description: '', category_id: '', quantity: '', unit: 'pcs', min_stock: '', unit_price: '', location: '' });
  const [catForm, setCatForm] = useState({ name: '', description: '' });
  const [editing, setEditing] = useState<StockItem | null>(null);
  const { addToast } = useToast();

  const load = () => {
    const url = showLow ? '/stock/items?low_stock=true' : '/stock/items';
    api.get(url).then((r) => setItems(r.data));
  };
  useEffect(() => { load(); api.get('/stock/categories').then((r) => setCategories(r.data)); }, [showLow]);

  const openCreate = () => { setEditing(null); setForm({ code: '', name: '', description: '', category_id: '', quantity: '', unit: 'pcs', min_stock: '', unit_price: '', location: '' }); setModal(true); };

  const handleEdit = (i: StockItem) => {
    setEditing(i);
    setForm({ code: i.code, name: i.name, description: i.description || '', category_id: i.category_id?.toString() || '', quantity: i.quantity.toString(), unit: i.unit, min_stock: i.min_stock.toString(), unit_price: i.unit_price.toString(), location: i.location || '' });
    setModal(true);
  };

  const handleDelete = async (i: StockItem) => {
    if (!confirm(`Delete "${i.name}"?`)) return;
    try { await api.delete(`/stock/items/${i.id}`); addToast('Item deleted', 'success'); load(); }
    catch { addToast('Failed to delete', 'error'); }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = { ...form, category_id: form.category_id ? Number(form.category_id) : null, quantity: Number(form.quantity) || 0, min_stock: Number(form.min_stock) || 0, unit_price: Number(form.unit_price) || 0 };
    try {
      if (editing) {
        await api.put(`/stock/items/${editing.id}`, payload);
        addToast('Item updated', 'success');
      } else {
        await api.post('/stock/items', payload);
        addToast('Item created', 'success');
      }
      setModal(false);
      load();
    } catch (err: any) { addToast(err.response?.data?.error || 'Error', 'error'); }
  };

  const handleCatSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/stock/categories', catForm);
      addToast('Category created', 'success');
      setCatForm({ name: '', description: '' });
      api.get('/stock/categories').then((r) => setCategories(r.data));
      setCatModal(false);
    } catch (err: any) { addToast(err.response?.data?.error || 'Error', 'error'); }
  };

  const columns = [
    { key: 'code', label: 'Code' },
    { key: 'name', label: 'Name' },
    { key: 'category_name', label: 'Category' },
    {
      key: 'quantity', label: 'Qty', render: (i: StockItem) => (
        <span style={{ fontWeight: i.quantity <= i.min_stock ? 700 : 400, color: i.quantity <= i.min_stock ? '#e53e3e' : 'inherit' }}>{i.quantity}</span>
      ),
    },
    { key: 'unit', label: 'Unit' },
    { key: 'min_stock', label: 'Min Stock' },
    { key: 'unit_price', label: 'Price', render: (i: StockItem) => `$${i.unit_price.toFixed(2)}` },
    { key: 'location', label: 'Location' },
  ];

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
        <h1 style={{ margin: 0 }}>Stock Inventory</h1>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: '0.85rem', cursor: 'pointer' }}>
            <input type="checkbox" checked={showLow} onChange={() => setShowLow(!showLow)} /> Low stock only
          </label>
          <button onClick={() => setCatModal(true)} style={{ padding: '0.4rem 0.8rem', background: '#805ad5', color: '#fff', border: 'none', borderRadius: 6, cursor: 'pointer', fontSize: '0.85rem' }}>+ Category</button>
          <button onClick={openCreate} style={{ padding: '0.4rem 0.8rem', background: '#1a1a2e', color: '#fff', border: 'none', borderRadius: 6, cursor: 'pointer', fontSize: '0.85rem' }}>+ New Item</button>
        </div>
      </div>
      <DataTable columns={columns} data={items} keyExtractor={(i) => i.id} onEdit={handleEdit} onDelete={handleDelete} searchable pageSize={10} />
      <Modal open={modal} onClose={() => setModal(false)} title={editing ? 'Edit Item' : 'New Item'} wide>
        <form onSubmit={handleSubmit}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '0.25rem', fontWeight: 500, fontSize: '0.85rem' }}>Code *</label>
              <input value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} required
                style={{ width: '100%', padding: '0.4rem 0.5rem', borderRadius: 6, border: '1px solid #d1d5db', fontSize: '0.9rem', boxSizing: 'border-box' }} />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '0.25rem', fontWeight: 500, fontSize: '0.85rem' }}>Name *</label>
              <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required
                style={{ width: '100%', padding: '0.4rem 0.5rem', borderRadius: 6, border: '1px solid #d1d5db', fontSize: '0.9rem', boxSizing: 'border-box' }} />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '0.25rem', fontWeight: 500, fontSize: '0.85rem' }}>Category</label>
              <select value={form.category_id} onChange={(e) => setForm({ ...form, category_id: e.target.value })}
                style={{ width: '100%', padding: '0.4rem 0.5rem', borderRadius: 6, border: '1px solid #d1d5db', fontSize: '0.9rem' }}>
                <option value="">--</option>
                {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '0.25rem', fontWeight: 500, fontSize: '0.85rem' }}>Unit</label>
              <input value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value })}
                style={{ width: '100%', padding: '0.4rem 0.5rem', borderRadius: 6, border: '1px solid #d1d5db', fontSize: '0.9rem', boxSizing: 'border-box' }} />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '0.25rem', fontWeight: 500, fontSize: '0.85rem' }}>Quantity</label>
              <input type="number" value={form.quantity} onChange={(e) => setForm({ ...form, quantity: e.target.value })}
                style={{ width: '100%', padding: '0.4rem 0.5rem', borderRadius: 6, border: '1px solid #d1d5db', fontSize: '0.9rem', boxSizing: 'border-box' }} />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '0.25rem', fontWeight: 500, fontSize: '0.85rem' }}>Min Stock</label>
              <input type="number" value={form.min_stock} onChange={(e) => setForm({ ...form, min_stock: e.target.value })}
                style={{ width: '100%', padding: '0.4rem 0.5rem', borderRadius: 6, border: '1px solid #d1d5db', fontSize: '0.9rem', boxSizing: 'border-box' }} />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '0.25rem', fontWeight: 500, fontSize: '0.85rem' }}>Unit Price</label>
              <input type="number" step="0.01" value={form.unit_price} onChange={(e) => setForm({ ...form, unit_price: e.target.value })}
                style={{ width: '100%', padding: '0.4rem 0.5rem', borderRadius: 6, border: '1px solid #d1d5db', fontSize: '0.9rem', boxSizing: 'border-box' }} />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '0.25rem', fontWeight: 500, fontSize: '0.85rem' }}>Location</label>
              <input value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })}
                style={{ width: '100%', padding: '0.4rem 0.5rem', borderRadius: 6, border: '1px solid #d1d5db', fontSize: '0.9rem', boxSizing: 'border-box' }} />
            </div>
          </div>
          <div style={{ marginTop: '0.75rem' }}>
            <label style={{ display: 'block', marginBottom: '0.25rem', fontWeight: 500, fontSize: '0.85rem' }}>Description</label>
            <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })}
              style={{ width: '100%', padding: '0.4rem 0.5rem', borderRadius: 6, border: '1px solid #d1d5db', fontSize: '0.9rem', boxSizing: 'border-box', resize: 'vertical', minHeight: 50 }} />
          </div>
          <button type="submit" style={{ marginTop: '1rem', width: '100%', padding: '0.5rem', background: '#1a1a2e', color: '#fff', border: 'none', borderRadius: 6, cursor: 'pointer', fontSize: '0.9rem' }}>
            {editing ? 'Save Changes' : 'Create Item'}
          </button>
        </form>
      </Modal>
      <Modal open={catModal} onClose={() => setCatModal(false)} title="New Category">
        <form onSubmit={handleCatSubmit}>
          <div style={{ marginBottom: '0.75rem' }}>
            <label style={{ display: 'block', marginBottom: '0.25rem', fontWeight: 500, fontSize: '0.85rem' }}>Name *</label>
            <input value={catForm.name} onChange={(e) => setCatForm({ ...catForm, name: e.target.value })} required
              style={{ width: '100%', padding: '0.45rem 0.6rem', borderRadius: 6, border: '1px solid #d1d5db', fontSize: '0.9rem', boxSizing: 'border-box' }} />
          </div>
          <div style={{ marginBottom: '1rem' }}>
            <label style={{ display: 'block', marginBottom: '0.25rem', fontWeight: 500, fontSize: '0.85rem' }}>Description</label>
            <input value={catForm.description} onChange={(e) => setCatForm({ ...catForm, description: e.target.value })}
              style={{ width: '100%', padding: '0.45rem 0.6rem', borderRadius: 6, border: '1px solid #d1d5db', fontSize: '0.9rem', boxSizing: 'border-box' }} />
          </div>
          <button type="submit" style={{ width: '100%', padding: '0.5rem', background: '#1a1a2e', color: '#fff', border: 'none', borderRadius: 6, cursor: 'pointer', fontSize: '0.9rem' }}>Create</button>
        </form>
      </Modal>
    </div>
  );
}
