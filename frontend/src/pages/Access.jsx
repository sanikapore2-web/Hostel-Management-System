import React from 'react';
import Table from '../components/Table.jsx';
import Badge from '../components/Badge.jsx';
import SectionHeader from '../components/SectionHeader.jsx';
import { accessLogs } from '../data/mockData.js';

export default function Access() {
  const columns = ['time', 'student', 'status', 'rule'];

  return (
    <div className="card">
      <SectionHeader title="QR Entry & Exit" action="Real-time feed" />
      <Table
        columns={columns}
        rows={accessLogs}
        renderers={{
          status: (value) => <Badge label={value} />,
        }}
      />
      <div className="pill-ghost" style={{ marginTop: 12 }}>
        Late entry detection uses hostel curfew rules; blocked when flagged or fee overdue.
      </div>
    </div>
  );
}
