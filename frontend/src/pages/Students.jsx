import React, { useState, useEffect } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import api from '../api';

export default function Students({ role }) {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [qrStudent, setQrStudent] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const fetchStudents = async () => {
      try {
        const res = await api.get('users/');
        const data = Array.isArray(res.data) ? res.data : (res.data.results || []);
        // Only show students
        setStudents(data.filter(u => u.role === 'STUDENT'));
      } catch (err) {
        console.error('Failed to fetch students', err);
      } finally {
        setLoading(false);
      }
    };
    fetchStudents();
    const interval = setInterval(fetchStudents, 30000);
    return () => clearInterval(interval);
  }, []);

  const [showAllocateModal, setShowAllocateModal] = useState(false);
  const [targetStudent, setTargetStudent] = useState(null);
  const [rooms, setRooms] = useState([]);
  const [selectedRoom, setSelectedRoom] = useState('');
  const [bedNumber, setBedNumber] = useState('');
  const [admissionDate, setAdmissionDate] = useState(new Date().toISOString().split('T')[0]);

  const handleAllocate = async (e) => {
    e.preventDefault();
    try {
      await api.post('hostels/allocations/', {
        student: targetStudent.id,
        room: selectedRoom,
        bed_number: bedNumber,
        admission_date: admissionDate
      });
      setShowAllocateModal(false);
      window.location.reload();
    } catch (err) {
      alert("Failed to allocate room. It might be full or student already has a room.");
    }
  };

  const openAllocateModal = async (student) => {
    setTargetStudent(student);
    try {
      const res = await api.get('hostels/rooms/');
      // Filter by gender: student.gender needs to match hostel_type (MALE -> BOYS, FEMALE -> GIRLS)
      const studentGenderType = student.gender === 'MALE' ? 'BOYS' : 'GIRLS';
      setRooms(res.data.filter(r => 
        r.current_occupancy < r.capacity && 
        r.hostel_type === studentGenderType
      ));
      setShowAllocateModal(true);
    } catch (err) {
      alert("Failed to fetch rooms");
    }
  };

  const filtered = students.filter(s => 
    s.username.toLowerCase().includes(searchTerm.toLowerCase()) || 
    (s.first_name + ' ' + s.last_name).toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '300px', color: 'var(--muted)' }}>
        <span className="material-symbols-outlined" style={{ fontSize: 32, marginRight: 12 }}>progress_activity</span>
        Loading students...
      </div>
    );
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <div>
          <h1 style={{ margin: 0, fontSize: 26, fontWeight: 700 }}>Student Directory</h1>
          <p style={{ margin: '4px 0 0', color: 'var(--muted)', fontSize: 14 }}>Manage and allocate students</p>
        </div>
        <div style={{ position: 'relative', width: 260 }}>
          <span className="material-symbols-outlined" style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', fontSize: 18, color: 'var(--muted)' }}>search</span>
          <input 
            type="text" 
            placeholder="Search registered students..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{ 
              width: '100%', padding: '10px 16px 10px 40px', borderRadius: 10, 
              border: '1px solid #e5e7eb', fontSize: 14 
            }}
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '60px 0', color: 'var(--muted)' }}>
          <span className="material-symbols-outlined" style={{ fontSize: 48, opacity: 0.2 }}>group_off</span>
          <p style={{ marginTop: 12 }}>No students found in the database</p>
        </div>
      ) : (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
          gap: 20,
        }}>
          {filtered.map((s) => (
            <div key={s.id} className="card" style={{ padding: 20 }}>
              {/* Header: Avatar + Name + Status */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 16 }}>
                <div style={{
                  width: 44, height: 44, borderRadius: '50%',
                  background: s.gender === 'FEMALE' ? '#ec4899' : '#3b82f6', color: '#fff',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 18, fontWeight: 700, flexShrink: 0,
                }}>
                  {s.first_name ? s.first_name[0] : s.username[0].toUpperCase()}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 700, fontSize: 15, color: 'var(--text)' }}>
                    {s.first_name ? `${s.first_name} ${s.last_name}` : s.username}
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--muted)' }}>@{s.username} • {s.gender}</div>
                </div>
                <span style={{
                  fontSize: 11, fontWeight: 600, padding: '4px 10px', borderRadius: 999,
                  background: '#e6f5ef', color: '#1ebd9c'
                }}>
                  Active
                </span>
              </div>

              {/* Details */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 16 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: s.room_number ? '#1ebd9c' : 'var(--muted)', fontWeight: s.room_number ? 600 : 400 }}>
                  <span className="material-symbols-outlined" style={{ fontSize: 16, color: s.room_number ? '#1ebd9c' : 'var(--primary)' }}>
                    {s.room_number ? 'check_circle' : 'meeting_room'}
                  </span>
                  Room: {s.room_number ? `${s.room_number} (${s.hostel_name})` : 'Not Allocated'}
                  {s.bed_number && ` • Bed: ${s.bed_number}`}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: 'var(--muted)' }}>
                  <span className="material-symbols-outlined" style={{ fontSize: 16, color: 'var(--primary)' }}>school</span>
                  {s.student_profile?.course || 'No Course'} ({s.student_profile?.batch || 'No Batch'})
                </div>
              </div>

              <div style={{ display: 'flex', gap: 12, marginTop: 16, borderTop: '1px solid #f1f5f9', paddingTop: 16 }}>
                <button
                  onClick={() => setQrStudent(s)}
                  style={{ flex: 1, background: 'none', border: 'none', cursor: 'pointer', color: 'var(--primary)', fontWeight: 600, fontSize: 13, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4 }}
                >
                  <span className="material-symbols-outlined" style={{ fontSize: 18 }}>qr_code_2</span>
                  QR Code
                </button>
                {!s.room_number && (
                  <button
                    onClick={() => openAllocateModal(s)}
                    style={{ flex: 1, background: 'none', border: 'none', cursor: 'pointer', color: '#071e3d', fontWeight: 600, fontSize: 13, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4 }}
                  >
                    <span className="material-symbols-outlined" style={{ fontSize: 18 }}>bed</span>
                    Allocate Room
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* QR Code Modal */}
      {qrStudent && (
        <div
          onClick={() => setQrStudent(null)}
          style={{
            position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
            background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(8px)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            zIndex: 1000,
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              background: '#fff', borderRadius: 24, padding: 40,
              width: 360, textAlign: 'center', position: 'relative',
              boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
            }}
          >
            {/* Close button */}
            <button
              onClick={() => setQrStudent(null)}
              style={{
                position: 'absolute', top: 16, right: 16,
                width: 32, height: 32, borderRadius: '50%',
                background: '#f1f5f9', color: '#64748b', border: 'none',
                cursor: 'pointer', fontSize: 16,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}
            >
              ✕
            </button>

            <h3 style={{ margin: '0 0 8px', fontSize: 20, fontWeight: 800, color: 'var(--text)' }}>Student Identity</h3>
            <p style={{ margin: '0 0 32px', fontSize: 14, color: 'var(--muted)' }}>Scan for attendance and identification</p>

            <div style={{
              background: '#fff', padding: 20, borderRadius: 16,
              display: 'inline-block', marginBottom: 24, border: '1px solid #f1f5f9'
            }}>
              <QRCodeSVG
                value={`HOSTEL|${qrStudent.username}|${qrStudent.id}`}
                size={200}
                level="H"
              />
            </div>

            <div>
              <div style={{ fontWeight: 800, fontSize: 18, color: 'var(--text)', marginBottom: 4 }}>
                {qrStudent.first_name ? `${qrStudent.first_name} ${qrStudent.last_name}` : qrStudent.username}
              </div>
              <div style={{ fontSize: 14, color: 'var(--primary)', fontWeight: 600 }}>ID: {qrStudent.id} ({qrStudent.gender})</div>
            </div>
          </div>
        </div>
      )}

      {/* Allocate Room Modal */}
      {showAllocateModal && (
        <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, backdropFilter: 'blur(4px)' }}>
          <div className="card" style={{ width: '100%', maxWidth: 400, padding: 32, borderRadius: 28 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
              <h2 style={{ margin: 0, fontSize: 24, fontWeight: 800 }}>Allocate Room</h2>
              <button onClick={() => setShowAllocateModal(false)} style={{ background: 'none', border: 'none', color: 'var(--muted)', cursor: 'pointer' }}><span className="material-symbols-outlined">close</span></button>
            </div>
            <p style={{ marginBottom: 20, color: 'var(--muted)' }}>Assigning a room to <b>{targetStudent?.first_name} ({targetStudent?.gender})</b></p>
            
            <form onSubmit={handleAllocate} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
              <div>
                <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--muted)', marginBottom: 8, display: 'block' }}>Available {targetStudent?.gender === 'MALE' ? "Boys" : "Girls"} Rooms</label>
                <select required value={selectedRoom} onChange={e => setSelectedRoom(e.target.value)}>
                  <option value="">Choose a room...</option>
                  {rooms.map(r => (
                    <option key={r.id} value={r.id}>{r.hostel_name} - Room {r.room_number} ({r.current_occupancy}/{r.capacity} Occupied)</option>
                  ))}
                </select>
                {rooms.length === 0 && <p style={{ color: '#ef4444', fontSize: 12, marginTop: 8 }}>No available rooms found for this gender.</p>}
              </div>

              <div>
                <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--muted)', marginBottom: 8, display: 'block' }}>Bed Number</label>
                <select 
                  required 
                  value={bedNumber} 
                  onChange={e => setBedNumber(e.target.value)}
                  disabled={!selectedRoom}
                >
                  <option value="">Select a bed...</option>
                  {(() => {
                    const room = rooms.find(r => r.id === parseInt(selectedRoom));
                    if (!room) return null;
                    const possibleBeds = Array.from({ length: room.capacity }, (_, i) => `Bed ${String.fromCharCode(65 + i)}`);
                    return possibleBeds.map(bed => (
                      <option key={bed} value={bed} disabled={room.occupied_beds?.includes(bed)}>
                        {bed} {room.occupied_beds?.includes(bed) ? '(Occupied)' : ''}
                      </option>
                    ));
                  })()}
                </select>
              </div>

              <div>
                <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--muted)', marginBottom: 8, display: 'block' }}>Admission Date</label>
                <input 
                  type="date" 
                  value={admissionDate} 
                  onChange={e => setAdmissionDate(e.target.value)}
                  style={{ width: '100%', padding: '10px 14px', borderRadius: 10, border: '1px solid #e5e7eb' }}
                />
              </div>

              <div style={{ display: 'flex', gap: 12 }}>
                <button type="button" onClick={() => setShowAllocateModal(false)} style={{ flex: 1, padding: '12px', borderRadius: 12, border: '1px solid #e2e8f0', background: 'white', fontWeight: 600, cursor: 'pointer' }}>Cancel</button>
                <button type="submit" className="btn-primary" style={{ flex: 1 }} disabled={rooms.length === 0}>Confirm Allocation</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
