import React, { useState } from 'react';
import api from '../api';

export default function Register({ onNavigate }) {
  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    gender: '',
    email: '',
    mobile: '',
    course: '',
    year: '',
    parent_name: '',
    parent_contact: '',
    username: '',
    password: '',
    confirm_password: ''
  });

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!formData.gender || !formData.course || !formData.year) {
      setError("Please select Gender, Course, and Year.");
      return;
    }

    if (formData.password !== formData.confirm_password) {
      setError("Passwords do not match!");
      return;
    }

    setLoading(true);
    try {
      const payload = {
        username: formData.username,
        password: formData.password,
        email: formData.email,
        first_name: formData.first_name,
        last_name: formData.last_name,
        gender: formData.gender,
        role: 'STUDENT',
        student_profile: {
          parent_contact: formData.parent_contact,
          course: formData.course,
          batch: formData.year
        }
      };
      
      await api.post('users/', payload);
      alert("Registration Successful! Please login.");
      if (onNavigate) onNavigate('Login');
    } catch (err) {
      setError(err.response?.data?.username?.[0] || "Registration failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'radial-gradient(circle at top left, #0f172a, #070b14)',
      padding: '40px 20px',
      color: '#fff',
      fontFamily: "'Outfit', sans-serif"
    }}>
      <div style={{
        width: '100%',
        maxWidth: '800px',
        background: 'rgba(255, 255, 255, 0.03)',
        backdropFilter: 'blur(16px)',
        border: '1px solid rgba(255, 255, 255, 0.1)',
        borderRadius: '32px',
        padding: '48px',
        boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)'
      }}>
        <div style={{ textAlign: 'center', marginBottom: '40px' }}>
          <h1 style={{ fontSize: '36px', fontWeight: '800', margin: '0 0 8px', background: 'linear-gradient(to right, #1ebd9c, #3b82f6)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            Student Registration
          </h1>
          <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '16px' }}>Join the Smart Hostel community today</p>
        </div>

        {error && (
          <div style={{ background: 'rgba(239, 68, 68, 0.1)', color: '#f87171', padding: '12px 16px', borderRadius: '12px', marginBottom: '24px', border: '1px solid rgba(239, 68, 68, 0.2)', fontSize: '14px', textAlign: 'center' }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
          
          {/* Section: Personal & Account */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '24px' }}>
            <div className="form-group">
              <label style={labelStyle}>First Name</label>
              <input required name="first_name" value={formData.first_name} onChange={handleChange} style={inputStyle} placeholder="John" />
            </div>
            <div className="form-group">
              <label style={labelStyle}>Last Name</label>
              <input required name="last_name" value={formData.last_name} onChange={handleChange} style={inputStyle} placeholder="Doe" />
            </div>
            <div className="form-group">
              <label style={labelStyle}>Gender</label>
              <select required name="gender" value={formData.gender} onChange={handleChange} style={selectStyle}>
                <option value="" style={optionStyle}>Select Gender</option>
                <option value="MALE" style={optionStyle}>Male</option>
                <option value="FEMALE" style={optionStyle}>Female</option>
              </select>
            </div>
          </div>

          {/* Section: Contact & Academic */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '24px' }}>
            <div className="form-group">
              <label style={labelStyle}>Email Address</label>
              <input required type="email" name="email" value={formData.email} onChange={handleChange} style={inputStyle} placeholder="john@example.com" />
            </div>
            <div className="form-group">
              <label style={labelStyle}>Mobile Number</label>
              <input required name="mobile" value={formData.mobile} onChange={handleChange} style={inputStyle} placeholder="+91 9876543210" />
            </div>
            <div className="form-group">
              <label style={labelStyle}>Course</label>
              <select required name="course" value={formData.course} onChange={handleChange} style={selectStyle}>
                <option value="" style={optionStyle}>Select Course</option>
                <option value="BCS" style={optionStyle}>BCS</option>
                <option value="BCA" style={optionStyle}>BCA</option>
                <option value="B.Tech" style={optionStyle}>B.Tech</option>
                <option value="BSC" style={optionStyle}>BSC</option>
                <option value="M.Tech" style={optionStyle}>M.Tech</option>
              </select>
            </div>
            <div className="form-group">
              <label style={labelStyle}>Current Year</label>
              <select required name="year" value={formData.year} onChange={handleChange} style={selectStyle}>
                <option value="" style={optionStyle}>Select Year</option>
                <option value="1st Year" style={optionStyle}>1st Year</option>
                <option value="2nd Year" style={optionStyle}>2nd Year</option>
                <option value="3rd Year" style={optionStyle}>3rd Year</option>
                <option value="4th Year" style={optionStyle}>4th Year</option>
              </select>
            </div>
          </div>

          {/* Section: Emergency Contact */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
            <div className="form-group">
              <label style={labelStyle}>Parent/Guardian Name</label>
              <input required name="parent_name" value={formData.parent_name} onChange={handleChange} style={inputStyle} placeholder="Mr. Richard Doe" />
            </div>
            <div className="form-group">
              <label style={labelStyle}>Parent Contact Number</label>
              <input required name="parent_contact" value={formData.parent_contact} onChange={handleChange} style={inputStyle} placeholder="+91 9876543211" />
            </div>
          </div>

          <div style={{ height: '1px', background: 'rgba(255,255,255,0.05)', margin: '16px 0' }}></div>

          {/* Section: Security */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '24px' }}>
            <div className="form-group">
              <label style={labelStyle}>Username</label>
              <input required name="username" value={formData.username} onChange={handleChange} style={inputStyle} placeholder="Choose a username" />
            </div>
            <div className="form-group">
              <label style={labelStyle}>Password</label>
              <input required type="password" name="password" value={formData.password} onChange={handleChange} style={inputStyle} placeholder="••••••••" />
            </div>
            <div className="form-group">
              <label style={labelStyle}>Confirm Password</label>
              <input required type="password" name="confirm_password" value={formData.confirm_password} onChange={handleChange} style={inputStyle} placeholder="••••••••" />
            </div>
          </div>

          <button 
            type="submit" 
            disabled={loading}
            style={{
              marginTop: '24px',
              padding: '16px',
              borderRadius: '16px',
              border: 'none',
              background: 'linear-gradient(135deg, #1ebd9c, #3b82f6)',
              color: '#fff',
              fontSize: '18px',
              fontWeight: '700',
              cursor: 'pointer',
              transition: 'all 0.3s ease',
              boxShadow: '0 0 20px rgba(30, 189, 156, 0.4)'
            }}
            onMouseOver={(e) => {
              e.target.style.transform = 'translateY(-2px)';
              e.target.style.boxShadow = '0 0 30px rgba(30, 189, 156, 0.6)';
            }}
            onMouseOut={(e) => {
              e.target.style.transform = 'translateY(0)';
              e.target.style.boxShadow = '0 0 20px rgba(30, 189, 156, 0.4)';
            }}
          >
            {loading ? 'Creating Account...' : 'Create Account'}
          </button>

          <p style={{ textAlign: 'center', color: 'rgba(255,255,255,0.4)', marginTop: '16px' }}>
            Already have an account? <span onClick={() => onNavigate('Login')} style={{ color: '#1ebd9c', fontWeight: '600', textDecoration: 'none', cursor: 'pointer' }}>Login here</span>
          </p>
        </form>
      </div>
    </div>
  );
}

const labelStyle = {
  display: 'block',
  fontSize: '14px',
  fontWeight: '600',
  color: 'rgba(255,255,255,0.6)',
  marginBottom: '8px',
  marginLeft: '4px'
};

const inputStyle = {
  width: '100%',
  padding: '14px 20px',
  borderRadius: '14px',
  background: 'rgba(255, 255, 255, 0.05)',
  border: '1px solid rgba(255, 255, 255, 0.1)',
  color: '#fff',
  fontSize: '15px',
  outline: 'none',
  transition: 'all 0.3s ease',
  boxSizing: 'border-box',
};

const selectStyle = {
  ...inputStyle,
  color: '#fff',
  appearance: 'none',
  backgroundImage: `url("data:image/svg+xml;charset=UTF-8,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='white' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3e%3cpolyline points='6 9 12 15 18 9'%3e%3c/polyline%3e%3c/svg%3e")`,
  backgroundRepeat: 'no-repeat',
  backgroundPosition: 'right 16px center',
  backgroundSize: '16px'
};

// CSS class for options to ensure dark background
const optionStyle = {
  backgroundColor: '#1a1a1a', // Deep dark background for dropdown list
  color: '#fff',
  padding: '10px'
};
