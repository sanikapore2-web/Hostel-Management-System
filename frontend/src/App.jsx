import React, { useMemo, useState } from 'react';
import Sidebar from './components/Sidebar.jsx';
import Topbar from './components/Topbar.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Students from './pages/Students.jsx';
import Rooms from './pages/Rooms.jsx';
import Login from './pages/Login.jsx';
import Settings from './pages/Settings.jsx';
import ScanQR from './pages/ScanQR.jsx';
import Attendance from './pages/Attendance.jsx';

import Fees from './pages/Fees.jsx';
import Complaints from './pages/Complaints.jsx';
import Leaves from './pages/Leaves.jsx';
import Visitors from './pages/Visitors.jsx';
import Inventory from './pages/Inventory.jsx';
import Profile from './pages/Profile.jsx';
import Register from './pages/Register.jsx';

const pages = {
  Dashboard,
  Students,
  Rooms,
  'Scan QR': ScanQR,
  Attendance,
  Fees,
  Leaves,
  Visitors,
  Inventory,
  Complaints,
  Profile,
  Register,
  Settings,
};

export default function App() {
  const [current, setCurrent] = useState('Dashboard');
  const [isAuthenticated, setIsAuthenticated] = useState(!!sessionStorage.getItem('access_token'));
  const [userRole, setUserRole] = useState(sessionStorage.getItem('user_role'));

  const Page = useMemo(() => pages[current] ?? Dashboard, [current]);

  const handleLogout = () => {
    sessionStorage.removeItem('access_token');
    sessionStorage.removeItem('refresh_token');
    sessionStorage.removeItem('user_role');
    setIsAuthenticated(false);
    setUserRole(null);
  };

  if (!isAuthenticated) {
    if (current === 'Register') {
      return <Register onNavigate={setCurrent} />;
    }
    return <Login onNavigate={setCurrent} onLoginSuccess={() => {
        setIsAuthenticated(true);
        setUserRole(sessionStorage.getItem('user_role'));
        setCurrent('Dashboard');
    }} />;
  }

  return (
    <div className="app">
      <Sidebar current={current} onNavigate={setCurrent} role={userRole} />
      <main className="content">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Topbar title={current} />
            <button 
                onClick={handleLogout} 
                style={{ height: 36, background: 'transparent', color: 'var(--muted)', border: '1px solid var(--border)', borderRadius: 999, padding: '0 16px', cursor: 'pointer' }}>
                Logout
            </button>
        </div>
        <Page role={userRole} onNavigate={setCurrent} />
      </main>
    </div>
  );
}
