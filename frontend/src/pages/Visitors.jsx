import React, { useState, useEffect } from 'react';
import api from '../api';

export default function Visitors({ role }) {
  const [visitors, setVisitors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [newVisitor, setNewVisitor] = useState({ name: '', relation: '', phone_number: '', reason: '', student_id: '' });
  const [students, setStudents] = useState([]);
  const isAdmin = role === 'ADMIN';

  const fetchData = async () => {
    try {
      const [visRes, stuRes] = await Promise.all([
        api.get('visitors/'),
        isAdmin ? api.get('users/') : Promise.resolve({ data: [] })
      ]);
      setVisitors(visRes.data);
      if (isAdmin) setStudents(stuRes.data.filter(u => u.role === 'STUDENT'));
    } catch (err) { console.error(err); } finally { setLoading(false); }
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 30000);
    return () => clearInterval(interval);
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await api.post('visitors/', newVisitor);
      setShowModal(false);
      setNewVisitor({ name: '', relation: '', phone_number: '', reason: '', student_id: '' });
      fetchData();
    } catch (err) { alert("Failed to log visitor"); }
  };

  const markOut = async (id) => {
    try {
      await api.patch(`visitors/${id}/`, { out_time: new Date().toISOString() });
      fetchData();
    } catch (err) { alert("Failed to mark out-time"); }
  };

  if (loading) return <div style={{ padding: 40, textAlign: 'center' }}>Loading...</div>;

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <div>
          <h1 style={{ margin: 0, fontSize: 26, fontWeight: 700 }}>Visitor Log</h1>
          <p style={{ margin: '4px 0 0', color: 'var(--muted)', fontSize: 14 }}>Track guests and family visits</p>
        </div>
        {isAdmin && (
          <button onClick={() => setShowModal(true)} className="btn-primary">+ Log New Visitor</button>
        )}
      </div>

      <div className="card" style={{ padding: 0 }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ textAlign: 'left', borderBottom: '2px solid #f0f0f0' }}>
              <th style={{ padding: 16 }}>Visitor Info</th>
              <th style={{ padding: 16 }}>Relation</th>
              <th style={{ padding: 16 }}>Host Student</th>
              <th style={{ padding: 16 }}>Entry/Exit</th>
              {isAdmin && <th style={{ padding: 16 }}>Action</th>}
            </tr>
          </thead>
          <tbody>
            {visitors.length === 0 ? (
              <tr><td colSpan={5} style={{ padding: 40, textAlign: 'center', color: 'var(--muted)' }}>No visitor records found</td></tr>
            ) : (
              visitors.map(v => (
                <tr key={v.id} style={{ borderBottom: '1px solid #f0f0f0' }}>
                  <td style={{ padding: 16 }}>
                    <div style={{ fontWeight: 600 }}>{v.name}</div>
                    <div style={{ fontSize: 12, color: 'var(--muted)' }}>{v.phone_number}</div>
                  </td>
                  <td style={{ padding: 16 }}>{v.relation}</td>
                  <td style={{ padding: 16 }}>{v.student_name || 'Student'}</td>
                  <td style={{ padding: 16 }}>
                    <div style={{ fontSize: 12 }}><b>IN:</b> {new Date(v.in_time).toLocaleString()}</div>
                    <div style={{ fontSize: 12, color: v.out_time ? 'var(--text)' : 'red' }}>
                      <b>OUT:</b> {v.out_time ? new Date(v.out_time).toLocaleString() : 'Still Inside'}
                    </div>
                  </td>
                  {isAdmin && (
                    <td style={{ padding: 16 }}>
                      {!v.out_time && (
                        <button onClick={() => markOut(v.id)} style={{ fontSize: 11, padding: '4px 8px', background: '#1ebd9c', color: 'white', border: 'none', borderRadius: 4, cursor: 'pointer' }}>Mark Exit</button>
                      )}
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
            <h3 style={{ marginTop: 0 }}>Log New Visitor</h3>
            <form onSubmit={handleCreate} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <input required placeholder="Visitor Name" value={newVisitor.name} onChange={e => setNewVisitor({...newVisitor, name: e.target.value})} />
              <input required placeholder="Relationship (e.g. Mother)" value={newVisitor.relation} onChange={e => setNewVisitor({...newVisitor, relation: e.target.value})} />
              <input required placeholder="Phone Number" value={newVisitor.phone_number} onChange={e => setNewVisitor({...newVisitor, phone_number: e.target.value})} />
              <select required value={newVisitor.student} onChange={e => setNewVisitor({...newVisitor, student: e.target.value, student_id: e.target.value})}>
                <option value="">Select Student Being Visited</option>
                {students.map(s => <option key={s.id} value={s.id}>{s.first_name} {s.last_name} ({s.username})</option>)}
              </select>
              <textarea rows={2} required placeholder="Reason for visit" value={newVisitor.reason} onChange={e => setNewVisitor({...newVisitor, reason: e.target.value})} />
              <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end', marginTop: 8 }}>
                <button type="button" onClick={() => setShowModal(false)} style={{ padding: '10px 20px', borderRadius: 8, border: '1px solid #ddd', background: 'none' }}>Cancel</button>
                <button type="submit" className="btn-primary">Register Entry</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
