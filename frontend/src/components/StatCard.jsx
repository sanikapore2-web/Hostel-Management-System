import React from 'react';

export default function StatCard({ label, value, trend, direction, icon, color }) {
  // Determine if this is a "highlighted" card (like "Present Today" in the screenshot)
  const isHighlighted = color === 'green';
  
  const cardStyle = {
    background: isHighlighted ? '#e6f5ef' : 'var(--surface)',
    border: isHighlighted ? '1px solid #cce8dd' : 'var(--border)',
    position: 'relative'
  };

  const iconStyle = {
    position: 'absolute',
    top: '20px',
    right: '20px',
    width: '40px',
    height: '40px',
    borderRadius: '8px',
    backgroundColor: color === 'green' ? '#1ebd9c' : color === 'yellow' ? '#f5a524' : color === 'teal' ? '#0d4a77' : '#f4f6f8',
    color: color === 'green' || color === 'yellow' || color === 'teal' ? 'white' : 'var(--muted)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '20px'
  };

  return (
    <div className="card" style={cardStyle}>
      <div className="card-title" style={{ color: isHighlighted ? '#1ebd9c' : 'var(--muted)' }}>{label}</div>
      <div className="stat-value" style={{ color: 'var(--text)', fontSize: '32px' }}>{value}</div>
      {trend && (
          <div className={`trend ${direction}`} style={{ marginTop: '8px', color: isHighlighted ? '#1ebd9c' : direction === 'down' ? 'var(--danger)' : 'var(--muted)' }}>
            <span>{trend}</span>
          </div>
      )}
      {icon && (
          <div style={iconStyle}>
              <span className="material-symbols-outlined" style={{ fontSize: 20 }}>{icon}</span>
          </div>
      )}
    </div>
  );
}
