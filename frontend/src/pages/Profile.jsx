import React, { useState, useEffect } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import api from '../api';

export default function Profile() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const res = await api.get('users/');
        // The API filters to only current user for students
        setUser(res.data[0]);
      } catch (err) {
        console.error("Failed to fetch profile", err);
      } finally {
        setLoading(false);
      }
    };
    fetchUser();
  }, []);

  if (loading) return <div style={{ padding: 40, textAlign: 'center' }}>Loading...</div>;
  if (!user) return <div style={{ padding: 40, textAlign: 'center' }}>User not found.</div>;

  return (
    <div style={{ maxWidth: 900, margin: '0 auto' }}>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ margin: 0, fontSize: 28, fontWeight: 700 }}>My Student Profile</h1>
        <p style={{ margin: '4px 0 0', color: 'var(--muted)', fontSize: 14 }}>Your digital identity and hostel details</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: 24 }}>
        {/* Left: Info Card */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          <div className="card" style={{ padding: 32 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 24, marginBottom: 32 }}>
              <div style={{ 
                width: 80, height: 80, borderRadius: 24, background: 'var(--primary)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 32, fontWeight: 800, color: 'white',
                boxShadow: '0 8px 16px rgba(30, 189, 156, 0.3)'
              }}>
                {user.first_name ? user.first_name[0] : user.username[0].toUpperCase()}
              </div>
              <div>
                <h2 style={{ margin: 0, fontSize: 24, fontWeight: 800 }}>{user.first_name} {user.last_name}</h2>
                <div style={{ display: 'flex', gap: 12, marginTop: 4 }}>
                  <span style={{ fontSize: 13, color: 'var(--muted)', fontWeight: 600 }}>@{user.username}</span>
                  <span style={{ fontSize: 13, color: 'var(--primary)', fontWeight: 700 }}>STUDENT ID: {user.id}</span>
                </div>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
              <div>
                <label style={{ fontSize: 12, fontWeight: 700, color: 'var(--muted)', textTransform: 'uppercase', display: 'block', marginBottom: 6 }}>Email</label>
                <div style={{ fontWeight: 600 }}>{user.email || 'Not Provided'}</div>
              </div>
              <div>
                <label style={{ fontSize: 12, fontWeight: 700, color: 'var(--muted)', textTransform: 'uppercase', display: 'block', marginBottom: 6 }}>Course</label>
                <div style={{ fontWeight: 600 }}>{user.student_profile?.course || 'Not Assigned'}</div>
              </div>
              <div>
                <label style={{ fontSize: 12, fontWeight: 700, color: 'var(--muted)', textTransform: 'uppercase', display: 'block', marginBottom: 6 }}>Batch</label>
                <div style={{ fontWeight: 600 }}>{user.student_profile?.batch || '2024-2025'}</div>
              </div>
              <div>
                <label style={{ fontSize: 12, fontWeight: 700, color: 'var(--muted)', textTransform: 'uppercase', display: 'block', marginBottom: 6 }}>Room & Bed</label>
                <div style={{ fontWeight: 600, color: 'var(--primary)' }}>
                  {user.room_number ? `${user.room_number} (${user.hostel_name})` : 'TBD'}
                  {user.bed_number && ` • Bed: ${user.bed_number}`}
                </div>
              </div>
            </div>
          </div>

          <div className="card" style={{ padding: 24, background: '#f8fafc', border: '1px dashed #cbd5e1' }}>
            <h3 style={{ margin: '0 0 12px', fontSize: 16 }}>Security Information</h3>
            <p style={{ margin: 0, fontSize: 14, color: 'var(--muted)', lineHeight: 1.5 }}>
              Your account is secured with JWT authentication. To update your password or parents' contact details, please contact the hostel administrator.
            </p>
          </div>
        </div>

        {/* Right: QR Identity Card */}
        <div className="card" style={{ padding: 32, textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
          <h3 style={{ margin: '0 0 8px', fontSize: 18, fontWeight: 800 }}>Digital Student ID</h3>
          <p style={{ margin: '0 0 32px', fontSize: 13, color: 'var(--muted)', maxWidth: 200 }}>Scan this at the hostel gate for entry and exit logs.</p>
          
          <div style={{ 
            padding: 24, background: 'white', borderRadius: 24, border: '1px solid #e2e8f0',
            boxShadow: '0 10px 30px rgba(0,0,0,0.05)', marginBottom: 24
          }}>
            <QRCodeSVG
              value={`HOSTEL|${user.username}|${user.id}`}
              size={180}
              level="H"
              includeMargin={true}
            />
          </div>
          
          <div style={{ fontWeight: 700, fontSize: 16 }}>{user.username}</div>
          <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 4 }}>Smart Hostel Identity System</div>
          
          <button 
            onClick={() => window.print()}
            style={{ 
              marginTop: 32, width: '100%', padding: '12px', borderRadius: 12, 
              background: '#071e3d', color: 'white', border: 'none', fontWeight: 600,
              cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8
            }}>
            <span className="material-symbols-outlined" style={{ fontSize: 20 }}>print</span>
            Download Virtual ID
          </button>
        </div>
      </div>
    </div>
  );
}
