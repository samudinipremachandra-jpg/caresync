import React from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import { HeartPulse, LayoutDashboard, Users, Calendar, FileText, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const AppLayout = ({ children }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  if (!user) return <>{children}</>;

  const getInitials = (name) => {
    return name
      ? name.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2)
      : 'U';
  };

  const handleSignOut = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="app-layout">
      {/* Top Navigation Header */}
      <header className="top-navbar">
        <Link to="/" className="logo-container">
          <HeartPulse size={26} style={{ color: '#d97706' }} />
          <span className="logo-text" style={{ color: '#d97706', fontWeight: 800, fontSize: '22px' }}>CareSync</span>
        </Link>

        {/* Center menu links */}
        <nav className="nav-menu-links">
          <NavLink to="/" className={({ isActive }) => `top-nav-link ${isActive ? 'active' : ''}`} end>
            <LayoutDashboard size={16} />
            <span>Dashboard</span>
          </NavLink>
          
          {(user.role === 'doctor' || user.role === 'admin') && (
            <NavLink to="/patients" className={({ isActive }) => `top-nav-link ${isActive ? 'active' : ''}`}>
              <Users size={16} />
              <span>Patients</span>
            </NavLink>
          )}

          <NavLink to="/appointments" className={({ isActive }) => `top-nav-link ${isActive ? 'active' : ''}`}>
            <Calendar size={16} />
            <span>Appointments</span>
          </NavLink>

          <NavLink to="/records" className={({ isActive }) => `top-nav-link ${isActive ? 'active' : ''}`}>
            <FileText size={16} />
            <span>Medical Records</span>
          </NavLink>
        </nav>

        {/* Right User details & Sign Out */}
        <div className="profile-nav-area">
          {user.role === 'patient' && user.registrationNumber && (
            <div className="reg-number-badge" title="Patient Registration Number">
              REG: {user.registrationNumber}
            </div>
          )}
          
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div className="avatar-placeholder" style={{ width: '32px', height: '32px', fontSize: '12px' }}>
              {getInitials(user.name)}
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.1 }}>
              <span style={{ fontSize: '13px', fontWeight: 700, color: '#0a2540' }}>{user.name}</span>
              <span style={{ fontSize: '10px', color: 'var(--text-muted)', textTransform: 'capitalize' }}>{user.role}</span>
            </div>
          </div>

          <button onClick={handleSignOut} className="btn btn-secondary btn-sm" style={{ padding: '6px 12px', display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px' }}>
            <LogOut size={14} />
            <span>Sign Out</span>
          </button>
        </div>
      </header>

      {/* Main Content Area */}
      <main style={{ flex: 1 }}>
        {children}
      </main>

      {/* Portal Footer */}
      <footer className="public-footer" style={{ padding: '32px 48px', backgroundColor: '#0a2540', borderTop: '1px solid rgba(255,255,255,0.05)', fontSize: '13px' }}>
        <div className="footer-top" style={{ marginBottom: '16px' }}>
          <div>
            <span className="footer-logo-text" style={{ fontSize: '20px', color: '#f59e0b', fontWeight: 800 }}>CareSync</span>
            <p style={{ color: '#cbd5e1', fontSize: '12px', marginTop: '4px' }}>
              Hospital Information System and Clinical Records Administration Portal.
            </p>
          </div>
          <div className="footer-links" style={{ gap: '16px', fontSize: '12px' }}>
            <Link to="/" className="footer-link">Dashboard</Link>
            <Link to="/appointments" className="footer-link">Appointments</Link>
            <Link to="/records" className="footer-link">Records</Link>
          </div>
        </div>
        <div className="footer-bottom" style={{ paddingTop: '16px', fontSize: '11px', color: '#94a3b8' }}>
          <span>&copy; {new Date().getFullYear()} CareSync Hospital. Confidential Clinical Environment.</span>
          <span>Support center: billing@caresync.com | System Version 2.6.4</span>
        </div>
      </footer>
    </div>
  );
};

export default AppLayout;
