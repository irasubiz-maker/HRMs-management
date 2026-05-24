import { useEffect, useState } from 'react';
import api from '../api';

interface Activity {
  id: number;
  user_id: number;
  username: string;
  action: string;
  entity: string;
  entity_id: number;
  details: string;
  created_at: string;
}

export default function ActivityLog() {
  const [list, setList] = useState<Activity[]>([]);
  const [filter, setFilter] = useState({ entity: '', action: '' });

  useEffect(() => {
    const params = new URLSearchParams();
    if (filter.entity) params.set('entity', filter.entity);
    if (filter.action) params.set('action', filter.action);
    api.get(`/activity?${params.toString()}`).then((r) => setList(r.data));
  }, [filter]);

  const actionColor = (a: string) => {
    switch (a) {
      case 'create': return '#38a169';
      case 'update': return '#3182ce';
      case 'delete': return '#e53e3e';
      default: return '#718096';
    }
  };

  return (
    <div>
      <h1 style={{ marginBottom: '1rem' }}>Activity Log</h1>
      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem', flexWrap: 'wrap' }}>
        <select value={filter.entity} onChange={(e) => setFilter({ ...filter, entity: e.target.value })}
          style={{ padding: '0.4rem 0.6rem', borderRadius: 6, border: '1px solid #d1d5db', fontSize: '0.85rem' }}>
          <option value="">All Entities</option>
          {['department', 'position', 'employee', 'attendance', 'leave', 'payroll', 'stock_item', 'stock_category', 'stock_transaction', 'user', 'leave_balance'].map((e) => (
            <option key={e} value={e}>{e.replace(/_/g, ' ')}</option>
          ))}
        </select>
        <select value={filter.action} onChange={(e) => setFilter({ ...filter, action: e.target.value })}
          style={{ padding: '0.4rem 0.6rem', borderRadius: 6, border: '1px solid #d1d5db', fontSize: '0.85rem' }}>
          <option value="">All Actions</option>
          <option value="create">Create</option>
          <option value="update">Update</option>
          <option value="delete">Delete</option>
        </select>
        <span style={{ fontSize: '0.85rem', color: '#64748b', alignSelf: 'center' }}>{list.length} records</span>
      </div>
      <div style={{ overflowX: 'auto', background: '#fff', borderRadius: 8, boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.84rem' }}>
          <thead>
            <tr style={{ background: '#f8fafc', borderBottom: '2px solid #e2e8f0' }}>
              <th style={{ textAlign: 'left', padding: '0.6rem 0.75rem' }}>Date/Time</th>
              <th style={{ textAlign: 'left', padding: '0.6rem 0.75rem' }}>User</th>
              <th style={{ textAlign: 'center', padding: '0.6rem 0.75rem' }}>Action</th>
              <th style={{ textAlign: 'left', padding: '0.6rem 0.75rem' }}>Entity</th>
              <th style={{ textAlign: 'right', padding: '0.6rem 0.75rem' }}>ID</th>
            </tr>
          </thead>
          <tbody>
            {list.map((a) => (
              <tr key={a.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                <td style={{ padding: '0.6rem 0.75rem', whiteSpace: 'nowrap' }}>{new Date(a.created_at).toLocaleString()}</td>
                <td style={{ padding: '0.6rem 0.75rem' }}>{a.username}</td>
                <td style={{ padding: '0.6rem 0.75rem', textAlign: 'center' }}>
                  <span style={{ color: actionColor(a.action), fontWeight: 600, fontSize: '0.8rem' }}>{a.action}</span>
                </td>
                <td style={{ padding: '0.6rem 0.75rem', textTransform: 'capitalize' }}>{a.entity.replace(/_/g, ' ')}</td>
                <td style={{ padding: '0.6rem 0.75rem', textAlign: 'right' }}>{a.entity_id || '-'}</td>
              </tr>
            ))}
            {list.length === 0 && (
              <tr><td colSpan={5} style={{ padding: '2rem', textAlign: 'center', color: '#94a3b8' }}>No activity recorded yet</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
