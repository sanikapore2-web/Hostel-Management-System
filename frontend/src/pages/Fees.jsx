import React, { useState, useEffect } from 'react';
import api from '../api';

export default function Fees({ role }) {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const isAdmin = role === 'ADMIN';

  useEffect(() => {
    const fetchFees = async () => {
      try {
        const res = await api.get('fees/');
        setRecords(Array.isArray(res.data) ? res.data : (res.data.results || []));
      } catch (err) {
        console.error("Failed to fetch fees", err);
      } finally {
        setLoading(false);
      }
    };
    fetchFees();
    const interval = setInterval(fetchFees, 30000);
    return () => clearInterval(interval);
  }, []);

  const total = records.reduce((acc, r) => acc + parseFloat(r.amount), 0);
  const paid = records.filter(r => r.status === 'PAID').reduce((acc, r) => acc + parseFloat(r.amount), 0);
  const due = total - paid;

  const [showPayModal, setShowPayModal] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState(null);

  const handlePayment = async (status) => {
    try {
      await api.patch(`fees/${selectedRecord.id}/`, { 
        status: 'PAID', 
        payment_mode: 'ONLINE',
        paid_at: new Date().toISOString()
      });
      setShowPayModal(false);
      fetchFees();
      alert("Payment Successful! Record Updated.");
    } catch (err) { alert("Payment Failed"); }
  };

  if (loading) return <div style={{ padding: 40, textAlign: 'center' }}>Loading...</div>;

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <div>
          <h1 style={{ margin: 0, fontSize: 26, fontWeight: 700 }}>Fee & Payments</h1>
          <p style={{ margin: '4px 0 0', color: 'var(--muted)', fontSize: 14 }}>Track payments, dues and fines</p>
        </div>
        {!isAdmin && due > 0 && (
          <div style={{ color: '#ef4444', fontWeight: 600, fontSize: 14 }}>
            Please clear your pending dues of ₹{due.toFixed(2)}
          </div>
        )}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16, marginBottom: 24 }}>
        <div className="card" style={{ padding: 20 }}>
          <div style={{ fontSize: 12, color: 'var(--muted)', fontWeight: 600, textTransform: 'uppercase' }}>Total Fees</div>
          <div style={{ fontSize: 28, fontWeight: 700, color: 'var(--text)' }}>₹{total.toFixed(2)}</div>
        </div>
        <div className="card" style={{ padding: 20 }}>
          <div style={{ fontSize: 12, color: 'var(--muted)', fontWeight: 600, textTransform: 'uppercase' }}>Amount Paid</div>
          <div style={{ fontSize: 28, fontWeight: 700, color: '#10b981' }}>₹{paid.toFixed(2)}</div>
        </div>
        <div className="card" style={{ padding: 20 }}>
          <div style={{ fontSize: 12, color: 'var(--muted)', fontWeight: 600, textTransform: 'uppercase' }}>Pending Dues</div>
          <div style={{ fontSize: 28, fontWeight: 700, color: due > 0 ? '#ef4444' : '#10b981' }}>₹{due.toFixed(2)}</div>
        </div>
      </div>

      <div className="card" style={{ padding: 0 }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ textAlign: 'left', borderBottom: '2px solid #f0f0f0', background: '#f9f9f9' }}>
              <th style={{ padding: 16 }}>Type</th>
              {isAdmin && <th style={{ padding: 16 }}>Student</th>}
              <th style={{ padding: 16 }}>Amount</th>
              <th style={{ padding: 16 }}>Due Date</th>
              <th style={{ padding: 16 }}>Status</th>
              {!isAdmin && <th style={{ padding: 16 }}>Action</th>}
            </tr>
          </thead>
          <tbody>
            {records.length === 0 ? (
              <tr><td colSpan={6} style={{ padding: 40, textAlign: 'center', color: 'var(--muted)' }}>No fee records found</td></tr>
            ) : (
              records.map(r => (
                <tr key={r.id} style={{ borderBottom: '1px solid #f0f0f0' }}>
                  <td style={{ padding: 16 }}>
                    <div style={{ fontWeight: 600 }}>{r.fee_type}</div>
                    <div style={{ fontSize: 12, color: 'var(--muted)' }}>Payment: {r.payment_mode || 'Pending'}</div>
                  </td>
                  {isAdmin && <td style={{ padding: 16 }}>{r.student_username}</td>}
                  <td style={{ padding: 16, fontWeight: 700 }}>₹{r.amount}</td>
                  <td style={{ padding: 16, color: 'var(--muted)' }}>{r.due_date}</td>
                  <td style={{ padding: 16 }}>
                    <span style={{ 
                      padding: '4px 12px', borderRadius: 99, fontSize: 11, fontWeight: 700,
                      backgroundColor: r.status === 'PAID' ? '#e6f5ef' : '#fff0f0',
                      color: r.status === 'PAID' ? '#10b981' : '#ef4444'
                    }}>{r.status}</span>
                  </td>
                  {!isAdmin && (
                    <td style={{ padding: 16 }}>
                      {r.status === 'UNPAID' && (
                        <button 
                          onClick={() => { setSelectedRecord(r); setShowPayModal(true); }}
                          style={{ padding: '6px 12px', background: 'var(--primary)', color: 'white', border: 'none', borderRadius: 6, cursor: 'pointer', fontSize: 12, fontWeight: 600 }}
                        >Pay Now</button>
                      )}
                    </td>
                  )}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {showPayModal && (
        <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div className="card" style={{ width: '100%', maxWidth: 400, padding: 32, textAlign: 'center' }}>
            <div style={{ width: 64, height: 64, background: '#e6f5ef', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
              <span className="material-symbols-outlined" style={{ color: 'var(--primary)', fontSize: 32 }}>account_balance_wallet</span>
            </div>
            <h3 style={{ margin: '0 0 8px' }}>Complete Payment</h3>
            <p style={{ color: 'var(--muted)', fontSize: 14, marginBottom: 24 }}>Paying ₹{selectedRecord.amount} for {selectedRecord.fee_type} fee</p>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 24 }}>
              <button onClick={handlePayment} style={{ width: '100%', padding: 14, border: '1px solid #e2e8f0', borderRadius: 12, background: 'white', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12 }}>
                <span className="material-symbols-outlined">qr_code_2</span>
                <span style={{ fontWeight: 600 }}>Pay via UPI (PhonePe/GPay)</span>
              </button>
              <button onClick={handlePayment} style={{ width: '100%', padding: 14, border: '1px solid #e2e8f0', borderRadius: 12, background: 'white', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12 }}>
                <span className="material-symbols-outlined">credit_card</span>
                <span style={{ fontWeight: 600 }}>Credit / Debit Card</span>
              </button>
            </div>
            
            <button onClick={() => setShowPayModal(false)} style={{ color: 'var(--muted)', background: 'none', border: 'none', cursor: 'pointer', fontSize: 13, fontWeight: 600 }}>Cancel Transaction</button>
          </div>
        </div>
      )}
    </div>
  );
}
