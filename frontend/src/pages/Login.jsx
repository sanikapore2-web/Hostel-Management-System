import React, { useState } from 'react';
import api from '../api';

export default function Login({ onLoginSuccess, onNavigate }) {
  const [isRegistering, setIsRegistering] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [email, setEmail] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      if (isRegistering) {
        // Register the new user
        await api.post('users/', { 
            username, 
            password, 
            email, 
            first_name: firstName, 
            last_name: lastName,
            role: 'STUDENT'
        });
        // After successful registration, automatically log them in
        const response = await api.post('auth/token/', { username, password });
        localStorage.setItem('access_token', response.data.access);
        localStorage.setItem('refresh_token', response.data.refresh);
        localStorage.setItem('user_role', response.data.role);
        onLoginSuccess();
      } else {
        // Just log in
        const response = await api.post('auth/token/', { username, password });
        sessionStorage.setItem('access_token', response.data.access);
        sessionStorage.setItem('refresh_token', response.data.refresh);
        sessionStorage.setItem('user_role', response.data.role);
        onLoginSuccess();
      }
    } catch (err) {
      console.error(err);
      if (err.response && err.response.data) {
        // If the backend returned a specific error (like "No active account found")
        const data = err.response.data;
        const msg = data.detail || data.message || (isRegistering ? 'Registration failed' : 'Invalid username or password');
        setError(msg);
      } else {
        setError('Network error. Is the backend server running?');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-header">
          <div style={{ 
            width: 64, height: 64, borderRadius: 20, 
            background: 'linear-gradient(135deg, var(--primary), #169e83)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            margin: '0 auto 24px',
            boxShadow: '0 8px 16px rgba(30, 189, 156, 0.3)'
          }}>
            <span className="material-symbols-outlined" style={{ fontSize: 32, color: '#071e3d' }}>
              {isRegistering ? 'person_add' : 'shield_person'}
            </span>
          </div>
          <h2>{isRegistering ? 'Join Smart Hostel' : 'Welcome Back'}</h2>
          <p>{isRegistering ? 'Register your student account to get started' : 'Sign in to access your dashboard'}</p>
        </div>
        
        {error && <div className="error-tag">{error}</div>}
        
        <form onSubmit={handleSubmit} className="auth-form">
          {isRegistering && (
            <>
              <div style={{ display: 'flex', gap: 16 }}>
                <div className="form-group" style={{ flex: 1 }}>
                  <label>First Name</label>
                  <input 
                    type="text" 
                    className="auth-input"
                    value={firstName} 
                    onChange={e => setFirstName(e.target.value)} 
                    placeholder="John"
                    required
                  />
                </div>
                <div className="form-group" style={{ flex: 1 }}>
                  <label>Last Name</label>
                  <input 
                    type="text" 
                    className="auth-input"
                    value={lastName} 
                    onChange={e => setLastName(e.target.value)} 
                    placeholder="Doe"
                    required
                  />
                </div>
              </div>
              
              <div className="form-group">
                <label>Email Address</label>
                <input 
                  type="email" 
                  className="auth-input"
                  value={email} 
                  onChange={e => setEmail(e.target.value)} 
                  placeholder="john.doe@example.com"
                  required
                />
              </div>
            </>
          )}

          <div className="form-group">
            <label>Username</label>
            <input 
              type="text" 
              className="auth-input"
              value={username} 
              onChange={e => setUsername(e.target.value)} 
              placeholder="johndoe123"
              required
            />
          </div>
          
          <div className="form-group">
            <label>Password</label>
            <input 
              type="password" 
              className="auth-input"
              value={password} 
              onChange={e => setPassword(e.target.value)} 
              placeholder="••••••••"
              required
            />
          </div>
          
          <button type="submit" className="auth-button" disabled={loading}>
            {loading ? 'Processing...' : (isRegistering ? 'Create Student Account' : 'Sign In')}
          </button>
        </form>

        <div className="auth-footer" style={{ borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: 24 }}>
          <p style={{ margin: 0 }}>New to the hostel?</p>
          <div 
            className="auth-link"
            style={{ fontSize: 16, marginTop: 8, display: 'inline-block', color: 'var(--primary)', fontWeight: 700 }}
            onClick={() => onNavigate('Register')} 
          >
            Create New Student Account
          </div>
        </div>
      </div>
    </div>
  );
}
