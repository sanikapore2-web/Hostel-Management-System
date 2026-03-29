import React from 'react';

const intentClass = {
  Active: 'success',
  Flagged: 'warning',
  Inactive: 'danger',
  Entry: 'success',
  'Late Entry': 'warning',
  Exit: 'info',
  Blocked: 'danger',
  Approved: 'success',
  Pending: 'warning',
  Rejected: 'danger',
  Paid: 'success',
};

export default function Badge({ label }) {
  const intent = intentClass[label] || 'info';
  return <span className={`badge ${intent}`}>{label}</span>;
}
