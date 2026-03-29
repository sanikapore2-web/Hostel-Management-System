import React from 'react';

export default function ProgressBar({ value, color = 'primary' }) {
  const fillStyle =
    color === 'primary'
      ? { background: 'linear-gradient(90deg, var(--primary), #62e4b6)' }
      : { background: 'linear-gradient(90deg, #f5a524, #f5576c)' };

  return (
    <div className="progress">
      <div className="progress-fill" style={{ ...fillStyle, width: `${value}%` }} />
    </div>
  );
}
