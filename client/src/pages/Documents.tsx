import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import api from '../api';
import { useToast } from '../components/Toast';
import Modal from '../components/Modal';

interface Document {
  id: number;
  employee_id: number;
  name: string;
  type: string;
  file_path: string;
  file_size: number;
  created_at: string;
}

export default function Documents() {
  const { id } = useParams();
  const employeeId = id || '0';
  const [docs, setDocs] = useState<Document[]>([]);
  const [uploadModal, setUploadModal] = useState(false);
  const [form, setForm] = useState({ name: '', type: '' });
  const [file, setFile] = useState<File | null>(null);
  const { addToast } = useToast();

  const load = () => { if (employeeId !== '0') api.get(`/documents/${employeeId}`).then((r) => setDocs(r.data)); };
  useEffect(() => { load(); }, [employeeId]);

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) return;
    const fd = new FormData();
    fd.append('file', file);
    fd.append('name', form.name || file.name);
    fd.append('type', form.type || '');
    try {
      await api.post(`/documents/${employeeId}/upload`, fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      addToast('Document uploaded', 'success');
      setUploadModal(false);
      setForm({ name: '', type: '' });
      setFile(null);
      load();
    } catch (err: any) { addToast(err.response?.data?.error || 'Upload failed', 'error'); }
  };

  const handleDelete = async (doc: Document) => {
    if (!confirm(`Delete "${doc.name}"?`)) return;
    try { await api.delete(`/documents/${doc.id}`); addToast('Document deleted', 'success'); load(); }
    catch { addToast('Failed to delete', 'error'); }
  };

  const formatSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const extColor = (ext: string) => {
    const map: Record<string, string> = {
      pdf: '#e53e3e', doc: '#3182ce', docx: '#3182ce', xls: '#38a169', xlsx: '#38a169',
      jpg: '#d69e2e', jpeg: '#d69e2e', png: '#d69e2e', txt: '#718096',
    };
    return map[ext.toLowerCase()] || '#718096';
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
        <h1 style={{ margin: 0 }}>Employee Documents</h1>
        <button onClick={() => setUploadModal(true)} style={{ padding: '0.4rem 0.8rem', background: '#3182ce', color: '#fff', border: 'none', borderRadius: 6, cursor: 'pointer', fontSize: '0.85rem' }}>+ Upload</button>
      </div>

      {docs.length === 0 ? (
        <div style={{ background: '#fff', padding: '3rem', textAlign: 'center', borderRadius: 10, color: '#94a3b8' }}>
          <p style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>📄</p>
          <p>No documents uploaded yet</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gap: '0.5rem' }}>
          {docs.map((d) => (
            <div key={d.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: '#fff', padding: '0.75rem 1rem', borderRadius: 8, boxShadow: '0 1px 3px rgba(0,0,0,0.04)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <span style={{ fontWeight: 700, color: extColor(d.type), fontSize: '0.8rem', textTransform: 'uppercase', background: '#f8fafc', padding: '0.3rem 0.5rem', borderRadius: 4 }}>{d.type || 'FILE'}</span>
                <div>
                  <a href={`http://localhost:5000${d.file_path}`} target="_blank" rel="noreferrer" style={{ fontWeight: 500, color: '#1e293b', textDecoration: 'none', fontSize: '0.9rem' }}>{d.name}</a>
                  <div style={{ fontSize: '0.75rem', color: '#94a3b8', marginTop: 2 }}>{formatSize(d.file_size)} · {new Date(d.created_at).toLocaleDateString()}</div>
                </div>
              </div>
              <button onClick={() => handleDelete(d)} style={{ padding: '0.25rem 0.5rem', background: 'transparent', color: '#e53e3e', border: '1px solid #e53e3e', borderRadius: 4, cursor: 'pointer', fontSize: '0.8rem' }}>Delete</button>
            </div>
          ))}
        </div>
      )}

      <Modal open={uploadModal} onClose={() => setUploadModal(false)} title="Upload Document">
        <form onSubmit={handleUpload}>
          <div style={{ marginBottom: '0.75rem' }}>
            <label style={{ display: 'block', marginBottom: '0.25rem', fontWeight: 500, fontSize: '0.85rem' }}>Document Name</label>
            <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
              style={{ width: '100%', padding: '0.45rem 0.6rem', borderRadius: 6, border: '1px solid #d1d5db', fontSize: '0.9rem', boxSizing: 'border-box' }} />
          </div>
          <div style={{ marginBottom: '0.75rem' }}>
            <label style={{ display: 'block', marginBottom: '0.25rem', fontWeight: 500, fontSize: '0.85rem' }}>Type (pdf, doc, etc)</label>
            <input value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}
              style={{ width: '100%', padding: '0.45rem 0.6rem', borderRadius: 6, border: '1px solid #d1d5db', fontSize: '0.9rem', boxSizing: 'border-box' }} />
          </div>
          <div style={{ marginBottom: '1rem' }}>
            <label style={{ display: 'block', marginBottom: '0.25rem', fontWeight: 500, fontSize: '0.85rem' }}>File * (max 10MB)</label>
            <input type="file" onChange={(e) => setFile(e.target.files?.[0] || null)} required
              style={{ fontSize: '0.85rem' }} />
          </div>
          <button type="submit" disabled={!file} style={{ width: '100%', padding: '0.5rem', background: !file ? '#94a3b8' : '#1a1a2e', color: '#fff', border: 'none', borderRadius: 6, cursor: !file ? 'default' : 'pointer' }}>Upload</button>
        </form>
      </Modal>
    </div>
  );
}
