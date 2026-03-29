import React, { useState, useEffect } from 'react';
import api from '../api';

export default function Complaints({ role }) {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [newComplaint, setNewComplaint] = useState({ title: '', description: '' });

  const isAdmin = role === 'ADMIN';

  const fetchComplaints = async () => {
    try {
      const res = await api.get('complaints/');
      setComplaints(res.data);
    } catch (err) {
      console.error("Failed to fetch complaints", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchComplaints();
    const interval = setInterval(fetchComplaints, 30000);
    return () => clearInterval(interval);
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await api.post('complaints/', newComplaint);
      setShowModal(false);
      setNewComplaint({ title: '', description: '' });
      fetchComplaints();
    } catch (err) {
      alert("Failed to create complaint");
    }
  };

  const updateStatus = async (id, status) => {
    try {
      await api.patch(`complaints/${id}/`, { status });
      fetchComplaints();
    } catch (err) {
      alert("Failed to update status");
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'OPEN': return { bg: '#fff0f0', color: '#ff4d4f' };
      case 'IN_PROGRESS': return { bg: '#fffbe6', color: '#faad14' };
      case 'RESOLVED': return { bg: '#f6ffed', color: '#52c41a' };
      default: return { bg: '#f5f5f5', color: '#999' };
    }
  };

  if (loading) return <div style={{ padding: 40, textAlign: 'center' }}>Loading...</div>;

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <div>
          <h1 style={{ margin: 0, fontSize: 26, fontWeight: 700 }}>Complaints & Maintenance</h1>
          <p style={{ margin: '4px 0 0', color: 'var(--muted)', fontSize: 14 }}>Track and manage hostel issues</p>
        </div>
        {!isAdmin && (
          <button 
            onClick={() => setShowModal(true)}
            style={{ padding: '10px 20px', background: '#1ebd9c', color: 'white', border: 'none', borderRadius: 8, fontWeight: 600, cursor: 'pointer' }}
          >
            + File New Complaint
          </button>
        )}
      </div>

      <div className="card" style={{ padding: 0 }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ textAlign: 'left', borderBottom: '2px solid #f0f0f0' }}>
              <th style={{ padding: 16 }}>Title</th>
              {isAdmin && <th style={{ padding: 16 }}>Student</th>}
              <th style={{ padding: 16 }}>Status</th>
              <th style={{ padding: 16 }}>Created</th>
              {isAdmin && <th style={{ padding: 16 }}>Action</th>}
            </tr>
          </thead>
          <tbody>
            {complaints.length === 0 ? (
              <tr><td colSpan={5} style={{ padding: 40, textAlign: 'center', color: 'var(--muted)' }}>No complaints found</td></tr>
            ) : (
              complaints.map(c => (
                <tr key={c.id} style={{ borderBottom: '1px solid #f0f0f0' }}>
                  <td style={{ padding: 16 }}>
                    <div style={{ fontWeight: 600 }}>{c.title}</div>
                    <div style={{ fontSize: 12, color: 'var(--muted)' }}>{c.description}</div>
                  </td>
                  {isAdmin && <td style={{ padding: 16 }}>{c.student_name || 'User'}</td>}
                  <td style={{ padding: 16 }}>
                    <span style={{ 
                      padding: '4px 12px', borderRadius: 6, fontSize: 12, fontWeight: 700,
                      backgroundColor: getStatusColor(c.status).bg, color: getStatusColor(c.status).color
                    }}>{c.status}</span>
                  </td>
                  <td style={{ padding: 16, fontSize: 13, color: 'var(--muted)' }}>
                    {new Date(c.created_at).toLocaleDateString()}
                  </td>
                  {isAdmin && (
                    <td style={{ padding: 16 }}>
                      <select 
                        value={c.status} 
                        onChange={(e) => updateStatus(c.id, e.target.value)}
                        style={{ padding: '6px', borderRadius: 6, border: '1px solid #ddd' }}
                      >
                        <option value="OPEN">Open</option>
                        <option value="IN_PROGRESS">In Progress</option>
                        <option value="RESOLVED">Resolved</option>
                      </select>
                    </td>
                  )}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* New Complaint Modal */}
      {showModal && (
        <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div className="card" style={{ width: '100%', maxWidth: 500, padding: 24 }}>
            <h3>File New Complaint</h3>
            <form onSubmit={handleCreate}>
              <div style={{ marginBottom: 16 }}>
                <label style={{ display: 'block', marginBottom: 8, fontSize: 14 }}>Complaint Title</label>
                <input 
                  required
                  style={{ width: '100%', padding: '10px', borderRadius: 8, border: '1px solid #ddd' }}
                  value={newComplaint.title}
                  onChange={e => setNewComplaint({...newComplaint, title: e.target.value})}
                  placeholder="e.g. WiFi not working"
                />
              </div>
              <div style={{ marginBottom: 20 }}>
                <label style={{ display: 'block', marginBottom: 8, fontSize: 14 }}>Description</label>
                <textarea 
                  required
                  rows={4}
                  style={{ width: '100%', padding: '10px', borderRadius: 8, border: '1px solid #ddd', resize: 'none' }}
                  value={newComplaint.description}
                  onChange={e => setNewComplaint({...newComplaint, description: e.target.value})}
                  placeholder="Describe your issue in detail..."
                />
              </div>
              <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
                <button type="button" onClick={() => setShowModal(false)} style={{ padding: '10px 20px', borderRadius: 8, border: '1px solid #ddd', background: 'none' }}>Cancel</button>
                <button type="submit" style={{ padding: '10px 20px', borderRadius: 8, border: 'none', background: '#1ebd9c', color: 'white', fontWeight: 600 }}>Submit</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
