import React from 'react';
import SectionHeader from '../components/SectionHeader.jsx';
import { alerts } from '../data/mockData.js';

export default function Alerts() {
  return (
    <div className="card">
      <SectionHeader title="Rule-Based Alerts" action="Automation" />
      <div className="grid">
        {alerts.map((alert) => (
          <div
            key={alert.label}
            className="card"
            style={{ background: 'rgba(255,255,255,0.02)', border: 'var(--border)' }}
          >
            <div className="card-title">{alert.label}</div>
            <div style={{ fontWeight: 600 }}>{alert.detail}</div>
          </div>
        ))}
      </div>
      <div className="pill-ghost" style={{ marginTop: 12 }}>
        Configure thresholds, SMS/Email hooks, and QR disabling without biometrics.
      </div>
    </div>
  );
}
