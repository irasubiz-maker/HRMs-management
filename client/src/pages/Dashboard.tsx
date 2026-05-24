import { useEffect, useState } from 'react';
import { Chart as ChartJS, ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, PointElement, LineElement } from 'chart.js';
import { Doughnut, Bar } from 'react-chartjs-2';
import api from '../api';
import { useAuth } from '../context/AuthContext';
import type { DashboardData } from '../types';

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, PointElement, LineElement);

export default function Dashboard() {
  const { user } = useAuth();
  const [data, setData] = useState<DashboardData | null>(null);

  useEffect(() => {
    api.get('/dashboard').then((res) => setData(res.data));
  }, []);

  if (!data) return <p>Loading...</p>;

  const cards = [
    { label: 'Active Employees', value: data.totalEmployees, color: '#3182ce', bg: '#ebf8ff' },
    { label: 'Departments', value: data.totalDepartments, color: '#38a169', bg: '#f0fff4' },
    { label: 'Stock Items', value: data.totalStockItems, color: '#d69e2e', bg: '#fffbeb' },
    { label: 'Low Stock Items', value: data.lowStockItems, color: data.lowStockItems > 0 ? '#e53e3e' : '#38a169', bg: data.lowStockItems > 0 ? '#fff5f5' : '#f0fff4' },
    { label: 'Pending Leaves', value: data.pendingLeaves, color: data.pendingLeaves > 0 ? '#e53e3e' : '#38a169', bg: data.pendingLeaves > 0 ? '#fff5f5' : '#f0fff4' },
    { label: 'Today Present', value: data.todayPresent, color: '#805ad5', bg: '#faf5ff' },
  ];

  const deptChart = {
    labels: data.departmentStats.map((d) => d.name),
    datasets: [{ label: 'Employees', data: data.departmentStats.map((d) => d.employee_count), backgroundColor: ['#3182ce', '#38a169', '#d69e2e', '#e53e3e', '#805ad5', '#d53f8c', '#319795'], borderRadius: 4 }],
  };

  const stockChart = {
    labels: ['In Stock', 'Low Stock'],
    datasets: [{
      data: [data.totalStockItems - data.lowStockItems, data.lowStockItems],
      backgroundColor: ['#38a169', '#e53e3e'],
      borderWidth: 0,
    }],
  };

  return (
    <div>
      <h1 style={{ marginBottom: '1.5rem' }}>Dashboard</h1>

      <div style={{ background: '#fff', padding: '0.8rem 1.2rem', borderRadius: 8, marginBottom: '1.5rem', boxShadow: '0 1px 3px rgba(0,0,0,0.06)', display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
        <span style={{ fontSize: '0.9rem', color: '#64748b' }}>Logged in as</span>
        <span style={{ fontWeight: 600, color: '#1a1a2e' }}>{user?.username}</span>
        <span style={{ background: user?.role === 'admin' ? '#ebf8ff' : '#f0fff4', color: user?.role === 'admin' ? '#3182ce' : '#38a169', padding: '0.2rem 0.6rem', borderRadius: 4, fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase' }}>{user?.role}</span>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
        {cards.map((c) => (
          <div key={c.label} style={{ background: '#fff', padding: '1.2rem', borderRadius: 10, boxShadow: '0 1px 3px rgba(0,0,0,0.06)', borderLeft: `4px solid ${c.color}` }}>
            <p style={{ color: '#64748b', fontSize: '0.8rem', marginBottom: '0.3rem', textTransform: 'uppercase', letterSpacing: 0.5 }}>{c.label}</p>
            <p style={{ fontSize: '2rem', fontWeight: 'bold', color: c.color }}>{c.value}</p>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '1.5rem' }}>
        <div style={{ background: '#fff', padding: '1.2rem', borderRadius: 10, boxShadow: '0 1px 3px rgba(0,0,0,0.06)' }}>
          <h3 style={{ marginBottom: '0.8rem', fontSize: '0.95rem', color: '#475569' }}>Employees by Department</h3>
          <Bar data={deptChart} options={{ responsive: true, plugins: { legend: { display: false } } }} />
        </div>
        <div style={{ background: '#fff', padding: '1.2rem', borderRadius: 10, boxShadow: '0 1px 3px rgba(0,0,0,0.06)', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <h3 style={{ marginBottom: '0.8rem', fontSize: '0.95rem', color: '#475569' }}>Stock Health</h3>
          <div style={{ width: 220 }}>
            <Doughnut data={stockChart} options={{ plugins: { legend: { position: 'bottom' } }, cutout: '65%' }} />
          </div>
        </div>
      </div>

      {data.recentTransactions.length > 0 && (
        <div style={{ background: '#fff', padding: '1rem', borderRadius: 10, boxShadow: '0 1px 3px rgba(0,0,0,0.06)' }}>
          <h3 style={{ marginBottom: '0.8rem', fontSize: '0.95rem', color: '#475569' }}>Recent Stock Transactions</h3>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem' }}>
            <thead>
              <tr style={{ borderBottom: '2px solid #f1f5f9' }}>
                <th style={{ textAlign: 'left', padding: '0.5rem', color: '#64748b' }}>Item</th>
                <th style={{ textAlign: 'center', padding: '0.5rem', color: '#64748b' }}>Type</th>
                <th style={{ textAlign: 'right', padding: '0.5rem', color: '#64748b' }}>Qty</th>
              </tr>
            </thead>
            <tbody>
              {data.recentTransactions.map((t) => (
                <tr key={t.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                  <td style={{ padding: '0.5rem' }}>{t.item_name}</td>
                  <td style={{ padding: '0.5rem', textAlign: 'center' }}>
                    <span style={{ color: t.type === 'in' ? '#38a169' : '#e53e3e', fontWeight: 700, fontSize: '0.8rem' }}>{t.type.toUpperCase()}</span>
                  </td>
                  <td style={{ padding: '0.5rem', textAlign: 'right' }}>{t.quantity}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
