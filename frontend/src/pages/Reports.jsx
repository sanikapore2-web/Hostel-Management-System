import React from 'react';
import SectionHeader from '../components/SectionHeader.jsx';
import { reports } from '../data/mockData.js';

export default function Reports() {
  return (
    <div className="card">
      <SectionHeader title="Reports & Analytics" action="Download CSV/PDF" />
      <div className="grid cols-3">
        {reports.map((item) => (
          <div key={item.title} className="card" style={{ background: 'rgba(255,255,255,0.02)' }}>
            <div className="card-title">{item.title}</div>
            <div className="stat-value">{item.value}</div>
            <div style={{ color: 'var(--muted)' }}>{item.meta}</div>
          </div>
        ))}
      </div>
      <div className="pill-ghost" style={{ marginTop: 12 }}>
        Supports late-entry heatmap, occupancy %, complaint SLA, and fee collection exports.
      </div>
    </div>
  );
}
