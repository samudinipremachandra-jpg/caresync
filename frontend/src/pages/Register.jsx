import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { HeartPulse, User, Mail, KeyRound, Calendar, ShieldCheck, Stethoscope, Briefcase } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Register = () => {
  const { register } = useAuth();
  const navigate = useNavigate();

  // Role State
  const [role, setRole] = useState('patient');

  // Form Fields
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  
  // Patient Fields
  const [age, setAge] = useState('');
  const [gender, setGender] = useState('Male');
  const [bloodType, setBloodType] = useState('O+');
  const [allergiesInput, setAllergiesInput] = useState('');
  
  // Doctor Fields
  const [specialty, setSpecialty] = useState('General Medicine');

  // Registration States
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successData, setSuccessData] = useState(null); // stores registered user payload

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name || !email || !password) {
      return setError('Please fill in all required account fields');
    }
    
    if (role === 'patient' && !age) {
      return setError('Please specify your age');
    }

    setError('');
    setLoading(true);

    let userData = {
      name,
      email,
      password,
      role
    };

    if (role === 'patient') {
      const allergies = allergiesInput
        ? allergiesInput.split(',').map(item => item.trim()).filter(Boolean)
        : [];

      userData = {
        ...userData,
        age: parseInt(age),
        gender,
        bloodType,
        allergies
      };
    } else if (role === 'doctor') {
      userData = {
        ...userData,
        specialty
      };
    }

    try {
      const response = await register(userData);
      setSuccessData(response);
    } catch (err) {
      setError(err.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  const handleEnterDashboard = () => {
    navigate('/dashboard');
  };

  if (successData) {
    const isPatient = successData.role === 'patient';
    const isDoctor = successData.role === 'doctor';

    return (
      <div className="auth-container">
        <div className="glass-card auth-card" style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', gap: '20px', padding: '40px' }}>
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '8px' }}>
            <div style={{ width: '64px', height: '64px', borderRadius: '50%', backgroundColor: 'var(--success-glow)', color: 'var(--success)', display: 'flex', alignItems: 'center', justify: 'center' }}>
              <ShieldCheck size={40} />
            </div>
          </div>
          
          <h2 style={{ fontSize: '24px', fontWeight: 800, color: '#0a2540' }}>Account Created Successfully!</h2>
          <p style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>
            Welcome to CareSync. Your {successData.role} profile has been authenticated.
          </p>

          {isPatient && (
            <div style={{ padding: '20px', backgroundColor: 'var(--primary-glow)', border: '1px solid rgba(26, 115, 232, 0.15)', borderRadius: '12px', margin: '8px 0' }}>
              <span style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', display: 'block', marginBottom: '4px' }}>
                Your Patient Registration ID
              </span>
              <strong style={{ fontSize: '24px', fontFamily: 'monospace', color: 'var(--primary)', letterSpacing: '1px' }}>
                {successData.registrationNumber}
              </strong>
            </div>
          )}

          {!isPatient && (
            <div style={{ padding: '16px', backgroundColor: 'var(--bg-hover)', border: '1px solid var(--border-color)', borderRadius: '12px', margin: '8px 0', fontSize: '14px' }}>
              <div>Authorized User: <strong>{successData.name}</strong></div>
              <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '4px', textTransform: 'capitalize' }}>
                Role: {successData.role} {isDoctor && `(${successData.specialty})`}
              </div>
            </div>
          )}

          {isPatient && (
            <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
              Please write down this registration number. It will be required for medical consultations, booking check-ins, and search registries.
            </p>
          )}

          <button className="btn btn-primary btn-block" onClick={handleEnterDashboard} style={{ marginTop: '12px' }}>
            Go to Portal Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="auth-container">
      <div className="glass-card auth-card" style={{ maxWidth: '520px' }}>
        <div className="auth-header">
          <div className="auth-logo">
            <HeartPulse size={36} color="var(--primary)" className="heartbeat-active" />
            <h1 className="auth-logo-text">CareSync</h1>
          </div>
          <p className="auth-subtitle">Create your Portal Account & select registry role</p>
        </div>

        {error && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '12px', borderRadius: '8px', backgroundColor: 'var(--danger-glow)', border: '1px solid rgba(239, 68, 68, 0.2)', color: 'var(--danger)', fontSize: '13px', marginBottom: '20px' }}>
            <AlertCircle icon style={{ flexShrink: 0 }} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          
          {/* Account Role Dropdown */}
          <div className="form-group" style={{ marginBottom: '4px' }}>
            <label className="form-label">Register As</label>
            <select 
              className="form-select" 
              style={{ width: '100%', fontWeight: 600 }}
              value={role} 
              onChange={(e) => {
                setRole(e.target.value);
                setError('');
              }}
              disabled={loading}
            >
              <option value="patient">Patient Portal User</option>
              <option value="doctor">Attending Physician (Doctor)</option>
              <option value="admin">System Administrator (Staff)</option>
            </select>
          </div>

          {/* Account Credentials */}
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Full Name *</label>
            <div style={{ position: 'relative' }}>
              <User size={16} color="var(--text-muted)" style={{ position: 'absolute', left: '14px', top: '15px' }} />
              <input
                type="text"
                className="form-input"
                style={{ paddingLeft: '40px', width: '100%' }}
                placeholder="Jane Doe"
                value={name}
                onChange={(e) => setName(e.target.value)}
                disabled={loading}
                required
              />
            </div>
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Email Address *</label>
            <div style={{ position: 'relative' }}>
              <Mail size={16} color="var(--text-muted)" style={{ position: 'absolute', left: '14px', top: '15px' }} />
              <input
                type="email"
                className="form-input"
                style={{ paddingLeft: '40px', width: '100%' }}
                placeholder="jane@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={loading}
                required
              />
            </div>
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Password *</label>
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
                required
              />
            </div>
          </div>

          {/* Conditionally render fields based on role selection */}
          {role === 'patient' && (
            <>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Age *</label>
                  <div style={{ position: 'relative' }}>
                    <Calendar size={16} color="var(--text-muted)" style={{ position: 'absolute', left: '14px', top: '15px' }} />
                    <input
                      type="number"
                      className="form-input"
                      style={{ paddingLeft: '40px', width: '100%' }}
                      placeholder="30"
                      value={age}
                      onChange={(e) => setAge(e.target.value)}
                      disabled={loading}
                      required={role === 'patient'}
                    />
                  </div>
                </div>

                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Gender</label>
                  <select className="form-select" value={gender} onChange={(e) => setGender(e.target.value)} disabled={loading}>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 2.5fr', gap: '12px' }}>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Blood Type</label>
                  <select className="form-select" value={bloodType} onChange={(e) => setBloodType(e.target.value)} disabled={loading}>
                    {['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'].map(type => (
                      <option key={type} value={type}>{type}</option>
                    ))}
                  </select>
                </div>

                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Allergies (comma separated)</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="Penicillin, Shellfish"
                    value={allergiesInput}
                    onChange={(e) => setAllergiesInput(e.target.value)}
                    disabled={loading}
                  />
                </div>
              </div>
            </>
          )}

          {role === 'doctor' && (
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Medical Specialization Department</label>
              <div style={{ position: 'relative' }}>
                <Stethoscope size={16} color="var(--text-muted)" style={{ position: 'absolute', left: '14px', top: '15px' }} />
                <select 
                  className="form-select" 
                  style={{ paddingLeft: '40px', width: '100%' }}
                  value={specialty} 
                  onChange={(e) => setSpecialty(e.target.value)} 
                  disabled={loading}
                >
                  <option value="Cardiology">Cardiology Department</option>
                  <option value="Neurology">Neurology Department</option>
                  <option value="Pediatrics">Pediatrics Department</option>
                  <option value="Orthopedics">Orthopedics Department</option>
                  <option value="General Medicine">General Medicine & OPD</option>
                </select>
              </div>
            </div>
          )}

          {role === 'admin' && (
            <div style={{ padding: '12px', backgroundColor: 'var(--primary-glow)', border: '1px solid rgba(26, 115, 232, 0.12)', borderRadius: '8px', fontSize: '11px', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Briefcase size={16} color="var(--primary)" style={{ flexShrink: 0 }} />
              <span>Administrative accounts have access to billing logs, invoices, patient tables, and doctor schedules.</span>
            </div>
          )}

          <button type="submit" className="btn btn-primary btn-block" style={{ marginTop: '8px' }} disabled={loading}>
            {loading ? 'Creating account...' : 'Create Account'}
          </button>
        </form>

        <p style={{ textAlign: 'center', fontSize: '13px', color: 'var(--text-secondary)', marginTop: '20px' }}>
          Already have an account?{' '}
          <span style={{ color: 'var(--primary)', cursor: 'pointer', fontWeight: 700 }} onClick={() => navigate('/login')}>
            Sign In here
          </span>
        </p>
      </div>
    </div>
  );
};

// Quick mock helper for alert icon
const AlertCircle = ({ style }) => (
  <svg style={style} xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line>
  </svg>
);

export default Register;
