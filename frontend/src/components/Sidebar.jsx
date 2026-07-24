import React from 'react';
import { NavLink } from 'react-router-dom';
import { HeartPulse, LayoutDashboard, Users, Calendar, FileText, LogOut, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Sidebar = ({ isOpen, toggleSidebar }) => {
  const { user, logout } = useAuth();

  if (!user) return null;

  const getNavLinks = () => {
    const links = [
      { to: '/', label: 'Dashboard', icon: <LayoutDashboard size={20} /> }
    ];

    if (user.role === 'doctor' || user.role === 'admin') {
      links.push({ to: '/patients', label: 'Patients Roster', icon: <Users size={20} /> });
    }

    links.push({ to: '/appointments', label: 'Appointments', icon: <Calendar size={20} /> });
    links.push({ to: '/records', label: 'Clinical Records', icon: <FileText size={20} /> });

    return links;
  };

  const getInitials = (name) => {
    return name
      ? name.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2)
      : 'U';
  };

  return (
    <aside className={`sidebar ${isOpen ? 'open' : ''}`}>
      <div className="sidebar-logo">
        <HeartPulse size={28} color="#06b6d4" className="heartbeat-active" />
        <span className="sidebar-logo-text">CareSync</span>
        <button 
          className="btn-close" 
          onClick={toggleSidebar}
          style={{ display: 'none', marginLeft: 'auto' }}
          id="sidebar-close-btn"
        >
          <X size={20} />
        </button>
      </div>

      <nav className="sidebar-nav">
        {getNavLinks().map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
            onClick={() => {
              if (window.innerWidth <= 768) toggleSidebar();
            }}
          >
            {link.icon}
            <span>{link.label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-footer">
        <div className="user-profile-summary">
          <div className="avatar-placeholder">
            {getInitials(user.name)}
          </div>
          <div className="user-profile-details">
            <div className="user-profile-name" title={user.name}>{user.name}</div>
            <div className="user-profile-role">{user.role}</div>
          </div>
        </div>
        
        <button onClick={logout} className="btn btn-secondary btn-block btn-sm" style={{ gap: '6px' }}>
          <LogOut size={16} />
          <span>Sign Out</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
