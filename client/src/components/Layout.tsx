import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useState } from 'react';
import NotificationBell from './NotificationBell';

const links = [
  { to: '/', label: 'Dashboard', icon: '📊' },
  { to: '/employees', label: 'Employees', icon: '👥' },
  { to: '/departments', label: 'Departments', icon: '🏢' },
  { to: '/positions', label: 'Positions', icon: '📋' },
  { to: '/attendance', label: 'Attendance', icon: '⏰' },
  { to: '/leaves', label: 'Leaves', icon: '🏖️' },
  { to: '/leave-balances', label: 'Leave Balances', icon: '📅' },
  { to: '/payroll', label: 'Payroll', icon: '💰' },
  { to: '/payroll-calc', label: 'Payroll Calc', icon: '🧮' },
  { to: '/shifts', label: 'Shifts', icon: '🕐' },
  { to: '/stock', label: 'Stock', icon: '📦' },
  { to: '/stock-transactions', label: 'Stock Txns', icon: '🔄' },
  { to: '/reports', label: 'Reports', icon: '📄' },
  { to: '/import', label: 'Import', icon: '📥' },
  { to: '/activity', label: 'Activity Log', icon: '📋' },
  { to: '/users', label: 'Users', icon: '🔐' },
];

export default function Layout({ children }: { children: React.ReactNode }) {
  const { logout, user } = useAuth();
  const { dark, toggle } = useTheme();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const sidebarWidth = collapsed ? 60 : 220;

  const sidebarContent = (
    <>
      <div style={{ padding: collapsed ? '0.8rem 0' : '0.8rem 1rem', textAlign: 'center', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
        {collapsed ? <span style={{ fontSize: '1.1rem', fontWeight: 'bold' }}>H</span> : <h2 style={{ margin: 0, fontSize: '1rem', letterSpacing: 1 }}>HRMS</h2>}
      </div>
      <button onClick={() => setCollapsed(!collapsed)} style={{
        background: 'none', border: 'none', color: '#a0aec0', cursor: 'pointer', padding: '0.35rem', fontSize: '0.75rem',
        borderBottom: '1px solid rgba(255,255,255,0.08)', display: 'none',
      }} className="sidebar-collapse-btn">
        {collapsed ? '→' : '←'}
      </button>
      <div style={{ flex: 1, overflowY: 'auto', padding: '0.3rem 0' }}>
        {links.map((l) => (
          <NavLink key={l.to} to={l.to} onClick={() => setMobileOpen(false)}
            style={({ isActive }) => ({
              display: 'flex', alignItems: 'center', gap: 10, padding: collapsed ? '0.6rem 0' : '0.45rem 1rem',
              color: isActive ? '#fff' : '#a0aec0', background: isActive ? 'rgba(255,255,255,0.1)' : 'transparent',
              textDecoration: 'none', fontSize: '0.82rem', justifyContent: collapsed ? 'center' : 'flex-start',
              whiteSpace: 'nowrap', transition: 'all 0.15s',
            })}
          >
            <span style={{ fontSize: '0.9rem' }}>{l.icon}</span>
            {!collapsed && <span>{l.label}</span>}
          </NavLink>
        ))}
      </div>
      <div style={{ padding: collapsed ? '0.5rem 0' : '0.6rem 1rem', borderTop: '1px solid rgba(255,255,255,0.08)', fontSize: '0.78rem', color: '#718096', textAlign: collapsed ? 'center' : 'left' }}>
        {!collapsed && <div style={{ marginBottom: 4 }}>{user?.username} ({user?.role})</div>}
        <button onClick={handleLogout} style={{
          padding: collapsed ? '0.35rem 0' : '0.35rem 1rem', width: '100%',
          background: 'rgba(229,62,62,0.2)', color: '#fc8181', border: '1px solid rgba(229,62,62,0.3)',
          borderRadius: 6, cursor: 'pointer', fontSize: '0.78rem',
        }}>{collapsed ? '⏻' : 'Logout'}</button>
      </div>
    </>
  );

  return (
    <div style={{ minHeight: '100vh', display: 'flex', background: dark ? '#0f172a' : '#f1f5f9', color: dark ? '#e2e8f0' : '#1e293b', transition: 'all 0.2s' }}>
      {/* Desktop sidebar */}
      <nav style={{
        width: sidebarWidth, background: '#1a1a2e', color: '#fff', display: 'flex', flexDirection: 'column',
        transition: 'width 0.25s ease', position: 'fixed', top: 0, left: 0, bottom: 0, zIndex: 100,
        overflow: 'hidden',
      }} className="desktop-sidebar">
        {sidebarContent}
      </nav>

      {/* Mobile overlay */}
      {mobileOpen && <div onClick={() => setMobileOpen(false)} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 200 }} className="mobile-overlay" />}

      {/* Mobile sidebar */}
      <nav style={{
        position: 'fixed', top: 0, left: 0, bottom: 0, width: 260, background: '#1a1a2e', color: '#fff',
        zIndex: 300, display: 'flex', flexDirection: 'column', transform: mobileOpen ? 'translateX(0)' : 'translateX(-100%)',
        transition: 'transform 0.3s ease',
      }} className="mobile-sidebar">
        <div style={{ padding: '1rem', textAlign: 'right' }}>
          <button onClick={() => setMobileOpen(false)} style={{ background: 'none', border: 'none', color: '#fff', fontSize: '1.3rem', cursor: 'pointer' }}>✕</button>
        </div>
        <div style={{ flex: 1, overflowY: 'auto' }}>
          {links.map((l) => (
            <NavLink key={l.to} to={l.to} onClick={() => setMobileOpen(false)}
              style={({ isActive }) => ({
                display: 'flex', alignItems: 'center', gap: 10, padding: '0.6rem 1rem',
                color: isActive ? '#fff' : '#a0aec0', background: isActive ? 'rgba(255,255,255,0.1)' : 'transparent',
                textDecoration: 'none', fontSize: '0.9rem',
              })}
            ><span>{l.icon}</span><span>{l.label}</span></NavLink>
          ))}
        </div>
        <div style={{ padding: '1rem', borderTop: '1px solid rgba(255,255,255,0.08)', fontSize: '0.85rem', color: '#718096' }}>
          <div>{user?.username} ({user?.role})</div>
          <button onClick={handleLogout} style={{ marginTop: 6, padding: '0.4rem 1rem', width: '100%', background: 'rgba(229,62,62,0.2)', color: '#fc8181', border: '1px solid rgba(229,62,62,0.3)', borderRadius: 6, cursor: 'pointer' }}>Logout</button>
        </div>
      </nav>

      <main style={{
        marginLeft: sidebarWidth, flex: 1, padding: '1rem 1.5rem', minHeight: '100vh',
        transition: 'margin-left 0.25s ease', overflow: 'auto',
      }} className="main-content">
        {/* Top bar */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
          <button onClick={() => setMobileOpen(true)} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '1.3rem', color: dark ? '#e2e8f0' : '#1e293b' }} className="mobile-menu-btn">
            ☰
          </button>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginLeft: 'auto' }}>
            <button onClick={toggle} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '1.1rem', padding: 4 }}>
              {dark ? '☀️' : '🌙'}
            </button>
            <NotificationBell />
          </div>
        </div>
        {children}
      </main>
    </div>
  );
}
