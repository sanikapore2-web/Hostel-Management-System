import React from 'react';

export default function SectionHeader({ title, action }) {
  return (
    <div className="section-header">
      <h3 className="section-title">{title}</h3>
      {action ? <span className="pill">{action}</span> : null}
    </div>
  );
}
