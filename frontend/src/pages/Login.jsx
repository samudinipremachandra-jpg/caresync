import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { HeartPulse, KeyRound, Mail, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      return setError('Please fill in all fields');
    }
    setError('');
    setLoading(true);
    try {
      await login(email, password);
      navigate('/');
    } catch (err) {
      setError(err.message || 'Invalid email or password');
    } finally {
      setLoading(false);
    }
  };

  const handlePresetLogin = async (presetEmail) => {
    setError('');
    setLoading(true);
    try {
      await login(presetEmail, 'password123');
      navigate('/');
    } catch (err) {
      setError(err.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="glass-card auth-card">
        <div className="auth-header">
          <div className="auth-logo">
            <HeartPulse size={40} color="var(--primary)" className="heartbeat-active" />
            <h1 className="auth-logo-text">CareSync</h1>
          </div>
          <p className="auth-subtitle">Smart Hospital Patient Dashboard for Modern Healthcare</p>
        </div>

        {error && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '12px', borderRadius: '8px', backgroundColor: 'var(--danger-glow)', border: '1px solid rgba(239, 68, 68, 0.2)', color: 'var(--danger)', fontSize: '13px', marginBottom: '20px' }}>
            <AlertCircle size={18} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Email Address</label>
            <div style={{ position: 'relative' }}>
              <Mail size={16} color="var(--text-muted)" style={{ position: 'absolute', left: '14px', top: '15px' }} />
              <input
                type="email"
                className="form-input"
                style={{ paddingLeft: '40px', width: '100%' }}
                placeholder="doctor@caresync.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={loading}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Password</label>
            <div style={{ position: 'relative' }}>
              <KeyRound size={16} color="var(--text-muted)" style={{ position: 'absolute', left: '14px', top: '15px' }} />
              <input
                type="password"
                className="form-input"
                style={{ paddingLeft: '40px', width: '100%' }}
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={loading}
              />
            </div>
          </div>

          <button type="submit" className="btn btn-primary btn-block" style={{ marginTop: '12px' }} disabled={loading}>
            {loading ? 'Authenticating...' : 'Sign In'}
          </button>
        </form>

        <p style={{ textAlign: 'center', fontSize: '13px', color: 'var(--text-secondary)', marginTop: '20px' }}>
          Don't have a patient account?{' '}
          <span style={{ color: 'var(--primary)', cursor: 'pointer', fontWeight: 700 }} onClick={() => navigate('/register')}>
            Sign Up here
          </span>
        </p>

        <div style={{ marginTop: '32px', borderTop: '1px solid var(--border-color)', paddingTop: '20px' }}>
          <p style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-muted)', textAlign: 'center', marginBottom: '12px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
            Quick-access Demo Roles
          </p>
          <div className="preset-login-grid">
            <button className="btn-preset" onClick={() => handlePresetLogin('patient@caresync.com')}>
              <span>Patient</span>
              <span style={{ fontSize: '9px', fontWeight: 400, color: 'var(--text-muted)' }}>John Doe</span>
            </button>
            <button className="btn-preset" onClick={() => handlePresetLogin('sarah.j@caresync.com')}>
              <span>Doctor</span>
              <span style={{ fontSize: '9px', fontWeight: 400, color: 'var(--text-muted)' }}>Dr. Sarah (Cardio)</span>
            </button>
            <button className="btn-preset" onClick={() => handlePresetLogin('admin@caresync.com')}>
              <span>Admin</span>
              <span style={{ fontSize: '9px', fontWeight: 400, color: 'var(--text-muted)' }}>Staff</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
