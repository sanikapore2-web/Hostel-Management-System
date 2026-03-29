import React, { useState, useEffect } from 'react';
import api from '../api';

export default function Attendance({ role }) {
  const [logs, setLogs] = useState([]);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('All Types');
  const [statusFilter, setStatusFilter] = useState('All Status');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLogs = async () => {
      try {
        const res = await api.get('access/logs/');
        const data = Array.isArray(res.data) ? res.data : (res.data.results || []);
        // Map API data to displayable rows
        const mapped = data.map(log => {
          const rows = [];
          if (log.entry_time) {
            rows.push({
              student_name: log.student_name || 'Unknown',
              room: log.room_number || '-',
              type: 'Entry',
              time: log.entry_time,
              status: log.status === 'LATE' ? 'Late' : 'On Time',
            });
          }
          if (log.exit_time) {
            rows.push({
              student_name: log.student_name || 'Unknown',
              room: log.room_number || '-',
              type: 'Exit',
              time: log.exit_time,
              status: 'On Time',
            });
          }
          return rows;
        }).flat();
        // Sort by time descending
        mapped.sort((a, b) => new Date(b.time) - new Date(a.time));
        setLogs(mapped);
      } catch (err) {
        console.error('Failed to fetch access logs', err);
      } finally {
        setLoading(false);
      }
    };
    fetchLogs();
    const interval = setInterval(fetchLogs, 30000);
    return () => clearInterval(interval);
  }, []);

  const filtered = logs.filter(r => {
    if (search && !r.student_name.toLowerCase().includes(search.toLowerCase())) return false;
    if (typeFilter !== 'All Types' && r.type !== typeFilter) return false;
    if (statusFilter !== 'All Status' && r.status !== statusFilter) return false;
    return true;
  });

  const totalEntries = logs.filter(r => r.type === 'Entry').length;
  const totalExits = logs.filter(r => r.type === 'Exit').length;
  const lateEntries = logs.filter(r => r.status === 'Late').length;

  const formatTime = (isoStr) => {
    if (!isoStr) return '-';
    const d = new Date(isoStr);
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const month = months[d.getMonth()];
    const day = d.getDate().toString().padStart(2, '0');
    const year = d.getFullYear();
    const hours = d.getHours().toString().padStart(2, '0');
    const mins = d.getMinutes().toString().padStart(2, '0');
    return `${month} ${day}, ${year} ${hours}:${mins}`;
  };

  const selectStyle = {
    padding: '10px 16px', borderRadius: 10, border: '1px solid #e5e7eb',
    background: '#fff', fontSize: 14, color: 'var(--text)', cursor: 'pointer',
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '300px', color: 'var(--muted)' }}>
        <span className="material-symbols-outlined" style={{ fontSize: 32, marginRight: 12 }}>progress_activity</span>
        Loading attendance records...
      </div>
    );
  }

  const isAdmin = role === 'ADMIN';

  return (
    <div>
      {/* Header with title + actions */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24 }}>
        <div>
          <h1 style={{ margin: 0, fontSize: 28, fontWeight: 700, color: 'var(--text)' }}>
            {isAdmin ? 'Attendance Log' : 'My Attendance'}
          </h1>
          <p style={{ margin: '4px 0 0', fontSize: 14, color: 'var(--muted)' }}>
            {isAdmin ? 'View and manage student records' : 'View your entry and exit history'}
          </p>
        </div>
        {isAdmin && (
          <div style={{ display: 'flex', gap: 12 }}>
            <button style={{
              background: '#fff', border: '1px solid #e5e7eb', borderRadius: 10,
              padding: '10px 18px', fontSize: 14, fontWeight: 500, cursor: 'pointer',
              display: 'flex', alignItems: 'center', gap: 6, color: 'var(--text)',
            }}>
              <span className="material-symbols-outlined" style={{ fontSize: 16 }}>calendar_month</span>
              Select Date
            </button>
            <button style={{
              background: '#fff', border: '1px solid #e5e7eb', borderRadius: 10,
              padding: '10px 18px', fontSize: 14, fontWeight: 500, cursor: 'pointer',
              display: 'flex', alignItems: 'center', gap: 6, color: 'var(--text)',
            }}>
              <span className="material-symbols-outlined" style={{ fontSize: 16 }}>download</span>
              Export
            </button>
          </div>
        )}
      </div>

      {/* 3 Stat Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16, marginBottom: 24 }}>
        <div className="card" style={{ padding: 20 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{ width: 40, height: 40, borderRadius: 10, background: '#e6f5ef', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <span className="material-symbols-outlined" style={{ fontSize: 20, color: '#1ebd9c' }}>login</span>
            </div>
            <div>
              <div style={{ fontSize: 12, color: 'var(--muted)', fontWeight: 500 }}>Total Entries</div>
              <div style={{ fontWeight: 700, fontSize: 28, color: 'var(--text)' }}>{totalEntries}</div>
            </div>
          </div>
        </div>
        <div className="card" style={{ padding: 20 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{ width: 40, height: 40, borderRadius: 10, background: '#e8f4fd', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <span className="material-symbols-outlined" style={{ fontSize: 20, color: '#3b82f6' }}>logout</span>
            </div>
            <div>
              <div style={{ fontSize: 12, color: 'var(--muted)', fontWeight: 500 }}>Total Exits</div>
              <div style={{ fontWeight: 700, fontSize: 28, color: 'var(--text)' }}>{totalExits}</div>
            </div>
          </div>
        </div>
        <div className="card" style={{ padding: 20 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{ width: 40, height: 40, borderRadius: 10, background: '#fce4ec', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <span className="material-symbols-outlined" style={{ fontSize: 20, color: '#f5576c' }}>warning</span>
            </div>
            <div>
              <div style={{ fontSize: 12, color: 'var(--muted)', fontWeight: 500 }}>Late Entries</div>
              <div style={{ fontWeight: 700, fontSize: 28, color: 'var(--text)' }}>{lateEntries}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: 12, alignItems: 'center', marginBottom: 20 }}>
        {isAdmin && (
          <div style={{ flex: 1, position: 'relative' }}>
            <span className="material-symbols-outlined" style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', fontSize: 18, color: 'var(--muted)' }}>search</span>
            <input
              type="text"
              placeholder="Search by student name..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              style={{ ...selectStyle, width: '100%', paddingLeft: 40 }}
            />
          </div>
        )}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginLeft: isAdmin ? 0 : 'auto' }}>
          <span className="material-symbols-outlined" style={{ fontSize: 18, color: 'var(--muted)' }}>filter_alt</span>
          <select value={typeFilter} onChange={e => setTypeFilter(e.target.value)} style={selectStyle}>
            <option>All Types</option>
            <option>Entry</option>
            <option>Exit</option>
          </select>
          <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} style={selectStyle}>
            <option>All Status</option>
            <option>On Time</option>
            <option>Late</option>
          </select>
        </div>
      </div>

      {/* Attendance Table */}
      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ background: '#f9fafb' }}>
              {isAdmin && <th style={{ padding: '14px 20px', textAlign: 'left', fontSize: 13, color: 'var(--muted)', fontWeight: 600 }}>Student</th>}
              <th style={{ padding: '14px 16px', textAlign: 'left', fontSize: 13, color: 'var(--muted)', fontWeight: 600 }}>Type</th>
              <th style={{ padding: '14px 16px', textAlign: 'left', fontSize: 13, color: 'var(--muted)', fontWeight: 600 }}>Time</th>
              <th style={{ padding: '14px 16px', textAlign: 'left', fontSize: 13, color: 'var(--muted)', fontWeight: 600 }}>Status</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={isAdmin ? 4 : 3} style={{ padding: 40, textAlign: 'center', color: 'var(--muted)', fontSize: 14 }}>
                  No attendance records found
                </td>
              </tr>
            ) : (
              filtered.map((r, i) => (
                <tr key={i} style={{ borderBottom: '1px solid #f0f0f0' }}>
                  {isAdmin && <td style={{ padding: '14px 20px', fontSize: 14, fontWeight: 500, color: 'var(--text)' }}>{r.student_name}</td>}
                  <td style={{ padding: '14px 16px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <div style={{
                        width: 24, height: 24, borderRadius: '50%',
                        background: r.type === 'Entry' ? '#e6f5ef' : '#fef1e6',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                      }}>
                        <span className="material-symbols-outlined" style={{
                          fontSize: 14, color: r.type === 'Entry' ? '#1ebd9c' : '#f5a524',
                        }}>
                          {r.type === 'Entry' ? 'login' : 'logout'}
                        </span>
                      </div>
                      <span style={{ fontSize: 14, color: 'var(--text)' }}>{r.type}</span>
                    </div>
                  </td>
                  <td style={{ padding: '14px 16px', fontSize: 14, color: 'var(--muted)' }}>{formatTime(r.time)}</td>
                  <td style={{ padding: '14px 16px' }}>
                    <span style={{
                      fontSize: 12, fontWeight: 600, padding: '4px 12px', borderRadius: 999,
                      background: r.status === 'On Time' ? '#e6f5ef' : '#fce4ec',
                      color: r.status === 'On Time' ? '#1ebd9c' : '#f5576c',
                    }}>
                      {r.status}
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
