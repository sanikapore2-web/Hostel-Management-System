import React from 'react';

const allMenu = [
  { name: 'Dashboard', icon: 'grid_view', access: ['ADMIN', 'STUDENT'] },
  { name: 'Profile', icon: 'account_circle', access: ['STUDENT'] },
  { name: 'Students', icon: 'group', access: ['ADMIN'] },
  { name: 'Scan QR', icon: 'qr_code_scanner', access: ['ADMIN'] },
  { name: 'Attendance', icon: 'description', access: ['ADMIN', 'STUDENT'] },
  { name: 'Rooms', icon: 'meeting_room', access: ['ADMIN'] },
  { name: 'Fees', icon: 'payments', access: ['ADMIN', 'STUDENT'] },
  { name: 'Leaves', icon: 'event_note', access: ['ADMIN', 'STUDENT'] },
  { name: 'Visitors', icon: 'person_add', access: ['ADMIN', 'STUDENT'] },
  { name: 'Inventory', icon: 'inventory_2', access: ['ADMIN'] },
  { name: 'Complaints', icon: 'report_problem', access: ['ADMIN', 'STUDENT'] },
  { name: 'Settings', icon: 'settings', access: ['ADMIN'] },
];

export default function Sidebar({ current, onNavigate, role }) {
  const menu = allMenu.filter(item => item.access.includes(role || 'STUDENT'));
  const userRole = role || 'STUDENT';

  return (
    <aside className="sidebar">
      <div className="brand" style={{ marginBottom: 12 }}>
        <div className="brand-badge" style={{ background: '#1ebd9c', borderRadius: 8 }}>
            <span style={{ color: 'white' }}>📋</span>
        </div>
        <div>
          <div style={{ fontWeight: 700, fontSize: '18px' }}>Smart Hostel</div>
          <div style={{ color: 'rgba(255,255,255,0.6)', fontSize: '11px', fontWeight: 500 }}>Management System</div>
        </div>
      </div>

      <div className="nav">
        {menu.map((item) => (
          <button
            key={item.name}
            className={current === item.name ? 'active' : ''}
            onClick={() => onNavigate(item.name)}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <span className="material-symbols-outlined" style={{ fontSize: 22, opacity: current === item.name ? 1 : 0.7, fontWeight: 300 }}>{item.icon}</span>
                <span style={{ fontSize: 16 }}>{item.name}</span>
            </div>
            <span style={{ opacity: current === item.name ? 1 : 0.4, fontSize: 14 }}>{current === item.name ? '' : '›'}</span>
          </button>
        ))}
      </div>

      <div style={{ marginTop: 'auto', display: 'flex', alignItems: 'center', gap: 12, padding: '20px 0', borderTop: '1px solid rgba(255,255,255,0.1)' }}>
        <div style={{ width: 36, height: 36, borderRadius: '50%', background: userRole === 'ADMIN' ? '#ff7b72' : '#1ebd9c', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' }}>
            {userRole[0]}
        </div>
        <div>
            <div style={{ fontSize: 14, fontWeight: 600 }}>{userRole === 'ADMIN' ? 'Admin Portal' : 'Student Portal'}</div>
            <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.6)', textTransform: 'uppercase' }}>{userRole} Account</div>
        </div>
      </div>
    </aside>
  );
}
