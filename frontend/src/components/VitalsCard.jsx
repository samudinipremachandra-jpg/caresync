import React from 'react';
import { AlertCircle, CheckCircle, HelpCircle } from 'lucide-react';

const VitalsCard = ({ title, value, unit, status, statusText, icon, themeClass = 'cyan', pulsing = false }) => {
  
  const getStatusIcon = () => {
    switch (status) {
      case 'Normal':
        return <CheckCircle size={14} className="vital-status-normal" />;
      case 'Alert':
        return <AlertCircle size={14} className="vital-status-alert" />;
      case 'Warning':
        return <AlertCircle size={14} className="vital-status-warning" />;
      default:
        return <HelpCircle size={14} />;
    }
  };

  const getStatusClass = () => {
    switch (status) {
      case 'Normal': return 'vital-status-normal';
      case 'Alert': return 'vital-status-alert';
      case 'Warning': return 'vital-status-warning';
      default: return '';
    }
  };

  return (
    <div className={`glass-card vital-card vital-${themeClass}`}>
      <div className="vital-header">
        <span>{title}</span>
        <div className="vital-icon-container">
          {icon}
        </div>
      </div>
      
      <div className="vital-value-group">
        <span className={`vital-value ${pulsing ? 'heartbeat-active' : ''}`}>{value}</span>
        <span className="vital-unit">{unit}</span>
      </div>

      <div className={`vital-status ${getStatusClass()}`}>
        {getStatusIcon()}
        <span>{statusText || status}</span>
      </div>
    </div>
  );
};

export default VitalsCard;
