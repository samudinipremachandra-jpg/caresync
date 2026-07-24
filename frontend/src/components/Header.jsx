import React from 'react';
import { Menu, Bell, Activity } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Header = ({ title, subtitle, toggleSidebar }) => {
  const { user } = useAuth();

  const getTodayDateString = () => {
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    return new Date().toLocaleDateString('en-US', options);
  };

  return (
    <header className="header">
      <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
        <button 
          className="btn btn-secondary btn-sm" 
          onClick={toggleSidebar}
          style={{ display: 'none', padding: '8px' }}
          id="sidebar-toggle-btn"
        >
          <Menu size={20} />
        </button>
        
        <div className="header-title-container">
          <h1 className="header-title">{title}</h1>
          <p className="header-subtitle">{subtitle || getTodayDateString()}</p>
        </div>
      </div>

      <div className="header-actions">
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', color: '#10b981', backgroundColor: 'rgba(16, 185, 129, 0.08)', padding: '6px 12px', borderRadius: '9999px', border: '1px solid rgba(16, 185, 129, 0.2)' }}>
          <Activity size={14} className="heartbeat-active" />
          <span style={{ fontWeight: 600 }}>HMS Server Connected</span>
        </div>
        
        {user && (
          <div style={{ position: 'relative', cursor: 'pointer', padding: '8px', borderRadius: '8px', backgroundColor: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-color)' }}>
            <Bell size={18} color="var(--text-secondary)" />
            <span style={{ position: 'absolute', top: '4px', right: '4px', width: '8px', height: '8px', borderRadius: '50%', backgroundColor: 'var(--primary)', boxShadow: '0 0 8px var(--primary)' }}></span>
          </div>
        )}
      </div>
    </header>
  );
};

export default Header;
