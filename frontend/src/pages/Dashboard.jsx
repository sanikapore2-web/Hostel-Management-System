import React, { useState, useEffect } from 'react';
import api from '../api';
import StatCard from '../components/StatCard.jsx';
import SectionHeader from '../components/SectionHeader.jsx';

export default function Dashboard({ role }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const [notices, setNotices] = useState([]);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const [dashRes, noticeRes] = await Promise.all([
          api.get('dashboard/'),
          api.get('notices/')
        ]);
        setData(dashRes.data);
        setNotices(noticeRes.data);
      } catch (err) {
        console.error("Failed to fetch dashboard or notices", err);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
    // Auto-refresh every 30 seconds
    const interval = setInterval(fetchDashboard, 30000);
    return () => clearInterval(interval);
  }, []);

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '300px', color: 'var(--muted)' }}>
        <span className="material-symbols-outlined" style={{ fontSize: 32, marginRight: 12 }}>progress_activity</span>
        Loading dashboard data...
      </div>
    );
  }

  if (!data) return null;

  // --- STUDENT DASHBOARD VIEW ---
  if (data.role === 'STUDENT') {
    const fee = data.feeStatus || { total: 0, paid: 0, due: 0 };
    const stats = [
      { label: 'My Room', value: data.hostelName !== '-' ? `${data.roomNumber} (${data.bedNumber})` : 'Not Allocated', icon: 'apartment', color: 'teal' },
      { label: 'Attendance Today', value: data.isPresentToday ? 'Checked In' : 'Not Scanned', icon: 'person_check', color: data.isPresentToday ? 'green' : 'gray' },
      { label: 'Fees Due', value: `₹${fee.due}`, icon: 'payments', color: fee.due > 0 ? 'yellow' : 'green' },
      { label: 'My Complaints', value: data.pendingComplaints, icon: 'report_problem', color: 'teal' },
    ];

    return (
      <div className="grid" style={{ gap: 24 }}>
        <div className="card" style={{ background: 'linear-gradient(135deg, #071e3d 0%, #1ebd9c 100%)', color: 'white' }}>
          <h1 style={{ margin: 0, fontSize: 28, fontWeight: 700 }}>Welcome Back, {data.fullName}!</h1>
          <p style={{ margin: '8px 0 0', opacity: 0.9 }}>Stay updated with your hostel information and status.</p>
        </div>

        <div className="grid cols-4" style={{ gap: 20 }}>
          {stats.map((item) => (
            <StatCard key={item.label} {...item} />
          ))}
        </div>

        <div className="grid cols-2" style={{ gap: 24 }}>
          {/* Fee Breakdown */}
          <div className="card">
            <SectionHeader title="Fee Summary" />
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16, marginTop: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--muted)' }}>Total Payable</span>
                <span style={{ fontWeight: 600 }}>₹{fee.total}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--muted)' }}>Paid Amount</span>
                <span style={{ fontWeight: 600, color: '#1ebd9c' }}>₹{fee.paid}</span>
              </div>
              <div style={{ padding: '12px 0', borderTop: '1px solid #eee', display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ fontWeight: 700 }}>Due Balance</span>
                <span style={{ fontWeight: 700, color: '#f5a524' }}>₹{fee.due}</span>
              </div>
            </div>
          </div>

          {/* My Recent Activity */}
          <div className="card">
            <SectionHeader title="My Recent Activity" />
            {data.recentActivity.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '32px 0', color: 'var(--muted)', fontSize: 13 }}>No recent scans found</div>
            ) : (
              <div className="grid">
                {data.recentActivity.map((log, i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 0', borderBottom: i < data.recentActivity.length - 1 ? '1px solid #f0f0f0' : 'none' }}>
                    <div style={{ padding: 6, borderRadius: 6, background: log.status === 'LATE' ? '#fef1e6' : '#e6f5ef', color: log.status === 'LATE' ? '#f5a524' : '#1ebd9c' }}>
                      <span className="material-symbols-outlined" style={{ fontSize: 18 }}>history</span>
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 14, fontWeight: 600 }}>{log.status === 'ON_TIME' ? 'Checked In (On Time)' : log.status === 'LATE' ? 'Late Check-in' : 'Checked Out'}</div>
                      <div style={{ fontSize: 12, color: 'var(--muted)' }}>{log.date}</div>
                    </div>
                    <div style={{ fontSize: 13, color: 'var(--muted)' }}>{log.timestamp}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // --- ADMIN DASHBOARD VIEW ---
  const occupancy = data.hostel_occupancy_percentage || 0;
  const adminStats = [
    { label: 'Total Students', value: data.total_students, icon: 'group', color: '#1ebd9c', bg: 'rgba(30, 189, 156, 0.1)' },
    { label: 'Present Today', value: data.present_today, icon: 'person_check', color: '#10b981', bg: 'rgba(16, 185, 129, 0.1)' },
    { label: 'Late Entries', value: data.late_entries_today, icon: 'schedule', color: '#f5a524', bg: 'rgba(245, 165, 36, 0.1)' },
    { label: 'Hostel Occupancy', value: `${occupancy}%`, icon: 'apartment', color: '#3b82f6', bg: 'rgba(59, 130, 246, 0.1)' },
    { label: 'Fees Collected', value: `₹${data.fees_collected}`, icon: 'payments', color: '#10b981', bg: 'rgba(16, 185, 129, 0.1)' },
    { label: 'Pending Dues', value: `₹${data.fees_pending}`, icon: 'account_balance_wallet', color: '#ef4444', bg: 'rgba(239, 68, 68, 0.1)' },
    { label: 'Pending Complaints', value: data.pending_complaints, icon: 'report_problem', color: '#ef4444', bg: 'rgba(239, 68, 68, 0.1)' },
    { label: 'Pending Leaves', value: data.pending_leaves, icon: 'event_note', color: '#6366f1', bg: 'rgba(99, 102, 241, 0.1)' },
  ];

  return (
    <div className="grid" style={{ gap: 24 }}>
      {/* Top Welcome Section */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 style={{ margin: 0, fontSize: 26, fontWeight: 800, letterSpacing: '-0.5px' }}>Admin Overview</h1>
          <p style={{ margin: '4px 0 0', color: 'var(--muted)', fontSize: 14 }}>Real-time hostel operations and analytics</p>
        </div>
        <button className="btn-primary" style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '8px 16px', fontSize: 13 }}>
          <span className="material-symbols-outlined" style={{ fontSize: 18 }}>download</span>
          Export
        </button>
      </div>

      {/* Modern Stat Cards - COMPACT */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16 }}>
        {adminStats.map((item) => (
          <div key={item.label} className="card" style={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: 14, padding: 16 }}>
            <div style={{ 
              width: 44, height: 44, borderRadius: 12, backgroundColor: item.bg, 
              display: 'flex', alignItems: 'center', justifyContent: 'center' 
            }}>
              <span className="material-symbols-outlined" style={{ fontSize: 22, color: item.color }}>{item.icon}</span>
            </div>
            <div>
              <div style={{ fontSize: 12, color: 'var(--muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.4px' }}>{item.label}</div>
              <div style={{ fontSize: 24, fontWeight: 800 }}>{item.value}</div>
            </div>
          </div>
        ))}
      </div>

      <div style={{ padding: '0 0 20px 0' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <h2 style={{ margin: 0, fontSize: 18, fontWeight: 700 }}>Digital Notice Board</h2>
          <span className="material-symbols-outlined" style={{ color: 'var(--primary)', animation: 'pulse 2s infinite' }}>campaign</span>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 16 }}>
          {notices.length === 0 ? (
            <div className="card" style={{ padding: 24, textAlign: 'center', color: 'var(--muted)', background: 'rgba(255,255,255,0.5)' }}>
              No active notices at the moment
            </div>
          ) : (
            notices.slice(0, 3).map(notice => {
              const colors = {
                HIGH: { bg: '#fff0f0', border: '#ffccc7', text: '#cf1322' },
                MEDIUM: { bg: '#fff7e6', border: '#ffe58f', text: '#d46b08' },
                LOW: { bg: '#f6ffed', border: '#b7eb8f', text: '#389e0d' }
              };
              const theme = colors[notice.priority] || colors.MEDIUM;
              return (
                <div key={notice.id} className="card" style={{ 
                  padding: 16, borderLeft: `5px solid ${theme.text}`, background: theme.bg 
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                    <div style={{ fontWeight: 800, color: theme.text, fontSize: 13 }}>{notice.priority} PRIORITY</div>
                    <div style={{ fontSize: 11, color: 'var(--muted)' }}>{new Date(notice.created_at).toLocaleDateString()}</div>
                  </div>
                  <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 4 }}>{notice.title}</div>
                  <div style={{ fontSize: 13, color: 'var(--text)', opacity: 0.8, lineHeight: 1.4 }}>{notice.content}</div>
                </div>
              );
            })
          )}
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: 24 }}>
        {/* Recent Activity Card */}
        <div className="card" style={{ padding: 20 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
            <h2 style={{ margin: 0, fontSize: 18, fontWeight: 700 }}>Recent Access Logs</h2>
            <span style={{ fontSize: 12, color: 'var(--primary)', fontWeight: 600, cursor: 'pointer' }}>View All</span>
          </div>
          
          {data.recent_activity.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '32px 0', color: 'var(--muted)' }}>
              <span className="material-symbols-outlined" style={{ fontSize: 32, opacity: 0.2 }}>inbox</span>
              <p style={{ fontSize: 13 }}>No recent activity logs</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              {data.recent_activity.map((log, i) => (
                <div key={i} style={{ 
                  display: 'flex', alignItems: 'center', gap: 14, padding: '10px 12px', 
                  borderRadius: 12, background: i % 2 === 0 ? '#f8fafc' : 'transparent' 
                }}>
                  <div style={{ 
                    width: 32, height: 32, borderRadius: '50%', background: '#fff', 
                    border: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', 
                    justifySelf: 'center', justifyContent: 'center', fontWeight: 700, color: 'var(--primary)',
                    fontSize: 12
                  }}>
                    {log.student_name[0]}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 700, fontSize: 14 }}>{log.student_name}</div>
                    <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 1 }}>
                      {log.status === 'LATE' ? 'Late Entry' : 'Manual Scan'}
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: 13, fontWeight: 600 }}>{log.timestamp}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Occupancy Chart Card */}
        <div className="card" style={{ padding: 20, textAlign: 'center' }}>
          <h2 style={{ margin: '0 0 20px', fontSize: 18, fontWeight: 700, textAlign: 'left' }}>Capacity</h2>
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', position: 'relative' }}>
            <div style={{ 
              width: 140, height: 140, borderRadius: '50%', 
              background: `conic-gradient(var(--primary) 0% ${occupancy}%, #f1f5f9 ${occupancy}% 100%)`,
              display: 'flex', alignItems: 'center', justifyContent: 'center'
            }}>
              <div style={{ 
                width: 110, height: 110, borderRadius: '50%', background: '#fff', 
                display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center'
              }}>
                <span style={{ fontSize: 24, fontWeight: 800, color: 'var(--text)' }}>{occupancy}%</span>
                <span style={{ fontSize: 11, color: 'var(--muted)', fontWeight: 600 }}>Capacity</span>
              </div>
            </div>
          </div>
          <div style={{ marginTop: 20, display: 'flex', justifyContent: 'center', gap: 16 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <div style={{ width: 8, height: 8, borderRadius: 2, background: 'var(--primary)' }}></div>
              <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--muted)' }}>Full</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
