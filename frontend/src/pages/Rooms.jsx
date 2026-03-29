import React, { useState, useEffect } from 'react';
import api from '../api';

export default function Rooms({ role }) {
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [hostelFilter, setHostelFilter] = useState('All Hostels');
  const [statusFilter, setStatusFilter] = useState('All Status');

  useEffect(() => {
    const fetchRooms = async () => {
      try {
        const res = await api.get('hostels/rooms/');
        // backend should return {id, room_number, capacity, current_occupancy, hostel_name, hostel_type}
        setRooms(res.data);
      } catch (err) {
        console.error('Failed to fetch rooms', err);
      } finally {
        setLoading(false);
      }
    };
    fetchRooms();
    const interval = setInterval(fetchRooms, 30000);
    return () => clearInterval(interval);
  }, []);

  const hostels = ['All Hostels', ...new Set(rooms.map(r => r.hostel_name))];
  const statuses = ['All Status', 'Available', 'Full'];

  const filtered = rooms.filter(r => {
    if (hostelFilter !== 'All Hostels' && r.hostel_name !== hostelFilter) return false;
    const isFull = r.current_occupancy >= r.capacity;
    if (statusFilter === 'Available' && isFull) return false;
    if (statusFilter === 'Full' && !isFull) return false;
    return true;
  });

  const totalCapacity = rooms.reduce((sum, r) => sum + (r.capacity || 0), 0);
  const totalOccupied = rooms.reduce((sum, r) => sum + (r.current_occupancy || 0), 0);
  const availableBeds = totalCapacity - totalOccupied;

  const getStatus = (room) => {
    return room.current_occupancy >= room.capacity ? 'Full' : 'Available';
  };

  const statusColor = (status) => {
    if (status === 'Available') return { bg: '#e6f5ef', text: '#1ebd9c' };
    if (status === 'Full') return { bg: '#fef1e6', text: '#f5a524' };
    return { bg: '#f4f6f8', text: '#6b7280' };
  };

  const selectStyle = {
    padding: '10px 16px', borderRadius: 10, border: '1px solid #e5e7eb',
    background: '#fff', fontSize: 13, color: 'var(--text)', cursor: 'pointer',
    minWidth: '160px'
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '300px', color: 'var(--muted)' }}>
        <span className="material-symbols-outlined" style={{ fontSize: 32, marginRight: 12 }}>progress_activity</span>
        Loading room structural data...
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      {/* Summary Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
        <div>
          <h1 style={{ margin: 0, fontSize: 26, fontWeight: 700 }}>Hostel Inventory</h1>
          <p style={{ margin: '4px 0 0', color: 'var(--muted)', fontSize: 14 }}>Real-time bed availability and room occupancy</p>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 150px)', gap: 12 }}>
            <div className="card" style={{ padding: '12px 16px', borderLeft: '4px solid var(--primary)' }}>
                <div style={{ fontSize: 11, color: 'var(--muted)', fontWeight: 700 }}>BOYS HOSTEL</div>
                <div style={{ fontSize: 20, fontWeight: 800 }}>{rooms.filter(r => r.hostel_type === 'BOYS').length} Rooms</div>
            </div>
            <div className="card" style={{ padding: '12px 16px', borderLeft: '4px solid #f5a524' }}>
                <div style={{ fontSize: 11, color: 'var(--muted)', fontWeight: 700 }}>GIRLS HOSTEL</div>
                <div style={{ fontSize: 20, fontWeight: 800 }}>{rooms.filter(r => r.hostel_type === 'GIRLS').length} Rooms</div>
            </div>
            <div className="card" style={{ padding: '12px 16px', borderLeft: '4px solid #1ebd9c' }}>
                <div style={{ fontSize: 11, color: 'var(--muted)', fontWeight: 700 }}>FREE BEDS</div>
                <div style={{ fontSize: 20, fontWeight: 800 }}>{availableBeds}</div>
            </div>
        </div>
      </div>

      {/* Filters Area */}
      <div className="card" style={{ padding: '16px 20px', display: 'flex', gap: 16, alignItems: 'center' }}>
        <span className="material-symbols-outlined" style={{ color: 'var(--muted)' }}>filter_list</span>
        <select value={hostelFilter} onChange={e => setHostelFilter(e.target.value)} style={selectStyle}>
          {hostels.map(h => <option key={h} value={h}>{h}</option>)}
        </select>
        <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} style={selectStyle}>
          {statuses.map(s => <option key={s} value={s}>{s}</option>)}
        </select>
        <div style={{ marginLeft: 'auto', fontSize: 13, color: 'var(--muted)' }}>
            Showing <b>{filtered.length}</b> rooms
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '100px 0', color: 'var(--muted)' }}>
          <span className="material-symbols-outlined" style={{ fontSize: 56, opacity: 0.2 }}>meeting_room</span>
          <p style={{ marginTop: 16, fontSize: 16 }}>No rooms found matching your criteria</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 20 }}>
          {filtered.map(room => {
            const status = getStatus(room);
            const sc = statusColor(status);
            const bedsAvailable = room.capacity - room.current_occupancy;
            const occupancyPct = Math.round((room.current_occupancy / room.capacity) * 100);

            return (
              <div key={room.id} className="card" style={{ padding: 20, position: 'relative', overflow: 'hidden' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
                  <div>
                    <div style={{ fontSize: 12, color: 'var(--muted)', fontWeight: 600, textTransform: 'uppercase' }}>{room.hostel_name}</div>
                    <div style={{ fontWeight: 800, fontSize: 24, margin: '4px 0' }}>Room {room.room_number}</div>
                  </div>
                  <span style={{ fontSize: 11, fontWeight: 700, padding: '4px 12px', borderRadius: 999, background: sc.bg, color: sc.text }}>
                    {status}
                  </span>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 20 }}>
                    <div style={{ background: '#f8fafc', padding: '10px', borderRadius: 12, textAlign: 'center' }}>
                        <div style={{ fontSize: 10, color: '#64748b', fontWeight: 700, marginBottom: 4 }}>CAPACITY</div>
                        <div style={{ fontSize: 18, fontWeight: 800 }}>{room.capacity}</div>
                    </div>
                    <div style={{ background: bedsAvailable > 0 ? '#e6f5ef' : '#f8fafc', padding: '10px', borderRadius: 12, textAlign: 'center' }}>
                        <div style={{ fontSize: 10, color: bedsAvailable > 0 ? '#1ebd9c' : '#64748b', fontWeight: 700, marginBottom: 4 }}>BEDS FREE</div>
                        <div style={{ fontSize: 18, fontWeight: 800, color: bedsAvailable > 0 ? '#1ebd9c' : 'inherit' }}>{bedsAvailable}</div>
                    </div>
                </div>
                
                <div style={{ marginBottom: 6, display: 'flex', justifyContent: 'space-between', fontSize: 12 }}>
                  <span style={{ color: 'var(--muted)' }}>Occupancy Status</span>
                  <span style={{ fontWeight: 700 }}>{room.current_occupancy} students</span>
                </div>
                <div style={{ height: 6, background: '#f1f5f9', borderRadius: 999, overflow: 'hidden' }}>
                  <div style={{ 
                    height: '100%', 
                    width: `${occupancyPct}%`, 
                    background: status === 'Full' ? '#f5a524' : 'var(--primary)',
                    transition: 'width 0.5s ease'
                  }} />
                </div>

                {/* Subtle indicator for hostel type */}
                <div style={{ 
                    position: 'absolute', right: -10, bottom: -10, 
                    fontSize: 48, opacity: 0.03, pointerEvents: 'none' 
                }}>
                    <span className="material-symbols-outlined">{room.hostel_type === 'BOYS' ? 'man' : 'woman'}</span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
