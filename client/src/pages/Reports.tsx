import { useEffect, useState, useRef } from 'react';
import api from '../api';
import { useToast } from '../components/Toast';

const reports = [
  { key: 'employees', label: 'Employee List' },
  { key: 'stock', label: 'Stock Inventory' },
  { key: 'payroll', label: 'Payroll Records' },
  { key: 'attendance', label: 'Attendance Log' },
];

export default function Reports() {
  const [data, setData] = useState<any[]>([]);
  const [report, setReport] = useState('employees');
  const [loading, setLoading] = useState(false);
  const [params, setParams] = useState({ period: '', start_date: '', end_date: '' });
  const { addToast } = useToast();
  const tableRef = useRef<HTMLTableElement>(null);

  useEffect(() => {
    setLoading(true);
    const url = `/reports/${report}${report === 'payroll' && params.period ? `?period=${params.period}` : ''}${report === 'attendance' ? `?start_date=${params.start_date}&end_date=${params.end_date}` : ''}`;
    api.get(url).then((r) => {
      setData(r.data);
      setLoading(false);
    }).catch(() => { setLoading(false); addToast('Failed to load report', 'error'); });
  }, [report, params]);

  const downloadCSV = () => {
    if (data.length === 0) return;
    const headers = Object.keys(data[0]);
    const csv = [headers.join(','), ...data.map((row) => headers.map((h) => {
      const val = row[h];
      if (val == null) return '';
      const s = String(val).replace(/"/g, '""');
      return s.includes(',') || s.includes('"') ? `"${s}"` : s;
    }).join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${report}-report.csv`;
    a.click();
    URL.revokeObjectURL(url);
    addToast('CSV downloaded', 'success');
  };

  const printTable = () => {
    const w = window.open('', '_blank');
    if (!w) return;
    const headers = Object.keys(data[0] || {});
    const html = `<html><head><title>${report} Report</title>
      <style>body{font-family:Helvetica,Arial,sans-serif;padding:20px}
      table{border-collapse:collapse;width:100%;font-size:12px}
      th,td{border:1px solid #ccc;padding:6px;text-align:left}
      th{background:#f0f0f0}</style></head>
      <body><h2>${report.toUpperCase()} Report</h2>
      <table><thead><tr>${headers.map((h) => `<th>${h}</th>`).join('')}</tr></thead>
      <tbody>${data.map((row) => `<tr>${headers.map((h) => `<td>${row[h] ?? ''}</td>`).join('')}</tr>`).join('')}</tbody></table></body></html>`;
    w.document.write(html);
    w.print();
  };

  return (
    <div>
      <h1 style={{ marginBottom: '1rem' }}>Reports</h1>
      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem', flexWrap: 'wrap', alignItems: 'end' }}>
        {reports.map((r) => (
          <button key={r.key} onClick={() => { setReport(r.key); setParams({ period: '', start_date: '', end_date: '' }); }}
            style={{
              padding: '0.4rem 1rem', borderRadius: 6, border: '1px solid #d1d5db', cursor: 'pointer', fontSize: '0.85rem',
              background: report === r.key ? '#1a1a2e' : '#fff', color: report === r.key ? '#fff' : '#333',
            }}>{r.label}</button>
        ))}
        <div style={{ flex: 1 }} />
        <button onClick={downloadCSV} style={{ padding: '0.4rem 1rem', background: '#38a169', color: '#fff', border: 'none', borderRadius: 6, cursor: 'pointer', fontSize: '0.85rem' }}>Download CSV</button>
        <button onClick={printTable} style={{ padding: '0.4rem 1rem', background: '#3182ce', color: '#fff', border: 'none', borderRadius: 6, cursor: 'pointer', fontSize: '0.85rem' }}>Print</button>
      </div>

      {report === 'payroll' && (
        <div style={{ marginBottom: '0.75rem' }}>
          <input placeholder="Filter by period (e.g. 2024-01)" value={params.period} onChange={(e) => setParams({ ...params, period: e.target.value })}
            style={{ padding: '0.4rem 0.6rem', borderRadius: 6, border: '1px solid #d1d5db', fontSize: '0.85rem' }} />
        </div>
      )}
      {report === 'attendance' && (
        <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.75rem' }}>
          <input type="date" placeholder="Start" value={params.start_date} onChange={(e) => setParams({ ...params, start_date: e.target.value })}
            style={{ padding: '0.4rem 0.6rem', borderRadius: 6, border: '1px solid #d1d5db', fontSize: '0.85rem' }} />
          <input type="date" placeholder="End" value={params.end_date} onChange={(e) => setParams({ ...params, end_date: e.target.value })}
            style={{ padding: '0.4rem 0.6rem', borderRadius: 6, border: '1px solid #d1d5db', fontSize: '0.85rem' }} />
        </div>
      )}

      {loading ? <p>Loading...</p> : (
        <div style={{ overflowX: 'auto', background: '#fff', borderRadius: 8, boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>
          <table ref={tableRef} style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.82rem' }}>
            <thead>
              <tr style={{ background: '#f8fafc', borderBottom: '2px solid #e2e8f0' }}>
                {data[0] && Object.keys(data[0]).map((h) => (
                  <th key={h} style={{ textAlign: 'left', padding: '0.6rem 0.75rem', fontWeight: 600, color: '#475569', textTransform: 'capitalize' }}>
                    {h.replace(/_/g, ' ')}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.map((row, i) => (
                <tr key={i} style={{ borderBottom: '1px solid #f1f5f9' }}>
                  {Object.values(row).map((val: any, j) => (
                    <td key={j} style={{ padding: '0.5rem 0.75rem' }}>
                      {typeof val === 'number' && report === 'stock' && j === Object.keys(row).length - 2
                        ? `$${Number(val).toFixed(2)}`
                        : typeof val === 'number' && (report === 'payroll' || Object.keys(row)[j].includes('salary'))
                          ? `$${Number(val).toLocaleString()}`
                          : val ?? '-'}
                    </td>
                  ))}
                </tr>
              ))}
              {data.length === 0 && (
                <tr><td colSpan={Object.keys(data[0] || {}).length || 1} style={{ padding: '2rem', textAlign: 'center', color: '#94a3b8' }}>No data</td></tr>
              )}
            </tbody>
          </table>
          <p style={{ padding: '0.5rem 0.75rem', color: '#94a3b8', fontSize: '0.8rem' }}>{data.length} records</p>
        </div>
      )}
    </div>
  );
}
