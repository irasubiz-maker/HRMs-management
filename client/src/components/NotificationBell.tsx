import { useEffect, useState, useRef } from 'react';
import api from '../api';

interface Notification {
  id: number;
  title: string;
  message: string;
  type: string;
  read: number;
  created_at: string;
}

export default function NotificationBell() {
  const [notifs, setNotifs] = useState<Notification[]>([]);
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  const load = () => api.get('/notifications?unreadOnly=true').then((r) => setNotifs(r.data));

  useEffect(() => {
    load();
    const interval = setInterval(load, 30000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const markRead = async (id: number) => {
    await api.put(`/notifications/${id}/read`);
    load();
  };

  const markAllRead = async () => {
    await api.put('/notifications/read-all');
    load();
  };

  const typeIcon = (t: string) => {
    switch (t) {
      case 'stock': return '📦';
      case 'leave': return '🏖️';
      case 'payroll': return '💰';
      case 'warning': return '⚠️';
      default: return '🔔';
    }
  };

  return (
    <div ref={ref} style={{ position: 'relative' }}>
      <button onClick={() => setOpen(!open)} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '1.2rem', position: 'relative', padding: 4 }}>
        🔔
        {notifs.length > 0 && (
          <span style={{
            position: 'absolute', top: -2, right: -2, background: '#e53e3e', color: '#fff',
            borderRadius: '50%', width: 18, height: 18, fontSize: '0.7rem', display: 'flex',
            alignItems: 'center', justifyContent: 'center', fontWeight: 700,
          }}>{notifs.length > 9 ? '9+' : notifs.length}</span>
        )}
      </button>
      {open && (
        <div style={{
          position: 'absolute', top: '100%', right: 0, width: 340, background: '#fff', borderRadius: 10,
          boxShadow: '0 8px 30px rgba(0,0,0,0.15)', zIndex: 999, maxHeight: 400, overflow: 'auto',
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.75rem 1rem', borderBottom: '1px solid #f1f5f9' }}>
            <strong style={{ fontSize: '0.9rem' }}>Notifications</strong>
            {notifs.length > 0 && <button onClick={markAllRead} style={{ background: 'none', border: 'none', color: '#3182ce', cursor: 'pointer', fontSize: '0.8rem' }}>Mark all read</button>}
          </div>
          {notifs.length === 0 ? (
            <p style={{ padding: '2rem 1rem', textAlign: 'center', color: '#94a3b8', fontSize: '0.85rem' }}>No new notifications</p>
          ) : (
            notifs.map((n) => (
              <div key={n.id} onClick={() => markRead(n.id)} style={{
                padding: '0.6rem 1rem', borderBottom: '1px solid #f8fafc', cursor: 'pointer', transition: 'background 0.15s',
              }} onMouseEnter={(e) => (e.currentTarget.style.background = '#f8fafc')}
                 onMouseLeave={(e) => (e.currentTarget.style.background = '')}>
                <div style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}>
                  <span>{typeIcon(n.type)}</span>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '0.85rem' }}>{n.title}</div>
                    <div style={{ fontSize: '0.8rem', color: '#64748b', marginTop: 2 }}>{n.message}</div>
                    <div style={{ fontSize: '0.7rem', color: '#94a3b8', marginTop: 3 }}>{new Date(n.created_at).toLocaleString()}</div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
