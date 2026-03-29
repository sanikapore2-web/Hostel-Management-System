import React, { useState, useEffect } from 'react';
import api from '../api';

export default function Leaves({ role }) {
  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [newLeave, setNewLeave] = useState({ start_date: '', end_date: '', reason: '' });
  const isAdmin = role === 'ADMIN';

  const fetchLeaves = async () => {
    try {
      const res = await api.get('leaves/requests/');
      setLeaves(Array.isArray(res.data) ? res.data : (res.data.results || []));
    } catch (err) {
      console.error("Failed to fetch leaves", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeaves();
    const interval = setInterval(fetchLeaves, 30000);
    return () => clearInterval(interval);
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await api.post('leaves/requests/', newLeave);
      setShowModal(false);
      setNewLeave({ start_date: '', end_date: '', reason: '' });
      fetchLeaves();
    } catch (err) { alert("Failed to apply for leave"); }
  };

  const updateStatus = async (id, status) => {
    try {
      await api.patch(`leaves/requests/${id}/`, { status });
      fetchLeaves();
    } catch (err) { alert("Failed to update status"); }
  };

  if (loading) return <div style={{ padding: 40, textAlign: 'center' }}>Loading...</div>;

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <div>
          <h1 style={{ margin: 0, fontSize: 26, fontWeight: 700 }}>Leave Management</h1>
          <p style={{ margin: '4px 0 0', color: 'var(--muted)', fontSize: 14 }}>Apply and track leave requests</p>
        </div>
        {!isAdmin && (
          <button onClick={() => setShowModal(true)} className="btn-primary">+ Apply for Leave</button>
        )}
      </div>

      <div className="card" style={{ padding: 0 }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ textAlign: 'left', borderBottom: '2px solid #f0f0f0' }}>
              <th style={{ padding: 16 }}>Dates</th>
              {isAdmin && <th style={{ padding: 16 }}>Student</th>}
              <th style={{ padding: 16 }}>Reason</th>
              <th style={{ padding: 16 }}>Status</th>
              {isAdmin && <th style={{ padding: 16 }}>Action</th>}
            </tr>
          </thead>
          <tbody>
            {leaves.length === 0 ? (
              <tr><td colSpan={5} style={{ padding: 40, textAlign: 'center', color: 'var(--muted)' }}>No leave records found</td></tr>
            ) : (
              leaves.map(l => (
                <tr key={l.id} style={{ borderBottom: '1px solid #f0f0f0' }}>
                  <td style={{ padding: 16 }}>
                    <div style={{ fontWeight: 600 }}>{l.start_date} to</div>
                    <div style={{ fontSize: 12, color: 'var(--muted)' }}>{l.end_date}</div>
                  </td>
                  {isAdmin && <td style={{ padding: 16 }}>{l.student_username || 'Student'}</td>}
                  <td style={{ padding: 16, fontSize: 13 }}>{l.reason}</td>
                  <td style={{ padding: 16 }}>
                    <span style={{ 
                      padding: '4px 12px', borderRadius: 6, fontSize: 11, fontWeight: 700,
                      backgroundColor: l.status === 'APPROVED' ? '#f6ffed' : l.status === 'REJECTED' ? '#fff1f0' : '#fffbe6',
                      color: l.status === 'APPROVED' ? '#52c41a' : l.status === 'REJECTED' ? '#f5222d' : '#faad14'
                    }}>{l.status}</span>
                  </td>
                  {isAdmin && (
                    <td style={{ padding: 16 }}>
                      <div style={{ display: 'flex', gap: 8 }}>
                        <button onClick={() => updateStatus(l.id, 'APPROVED')} style={{ fontSize: 11, padding: '4px 8px', background: '#52c41a', color: 'white', border: 'none', borderRadius: 4, cursor: 'pointer' }}>Approve</button>
                        <button onClick={() => updateStatus(l.id, 'REJECTED')} style={{ fontSize: 11, padding: '4px 8px', background: '#f5222d', color: 'white', border: 'none', borderRadius: 4, cursor: 'pointer' }}>Reject</button>
                      </div>
                    </td>
                  )}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div className="card" style={{ width: '100%', maxWidth: 450, padding: 24 }}>
            <h3 style={{ marginTop: 0 }}>Apply for Home Leave</h3>
            <form onSubmit={handleCreate} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div style={{ display: 'flex', gap: 12 }}>
                <div style={{ flex: 1 }}>
                  <label style={{ fontSize: 12, fontWeight: 600 }}>Start Date</label>
                  <input type="date" required value={newLeave.start_date} onChange={e => setNewLeave({...newLeave, start_date: e.target.value})} />
                </div>
                <div style={{ flex: 1 }}>
                  <label style={{ fontSize: 12, fontWeight: 600 }}>End Date</label>
                  <input type="date" required value={newLeave.end_date} onChange={e => setNewLeave({...newLeave, end_date: e.target.value})} />
                </div>
              </div>
              <div>
                <label style={{ fontSize: 12, fontWeight: 600 }}>Reason</label>
                <textarea rows={3} required value={newLeave.reason} onChange={e => setNewLeave({...newLeave, reason: e.target.value})} placeholder="Why are you taking leave?" />
              </div>
              <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end', marginTop: 8 }}>
                <button type="button" onClick={() => setShowModal(false)} style={{ padding: '10px 20px', borderRadius: 8, border: '1px solid #ddd', background: 'none' }}>Cancel</button>
                <button type="submit" className="btn-primary">Submit Application</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
