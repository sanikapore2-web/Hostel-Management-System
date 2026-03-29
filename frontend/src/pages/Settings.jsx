import React, { useState } from 'react';

function Toggle({ label, description, checked, onChange }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px 0', borderBottom: '1px solid #f0f0f0' }}>
      <div>
        <div style={{ fontWeight: 600, fontSize: 15, color: 'var(--text)' }}>{label}</div>
        {description && <div style={{ fontSize: 13, color: 'var(--muted)', marginTop: 2 }}>{description}</div>}
      </div>
      <div
        onClick={onChange}
        style={{
          width: 48, height: 26, borderRadius: 999, cursor: 'pointer',
          background: checked ? '#071e3d' : '#d1d5db', position: 'relative',
          transition: 'background 0.2s ease', flexShrink: 0,
        }}
      >
        <div style={{
          width: 20, height: 20, borderRadius: '50%', background: '#fff',
          position: 'absolute', top: 3,
          left: checked ? 25 : 3, transition: 'left 0.2s ease',
          boxShadow: '0 1px 3px rgba(0,0,0,0.2)',
        }} />
      </div>
    </div>
  );
}

export default function Settings() {
  const [settings, setSettings] = useState({
    curfewStart: '10:00 PM',
    curfewEnd: '06:00 AM',
    gracePeriod: 15,
    autoFlagLate: true,
    lateEntryAlerts: true,
    leaveNotifications: true,
    complaintAlerts: false,
    hostelName: 'Smart Hostel Campus',
    adminEmail: 'admin@smarthostel.edu',
    address: '123 University Road, Tech City',
    twoFactorAuth: false,
    sessionTimeout: true,
  });

  const update = (key) => setSettings(prev => ({ ...prev, [key]: !prev[key] }));
  const updateField = (key, val) => setSettings(prev => ({ ...prev, [key]: val }));

  const sectionStyle = {
    background: 'var(--surface)', borderRadius: 16, border: '1px solid #e5e7eb',
    padding: '28px 28px 12px', marginBottom: 24,
    boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)',
  };

  const sectionTitleStyle = {
    display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4,
    fontSize: 20, fontWeight: 700, color: '#071e3d',
  };

  const sectionDescStyle = {
    fontSize: 13, color: 'var(--muted)', marginBottom: 16,
  };

  const inputStyle = {
    padding: '10px 14px', borderRadius: 10, border: '1px solid #e5e7eb',
    background: '#f9fafb', fontSize: 14, color: 'var(--text)', width: '100%',
  };

  const labelStyle = {
    fontSize: 13, color: 'var(--muted)', marginBottom: 6, display: 'block', fontWeight: 500,
  };

  return (
    <div style={{ maxWidth: 700 }}>
      {/* Curfew & Timing Rules */}
      <div style={sectionStyle}>
        <div style={sectionTitleStyle}>
          <span className="material-symbols-outlined" style={{ fontSize: 22, color: '#071e3d' }}>schedule</span>
          Curfew & Timing Rules
        </div>
        <div style={sectionDescStyle}>Set entry/exit time limits and late entry thresholds</div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
          <div>
            <label style={labelStyle}>Curfew Start Time</label>
            <input type="text" value={settings.curfewStart} onChange={e => updateField('curfewStart', e.target.value)} style={inputStyle} />
          </div>
          <div>
            <label style={labelStyle}>Curfew End Time</label>
            <input type="text" value={settings.curfewEnd} onChange={e => updateField('curfewEnd', e.target.value)} style={inputStyle} />
          </div>
        </div>

        <div style={{ marginBottom: 8 }}>
          <label style={labelStyle}>Late Entry Grace Period (minutes)</label>
          <input type="number" value={settings.gracePeriod} onChange={e => updateField('gracePeriod', e.target.value)} style={{ ...inputStyle, maxWidth: 200 }} />
        </div>

        <Toggle
          label="Auto-flag Repeated Late Entries"
          description="Automatically notify when a student has 3+ late entries"
          checked={settings.autoFlagLate}
          onChange={() => update('autoFlagLate')}
        />
      </div>

      {/* Notifications */}
      <div style={sectionStyle}>
        <div style={sectionTitleStyle}>
          <span className="material-symbols-outlined" style={{ fontSize: 22, color: '#071e3d' }}>notifications</span>
          Notifications
        </div>
        <div style={sectionDescStyle}>Configure alert preferences for administrators</div>

        <Toggle
          label="Late Entry Alerts"
          description="Get notified when students enter after curfew"
          checked={settings.lateEntryAlerts}
          onChange={() => update('lateEntryAlerts')}
        />
        <Toggle
          label="Leave Request Notifications"
          description="Get notified when new leave requests are submitted"
          checked={settings.leaveNotifications}
          onChange={() => update('leaveNotifications')}
        />
        <Toggle
          label="Complaint Alerts"
          description="Get notified when new complaints are filed"
          checked={settings.complaintAlerts}
          onChange={() => update('complaintAlerts')}
        />
      </div>

      {/* Hostel Information */}
      <div style={sectionStyle}>
        <div style={sectionTitleStyle}>
          <span className="material-symbols-outlined" style={{ fontSize: 22, color: '#071e3d' }}>apartment</span>
          Hostel Information
        </div>
        <div style={sectionDescStyle}>Basic information about your hostel</div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
          <div>
            <label style={labelStyle}>Hostel Name</label>
            <input type="text" value={settings.hostelName} onChange={e => updateField('hostelName', e.target.value)} style={inputStyle} />
          </div>
          <div>
            <label style={labelStyle}>Administrator Email</label>
            <input type="email" value={settings.adminEmail} onChange={e => updateField('adminEmail', e.target.value)} style={inputStyle} />
          </div>
        </div>

        <div style={{ marginBottom: 16 }}>
          <label style={labelStyle}>Address</label>
          <input type="text" value={settings.address} onChange={e => updateField('address', e.target.value)} style={inputStyle} />
        </div>
      </div>

      {/* Security */}
      <div style={sectionStyle}>
        <div style={sectionTitleStyle}>
          <span className="material-symbols-outlined" style={{ fontSize: 22, color: '#071e3d' }}>shield</span>
          Security
        </div>
        <div style={sectionDescStyle}>Security and access control settings</div>

        <Toggle
          label="Two-Factor Authentication"
          description="Require 2FA for admin login"
          checked={settings.twoFactorAuth}
          onChange={() => update('twoFactorAuth')}
        />
        <Toggle
          label="Session Timeout"
          description="Automatically log out after inactivity"
          checked={settings.sessionTimeout}
          onChange={() => update('sessionTimeout')}
        />
      </div>

      {/* Save Button */}
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 32 }}>
        <button
          onClick={() => alert('Settings saved successfully!')}
          style={{
            background: '#071e3d', color: '#fff', border: 'none', borderRadius: 10,
            padding: '12px 32px', fontSize: 15, fontWeight: 600, cursor: 'pointer',
            transition: 'opacity 0.2s ease',
          }}
          onMouseEnter={e => e.target.style.opacity = 0.9}
          onMouseLeave={e => e.target.style.opacity = 1}
        >
          Save Changes
        </button>
      </div>
    </div>
  );
}
