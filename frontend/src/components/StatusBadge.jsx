import React from 'react';

const StatusBadge = ({ status }) => {
  const normalized = status ? status.toLowerCase() : '';

  const getBadgeClass = () => {
    switch (normalized) {
      case 'scheduled':
        return 'status-badge-scheduled';
      case 'completed':
        return 'status-badge-completed';
      case 'cancelled':
        return 'status-badge-cancelled';
      case 'paid':
        return 'status-badge-paid';
      case 'unpaid':
        return 'status-badge-unpaid';
      default:
        return '';
    }
  };

  return (
    <span className={`status-badge ${getBadgeClass()}`}>
      <span style={{
        width: '6px',
        height: '6px',
        borderRadius: '50%',
        backgroundColor: 'currentColor',
        display: 'inline-block'
      }}></span>
      <span>{status}</span>
    </span>
  );
};

export default StatusBadge;
