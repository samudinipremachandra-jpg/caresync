import React from 'react';
import { useAuth } from '../context/AuthContext';
import PatientDashboard from './PatientDashboard';
import DoctorDashboard from './DoctorDashboard';
import AdminDashboard from './AdminDashboard';

const Dashboard = () => {
  const { user } = useAuth();

  const getDashboardView = () => {
    switch (user.role) {
      case 'patient':
        return <PatientDashboard />;
      case 'doctor':
        return <DoctorDashboard />;
      case 'admin':
        return <AdminDashboard />;
      default:
        return (
          <div className="glass-card" style={{ padding: '40px', textAlign: 'center' }}>
            <h2>Role access unauthorized</h2>
            <p>Please contact CareSync system administration to allocate correct profile clearance.</p>
          </div>
        );
    }
  };

  const getDashboardSubtitle = () => {
    switch (user.role) {
      case 'patient':
        return 'Personal health index, bed occupancy and clinical history monitor';
      case 'doctor':
        return 'Patient roster status, clinical appointments checklist, and vital indicators';
      case 'admin':
        return 'Hospital facility occupancy metrics, financial ledgers, and billing collections';
      default:
        return '';
    }
  };

  return (
    <div>
      {/* App Header Frame */}
      <div className="app-header-frame">
        <h1 className="app-header-title">Welcome back, {user.name}</h1>
        <p className="app-header-subtitle">{getDashboardSubtitle()}</p>
      </div>

      {/* Main Page Container */}
      <div className="page-container">
        {getDashboardView()}
      </div>
    </div>
  );
};

export default Dashboard;
