import React, { useState, useEffect } from 'react';
import api from '../api';

export default function Inventory({ role }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [rooms, setRooms] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [newItem, setNewItem] = useState({ name: '', category: 'Furniture', room: '', quantity: 1, status: 'GOOD' });

  const fetchData = async () => {
    try {
      const [invRes, roomRes] = await Promise.all([
        api.get('inventory/'),
        api.get('hostels/rooms/')
      ]);
      setItems(invRes.data);
      setRooms(roomRes.data);
    } catch (err) { console.error(err); } finally { setLoading(false); }
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 30000);
    return () => clearInterval(interval);
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await api.post('inventory/', newItem);
      setShowModal(false);
      setNewItem({ name: '', category: 'Furniture', room: '', quantity: 1, status: 'GOOD' });
      fetchData();
    } catch (err) { alert("Failed to add item"); }
  };

  const updateStatus = async (id, status) => {
    try {
      await api.patch(`inventory/${id}/`, { status });
      fetchData();
    } catch (err) { alert("Failed to update status"); }
  };

  if (loading) return <div style={{ padding: 40, textAlign: 'center' }}>Loading...</div>;

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <div>
          <h1 style={{ margin: 0, fontSize: 26, fontWeight: 700 }}>Inventory & Assets</h1>
          <p style={{ margin: '4px 0 0', color: 'var(--muted)', fontSize: 14 }}>Manage hostel furniture and electronics</p>
        </div>
        <button onClick={() => setShowModal(true)} className="btn-primary">+ Add New Item</button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 16 }}>
        {items.length === 0 ? (
          <div className="card" style={{ gridColumn: '1/-1', textAlign: 'center', padding: 40, color: 'var(--muted)' }}>No items found</div>
        ) : (
          items.map(item => (
            <div key={item.id} className="card" style={{ padding: 20 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
                <div style={{ fontWeight: 800, fontSize: 18 }}>{item.name}</div>
                <div style={{ 
                  fontSize: 10, fontWeight: 700, padding: '4px 10px', borderRadius: 99,
                  background: item.status === 'GOOD' ? '#e6f5ef' : item.status === 'REPAIR' ? '#fffbe6' : '#fff1f0',
                  color: item.status === 'GOOD' ? '#1ebd1c' : item.status === 'REPAIR' ? '#faad14' : '#f5222d'
                }}>{item.status}</div>
              </div>
              <div style={{ fontSize: 12, color: 'var(--muted)', marginBottom: 16 }}>
                Category: <b>{item.category}</b> • Room: <b>{item.room_number || 'Unallocated'}</b>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ fontSize: 14 }}>Quantity: <b>{item.quantity}</b></div>
                <select 
                  value={item.status} 
                  onChange={(e) => updateStatus(item.id, e.target.value)}
                  style={{ width: 'auto', padding: '4px 8px', fontSize: 12 }}
                >
                  <option value="GOOD">Good</option>
                  <option value="REPAIR">Repair</option>
                  <option value="LOST">Lost</option>
                </select>
              </div>
            </div>
          ))
        )}
      </div>

      {showModal && (
        <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div className="card" style={{ width: '100%', maxWidth: 450, padding: 24 }}>
            <h3 style={{ marginTop: 0 }}>Add New Asset</h3>
            <form onSubmit={handleCreate} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <input required placeholder="Item Name (e.g. Mirror)" value={newItem.name} onChange={e => setNewItem({...newItem, name: e.target.value})} />
              <select value={newItem.category} onChange={e => setNewItem({...newItem, category: e.target.value})}>
                <option value="Furniture">Furniture</option>
                <option value="Electronics">Electronics</option>
                <option value="Cleaning">Cleaning Supplies</option>
                <option value="Misc">Miscellaneous</option>
              </select>
              <select required value={newItem.room} onChange={e => setNewItem({...newItem, room: e.target.value})}>
                <option value="">Select Room Allocation</option>
                {rooms.map(r => <option key={r.id} value={r.id}>Room {r.room_number}</option>)}
              </select>
              <input type="number" required placeholder="Quantity" value={newItem.quantity} onChange={e => setNewItem({...newItem, quantity: e.target.value})} />
              <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end', marginTop: 8 }}>
                <button type="button" onClick={() => setShowModal(false)} className="btn-secondary" style={{ padding: '10px 20px', borderRadius: 8, border: '1px solid #ddd', background: 'none' }}>Cancel</button>
                <button type="submit" className="btn-primary">Add to Inventory</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
