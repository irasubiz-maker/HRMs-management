import { useState, useMemo } from 'react';

interface Column<T> {
  key: string;
  label: string;
  render?: (row: T) => React.ReactNode;
  sortable?: boolean;
  width?: string;
}

interface DataTableProps<T> {
  columns: Column<T>[];
  data: T[];
  keyExtractor: (row: T) => string | number;
  onEdit?: (row: T) => void;
  onDelete?: (row: T) => void;
  searchable?: boolean;
  searchPlaceholder?: string;
  pageSize?: number;
}

export default function DataTable<T>({ columns, data, keyExtractor, onEdit, onDelete, searchable, searchPlaceholder, pageSize = 10 }: DataTableProps<T>) {
  const [search, setSearch] = useState('');
  const [sortKey, setSortKey] = useState('');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');
  const [page, setPage] = useState(0);

  const filtered = useMemo(() => {
    if (!search.trim()) return data;
    const q = search.toLowerCase();
    return data.filter((row) =>
      columns.some((col) => {
        const val = (row as any)[col.key];
        return val != null && String(val).toLowerCase().includes(q);
      })
    );
  }, [data, search, columns]);

  const sorted = useMemo(() => {
    if (!sortKey) return filtered;
    return [...filtered].sort((a, b) => {
      const va = (a as any)[sortKey];
      const vb = (b as any)[sortKey];
      if (va == null) return 1;
      if (vb == null) return -1;
      const cmp = typeof va === 'number' ? va - vb : String(va).localeCompare(String(vb));
      return sortDir === 'asc' ? cmp : -cmp;
    });
  }, [filtered, sortKey, sortDir]);

  const totalPages = Math.ceil(sorted.length / pageSize) || 1;
  const paged = sorted.slice(page * pageSize, (page + 1) * pageSize);

  const handleSort = (key: string) => {
    if (sortKey === key) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDir('asc');
    }
    setPage(0);
  };

  return (
    <div>
      {searchable && (
        <input
          placeholder={searchPlaceholder || 'Search...'}
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(0); }}
          style={{
            width: '100%', padding: '0.5rem 0.75rem', borderRadius: 6, border: '1px solid #d1d5db',
            marginBottom: '0.75rem', fontSize: '0.9rem', boxSizing: 'border-box',
          }}
        />
      )}
      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', background: '#fff', borderRadius: 8, overflow: 'hidden', fontSize: '0.85rem' }}>
          <thead>
            <tr style={{ background: '#f8fafc', borderBottom: '2px solid #e2e8f0' }}>
              {columns.map((col) => (
                <th
                  key={col.key}
                  onClick={() => col.sortable !== false && handleSort(col.key)}
                  style={{
                    textAlign: 'left', padding: '0.6rem 0.75rem', fontWeight: 600, cursor: col.sortable !== false ? 'pointer' : 'default',
                    color: sortKey === col.key ? '#1a1a2e' : '#64748b', width: col.width,
                  }}
                >
                  {col.label}
                  {sortKey === col.key && (sortDir === 'asc' ? ' ▲' : ' ▼')}
                </th>
              ))}
              {(onEdit || onDelete) && <th style={{ textAlign: 'center', padding: '0.6rem 0.75rem', fontWeight: 600, color: '#64748b', width: 100 }}>Actions</th>}
            </tr>
          </thead>
          <tbody>
            {paged.length === 0 && (
              <tr><td colSpan={columns.length + ((onEdit || onDelete) ? 1 : 0)} style={{ padding: '2rem', textAlign: 'center', color: '#94a3b8' }}>No data</td></tr>
            )}
            {paged.map((row) => (
              <tr key={keyExtractor(row)} style={{ borderBottom: '1px solid #f1f5f9', transition: 'background 0.15s' }}
                onMouseEnter={(e) => (e.currentTarget.style.background = '#f8fafc')}
                onMouseLeave={(e) => (e.currentTarget.style.background = '')}
              >
                {columns.map((col) => (
                  <td key={col.key} style={{ padding: '0.6rem 0.75rem' }}>
                    {col.render ? col.render(row) : (row as any)[col.key] ?? '-'}
                  </td>
                ))}
                {(onEdit || onDelete) && (
                  <td style={{ padding: '0.6rem 0.75rem', textAlign: 'center' }}>
                    {onEdit && <button onClick={() => onEdit(row)} style={btnS('#38a169')}>Edit</button>}
                    {onDelete && <button onClick={() => onDelete(row)} style={{ ...btnS('#e53e3e'), marginLeft: 4 }}>Del</button>}
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {sorted.length > pageSize && (
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.75rem', fontSize: '0.85rem' }}>
          <span style={{ color: '#64748b' }}>{sorted.length} records</span>
          <div style={{ display: 'flex', gap: 4 }}>
            <button disabled={page === 0} onClick={() => setPage((p) => p - 1)} style={pageBtn(page === 0)}>Prev</button>
            {Array.from({ length: Math.min(totalPages, 7) }, (_, i) => {
              let pageNum: number;
              if (totalPages <= 7) {
                pageNum = i;
              } else if (page < 3) {
                pageNum = i;
              } else if (page > totalPages - 4) {
                pageNum = totalPages - 7 + i;
              } else {
                pageNum = page - 3 + i;
              }
              return (
                <button key={pageNum} onClick={() => setPage(pageNum)}
                  style={{ ...pageBtn(page === pageNum), background: page === pageNum ? '#1a1a2e' : '#fff', color: page === pageNum ? '#fff' : '#333' }}>
                  {pageNum + 1}
                </button>
              );
            })}
            <button disabled={page >= totalPages - 1} onClick={() => setPage((p) => p + 1)} style={pageBtn(page >= totalPages - 1)}>Next</button>
          </div>
        </div>
      )}
    </div>
  );
}

const btnS = (color: string): React.CSSProperties => ({
  padding: '0.25rem 0.6rem', background: color, color: '#fff', border: 'none', borderRadius: 4, cursor: 'pointer', fontSize: '0.8rem',
});

const pageBtn = (disabled: boolean): React.CSSProperties => ({
  padding: '0.3rem 0.65rem', border: '1px solid #d1d5db', borderRadius: 4, cursor: disabled ? 'default' : 'pointer',
  background: '#fff', opacity: disabled ? 0.4 : 1, fontSize: '0.8rem',
});
