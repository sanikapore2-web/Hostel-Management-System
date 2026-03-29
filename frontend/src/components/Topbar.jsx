import React from 'react';

export default function Topbar({ title }) {
  const today = new Intl.DateTimeFormat('en-GB', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  }).format(new Date());

  return (
    <div className="topbar" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24, paddingBottom: 16 }}>
      <div>
        <h1 style={{ margin: 0, fontSize: '28px', fontWeight: 700, color: 'var(--text)' }}>{title}</h1>
        {title === 'Dashboard' && <div style={{ color: 'var(--muted)', marginTop: '4px', fontSize: '15px' }}>Welcome back! Here's your hostel overview.</div>}
      </div>
      <div className="pill" style={{ display: 'flex', alignItems: 'center', gap: 8, background: 'transparent', border: '1px solid var(--border)', color: 'var(--panel)', fontWeight: 500 }}>
        <span>📅</span> {today}
      </div>
    </div>
  );
}
