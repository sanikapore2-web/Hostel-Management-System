import React, { useState, useEffect, useRef } from 'react';
import { Html5QrcodeScanner } from 'html5-qrcode';
import api from '../api';

export default function ScanQR({ role }) {
  const [scanning, setScanning] = useState(false);
  const [scanResult, setScanResult] = useState(null);
  const [error, setError] = useState(null);
  const scannerRef = useRef(null);

  useEffect(() => {
    if (scanning && !scannerRef.current) {
      const scanner = new Html5QrcodeScanner('reader', {
        fps: 10,
        qrbox: { width: 250, height: 250 },
      });

      scanner.render((decodedText) => {
        // We ignore the content of the QR code for now, as the backend uses the logged-in user's session
        handleScanSuccess();
        scanner.clear();
        setScanning(false);
        scannerRef.current = null;
      }, (err) => {
        // Ignored silent errors
      });

      scannerRef.current = scanner;
    }

    return () => {
      if (scannerRef.current) {
        scannerRef.current.clear();
        scannerRef.current = null;
      }
    };
  }, [scanning]);

  const handleScanSuccess = async () => {
    try {
      const response = await api.post('access/self-attendance/');
      setScanResult(response.data);
      setError(null);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to mark attendance');
    }
  };

  const closeModal = () => {
    setScanResult(null);
    setError(null);
  };

  return (
    <div style={{ position: 'relative', minHeight: '400px' }}>
      {/* Page Header */}
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ margin: 0, fontSize: 28, fontWeight: 700, color: 'var(--text)' }}>QR Scanner</h1>
        <p style={{ margin: '4px 0 0', fontSize: 14, color: 'var(--muted)' }}>Scan student QR codes to record entry or exit</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24, alignItems: 'start' }}>
        {/* Left: Scanner Card */}
        <div className="card" style={{ padding: 32, textAlign: 'center', minHeight: '300px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
          {!scanning ? (
            <>
              <div style={{
                width: 80, height: 80, borderRadius: 16, background: '#071e3d',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                margin: '0 auto 20px',
              }}>
                <span className="material-symbols-outlined" style={{ fontSize: 36, color: '#fff' }}>photo_camera</span>
              </div>
              <h2 style={{ margin: '0 0 8px', fontSize: 20, fontWeight: 700, color: 'var(--text)' }}>QR Scanner</h2>
              <p style={{ margin: '0 0 24px', fontSize: 14, color: 'var(--muted)', lineHeight: 1.5, maxWidth: '300px' }}>
                Position the hostel's entry QR code within the camera frame to record attendance
              </p>
              <button
                onClick={() => setScanning(true)}
                style={{
                  background: '#1ebd9c', color: '#fff', border: 'none', borderRadius: 10,
                  padding: '12px 32px', fontSize: 15, fontWeight: 600, cursor: 'pointer',
                  display: 'inline-flex', alignItems: 'center', gap: 8,
                }}
              >
                <span className="material-symbols-outlined" style={{ fontSize: 18 }}>qr_code_scanner</span>
                Open Camera Scanner
              </button>
            </>
          ) : (
            <div id="reader" style={{ width: '100%' }}></div>
          )}
        </div>

        {/* Right: Info Card */}
        <div className="card" style={{ padding: 28, minHeight: '300px', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center' }}>
          <div style={{ textAlign: 'center', color: 'var(--muted)' }}>
            <span className="material-symbols-outlined" style={{ fontSize: 48, marginBottom: 12 }}>info</span>
            <p style={{ margin: 0, fontSize: 14, lineHeight: 1.6 }}>
              Scanning will record your current status.<br />
              Please ensure you are at the hostel gate.
            </p>
          </div>
        </div>
      </div>

      {/* SUCCESS MODAL MOCKING SCREENSHOT */}
      {(scanResult || error) && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)',
          display: 'flex', justifyContent: 'center', alignItems: 'center',
          zIndex: 1000
        }}>
          <div style={{
            width: '90%', maxWidth: '600px', backgroundColor: 'rgba(255,255,255,0.95)',
            borderRadius: '24px', padding: '40px', textAlign: 'center',
            boxShadow: '0 20px 40px rgba(0,0,0,0.2)', position: 'relative'
          }}>
            <button 
              onClick={closeModal}
              style={{
                position: 'absolute', top: '24px', right: '24px',
                backgroundColor: '#ff5c33', color: 'white', border: 'none',
                borderRadius: '8px', padding: '6px 12px', fontSize: '13px',
                fontWeight: 600, cursor: 'pointer'
              }}
            >
              X Close
            </button>

            <h2 style={{ fontSize: '26px', fontWeight: 700, marginBottom: '24px', color: '#333' }}>
              Scan Student QR Code
            </h2>

            {scanResult ? (
              <div style={{ fontSize: '18px', lineHeight: 1.6, color: '#1ebc9c', fontWeight: 500 }}>
                {scanResult.message}
                {scanResult.alert && (
                  <div style={{ color: '#ff5c33', marginTop: '8px', fontWeight: 600 }}>
                    {scanResult.alert}
                  </div>
                )}
              </div>
            ) : (
              <div style={{ fontSize: '18px', lineHeight: 1.6, color: '#ff5c33', fontWeight: 600 }}>
                {error}
              </div>
            )}
            
            <p style={{ marginTop: '24px', color: '#999', fontSize: '14px' }}>
              Waiting for QR Scanner Integration...
            </p>

            <button
               onClick={closeModal}
               style={{
                  marginTop: '24px', backgroundColor: '#eef2f6', color: '#666',
                  border: 'none', borderRadius: '12px', padding: '14px 28px',
                  fontSize: '15px', fontWeight: 600, cursor: 'pointer'
               }}
            >
              Open Gate Scanner
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
