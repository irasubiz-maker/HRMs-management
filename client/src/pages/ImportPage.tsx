import { useState, useRef } from 'react';
import api from '../api';
import { useToast } from '../components/Toast';
import Modal from '../components/Modal';

export default function ImportPage() {
  const [type, setType] = useState<'employees' | 'stock'>('employees');
  const [file, setFile] = useState<File | null>(null);
  const [result, setResult] = useState<{ imported: number; errors: { row: number; reason: string }[] } | null>(null);
  const [loading, setLoading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const { addToast } = useToast();

  const handleUpload = async () => {
    if (!file) return;
    setLoading(true);
    const formData = new FormData();
    formData.append('file', file);
    try {
      const res = await api.post(`/import/${type}`, formData, { headers: { 'Content-Type': 'multipart/form-data' } });
      setResult(res.data);
      addToast(`Imported ${res.data.imported} records`, res.data.errors.length > 0 ? 'info' : 'success');
    } catch (err: any) {
      addToast(err.response?.data?.error || 'Import failed', 'error');
    }
    setLoading(false);
  };

  const downloadTemplate = () => {
    let csv = '';
    if (type === 'employees') {
      csv = 'employee_code,first_name,last_name,email,phone,gender,hire_date,salary,address\nEMP001,John,Doe,john@example.com,555-0100,Male,2024-01-15,50000,123 Main St';
    } else {
      csv = 'code,name,description,quantity,unit,min_stock,unit_price,location\nSTK001,Office Chair,Ergonomic chair,10,pcs,5,250.00,Floor A';
    }
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${type}-template.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div>
      <h1 style={{ marginBottom: '1rem' }}>Import Data</h1>
      <div style={{ background: '#fff', padding: '1.5rem', borderRadius: 10, boxShadow: '0 1px 4px rgba(0,0,0,0.06)', maxWidth: 600 }}>
        <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem' }}>
          <button onClick={() => { setType('employees'); setResult(null); setFile(null); }}
            style={{ padding: '0.4rem 1rem', borderRadius: 6, border: '1px solid #d1d5db', cursor: 'pointer', fontSize: '0.85rem', background: type === 'employees' ? '#1a1a2e' : '#fff', color: type === 'employees' ? '#fff' : '#333' }}>
            Import Employees
          </button>
          <button onClick={() => { setType('stock'); setResult(null); setFile(null); }}
            style={{ padding: '0.4rem 1rem', borderRadius: 6, border: '1px solid #d1d5db', cursor: 'pointer', fontSize: '0.85rem', background: type === 'stock' ? '#1a1a2e' : '#fff', color: type === 'stock' ? '#fff' : '#333' }}>
            Import Stock
          </button>
        </div>

        <p style={{ fontSize: '0.85rem', color: '#475569', marginBottom: '0.75rem' }}>
          Upload a CSV file with columns: <strong>{type === 'employees' ? 'employee_code, first_name, last_name, email, phone, gender, hire_date, salary, address' : 'code, name, description, quantity, unit, min_stock, unit_price, location'}</strong>
        </p>

        <button onClick={downloadTemplate} style={{ padding: '0.35rem 0.8rem', background: '#805ad5', color: '#fff', border: 'none', borderRadius: 6, cursor: 'pointer', fontSize: '0.85rem', marginBottom: '1rem' }}>
          Download {type === 'employees' ? 'Employee' : 'Stock'} Template
        </button>

        <div style={{ marginBottom: '1rem' }}>
          <input ref={fileRef} type="file" accept=".csv" onChange={(e) => setFile(e.target.files?.[0] || null)}
            style={{ fontSize: '0.85rem' }} />
        </div>

        <button onClick={handleUpload} disabled={!file || loading}
          style={{ padding: '0.5rem 1.5rem', background: !file || loading ? '#94a3b8' : '#1a1a2e', color: '#fff', border: 'none', borderRadius: 6, cursor: !file || loading ? 'default' : 'pointer', fontSize: '0.9rem' }}>
          {loading ? 'Importing...' : `Import ${type === 'employees' ? 'Employees' : 'Stock Items'}`}
        </button>

        {result && (
          <div style={{ marginTop: '1rem', padding: '1rem', background: '#f8fafc', borderRadius: 6 }}>
            <p style={{ fontWeight: 600, color: '#38a169' }}>✓ {result.imported} records imported</p>
            {result.errors.length > 0 && (
              <div style={{ marginTop: '0.5rem' }}>
                <p style={{ fontWeight: 500, color: '#e53e3e', fontSize: '0.85rem' }}>{result.errors.length} errors:</p>
                {result.errors.slice(0, 10).map((e, i) => (
                  <p key={i} style={{ fontSize: '0.8rem', color: '#64748b' }}>Row {e.row}: {e.reason}</p>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
