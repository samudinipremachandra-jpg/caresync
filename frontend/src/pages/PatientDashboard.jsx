import React, { useState, useEffect } from 'react';
import { Heart, Activity, Thermometer, Droplet, User, Stethoscope, Calendar, Pill, AlertTriangle, CheckCircle, Bell, ArrowRight, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import VitalsCard from '../components/VitalsCard';
import StatusBadge from '../components/StatusBadge';

const PatientDashboard = () => {
  const { user, apiGet, apiPost } = useAuth();
  const [patientData, setPatientData] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [records, setRecords] = useState([]);
  const [allPatients, setAllPatients] = useState([]); // Used to count total admitted beds
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Bed operation states
  const [bedLoading, setBedLoading] = useState(false);

  const fetchData = async () => {
    try {
      if (!user.patientId) return;
      const [pat, apts, recs, docList] = await Promise.all([
        apiGet(`/api/patients/${user.patientId}`),
        apiGet('/api/appointments'),
        apiGet(`/api/patients/${user.patientId}/records`),
        apiGet('/api/doctors')
      ]);

      setPatientData(pat);
      setAppointments(apts);
      setRecords(recs);
      setDoctors(docList);
    } catch (err) {
      console.error(err);
      setError(err.message || 'Failed to load portal metrics');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [user.patientId]);

  // Request bed admission or check-out
  const handleToggleAdmission = async () => {
    if (bedLoading) return;
    setBedLoading(true);
    try {
      const nextAdmissionStatus = !patientData.isAdmitted;
      const updated = await apiPost(`/api/patients/${user.patientId}/admission`, {
        isAdmitted: nextAdmissionStatus
      });
      setPatientData(prev => ({
        ...prev,
        isAdmitted: updated.isAdmitted
      }));
      // We also update user context values if they're stored in localStorage
      const cached = JSON.parse(localStorage.getItem('caresync_user') || '{}');
      cached.isAdmitted = updated.isAdmitted;
      localStorage.setItem('caresync_user', JSON.stringify(cached));
    } catch (err) {
      alert('Bed request failed: ' + err.message);
    } finally {
      setBedLoading(false);
    }
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '300px' }}>
        <p style={{ color: 'var(--text-secondary)' }}>Authenticating clinical clearance...</p>
      </div>
    );
  }

  if (error || !patientData) {
    return (
      <div className="glass-card" style={{ color: 'var(--danger)', padding: '20px', display: 'flex', alignItems: 'center', gap: '8px', margin: '32px' }}>
        <AlertTriangle />
        <span>{error || 'Patient workspace is currently offline.'}</span>
      </div>
    );
  }

  // Vitals index
  const latestVitals = patientData.vitalsHistory && patientData.vitalsHistory.length > 0
    ? patientData.vitalsHistory[patientData.vitalsHistory.length - 1]
    : { heartRate: 75, bloodPressureSystolic: 120, bloodPressureDiastolic: 80, oxygenLevel: 98, temperature: 98.6 };

  // Calculate dynamic bed counts
  // We mock a baseline of 36 beds out of 50 occupied. If current patient is admitted, add 1.
  const baselineOccupied = 36;
  const totalBeds = 50;
  const currentOccupied = patientData.isAdmitted ? baselineOccupied + 1 : baselineOccupied;
  const availableBeds = totalBeds - currentOccupied;

  // Filter medications
  const medications = [];
  records.forEach(rec => {
    if (rec.type === 'Prescription' && rec.details.medications) {
      medications.push(...rec.details.medications);
    }
  });

  // Calculate Average Vitals for Statistics
  const calculateAverageVital = (field) => {
    if (!patientData.vitalsHistory || patientData.vitalsHistory.length === 0) return 0;
    const sum = patientData.vitalsHistory.reduce((s, v) => s + (v[field] || 0), 0);
    return Math.round(sum / patientData.vitalsHistory.length);
  };

  const avgHeartRate = calculateAverageVital('heartRate');
  const avgOxygen = calculateAverageVital('oxygenLevel');
  const avgTemp = calculateAverageVital('temperature');

  // Interactive Calendar Grid calculations
  // We display the current month. Let's build a grid of 30 days.
  const currentMonthName = new Date().toLocaleString('default', { month: 'long', year: 'numeric' });
  const calendarCells = [];
  const startDayOffset = 3; // Mocking month starting on Wednesday for clean grid layout
  
  // Fill initial blank days
  for (let i = 0; i < startDayOffset; i++) {
    calendarCells.push({ day: '', appt: null });
  }

  // Fill month days
  const todayDateNum = new Date().getDate();
  for (let d = 1; d <= 30; d++) {
    // Check if there's an appointment scheduled on this day offset
    // Mocking matching days from appointments (e.g. tomorrow, yesterday)
    const mockOffsetDate = new Date();
    // find matching scheduled appointments
    const matches = appointments.filter(appt => {
      if (appt.status !== 'Scheduled' || !appt.date) return false;
      const parts = appt.date.split('-');
      if (parts.length < 3) return false;
      const apptDay = parseInt(parts[2]);
      return apptDay === d;
    });

    calendarCells.push({
      day: d,
      isToday: d === todayDateNum,
      appt: matches.length > 0 ? matches[0] : null
    });
  }

  // Dynamic notifications lists based on clinical indices
  const getNotifications = () => {
    const alerts = [];
    if (latestVitals.temperature >= 100.4) {
      alerts.push({
        type: 'warning',
        title: 'Clinical Vitals Alert',
        text: `Fever detected: ${latestVitals.temperature}°F. Increase fluid intake and consult Dr. Cho.`,
        time: 'Just now'
      });
    }
    if (latestVitals.heartRate > 100) {
      alerts.push({
        type: 'warning',
        title: 'Cardiac Rhythm Notice',
        text: `Elevated heart rate (${latestVitals.heartRate} bpm) detected. Rest immediately.`,
        time: '5 mins ago'
      });
    }
    
    // Add standard appointments and record reminders
    appointments.filter(a => a.status === 'Scheduled').forEach(appt => {
      alerts.push({
        type: 'info',
        title: 'Upcoming Consultation',
        text: `Appointment tomorrow with ${appt.doctor ? appt.doctor.name : 'specialist'} at ${appt.time}.`,
        time: '2 hours ago'
      });
    });

    records.filter(r => r.type === 'Prescription').slice(0, 1).forEach(rx => {
      alerts.push({
        type: 'success',
        title: 'New Prescription Added',
        text: `Dr. Sarah issued: ${rx.title}. Verify dosage in document locker.`,
        time: '1 day ago'
      });
    });

    return alerts;
  };

  const notificationList = getNotifications();

  // SVG Trend Chart path generator
  // We chart temperature history values:
  const tempValues = patientData.vitalsHistory && patientData.vitalsHistory.length > 0
    ? patientData.vitalsHistory.slice(-7).map(v => v.temperature)
    : [98.6, 98.4, 98.9, 99.2, 98.1, 98.6, 98.7];

  const chartMaxY = 104;
  const chartMinY = 96;
  const generateChartPath = () => {
    const width = 450;
    const height = 150;
    const padding = 20;
    
    const points = tempValues.map((val, idx) => {
      const x = padding + (idx * (width - 2 * padding) / (tempValues.length - 1));
      // Invert Y axis: 0 is at top
      const y = height - padding - ((val - chartMinY) * (height - 2 * padding) / (chartMaxY - chartMinY));
      return { x, y };
    });

    const linePath = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
    // Area path closes at bottom of chart
    const areaPath = `${linePath} L ${points[points.length - 1].x} 130 L ${points[0].x} 130 Z`;
    
    return { linePath, areaPath, points };
  };

  const chartPaths = generateChartPath();

  return (
    <div>
      {/* Upper Profile Registry Summary */}
      <div className="glass-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '20px', marginBottom: '32px', padding: '24px 32px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div className="avatar-placeholder" style={{ width: '56px', height: '56px', fontSize: '20px' }}>
            {user.name.split(' ').map(n => n[0]).join('')}
          </div>
          <div>
            <h2 style={{ fontSize: '22px', fontWeight: 800, color: '#0a2540' }}>{user.name}</h2>
            <div style={{ display: 'flex', gap: '12px', alignItems: 'center', fontSize: '13px', color: 'var(--text-secondary)', marginTop: '4px' }}>
              <span>Age: <strong>{patientData.age} yrs</strong></span>
              <span>•</span>
              <span>Blood Group: <strong>{patientData.bloodType}</strong></span>
              {patientData.assignedDoctor && (
                <>
                  <span>•</span>
                  <span>Physician: <strong>{patientData.assignedDoctor.name}</strong></span>
                </>
              )}
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '6px' }}>
          <span style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Registry ID Code</span>
          <div className="reg-number-badge" style={{ fontSize: '14px', padding: '6px 14px' }}>
            {patientData.registrationNumber}
          </div>
        </div>
      </div>

      {/* Hospital Bed Availability Banner */}
      <div className="glass-card bed-availability-card" style={{ padding: '28px', marginBottom: '32px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '20px' }}>
          <div>
            <span style={{ fontSize: '12px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1px', opacity: 0.85 }}>Hospital Facilities Availability</span>
            <h3 style={{ fontSize: '24px', fontWeight: 800, marginTop: '4px' }}>
              Available Hospital Beds: {availableBeds} / {totalBeds} Left
            </h3>
            <p style={{ fontSize: '13px', opacity: 0.9, marginTop: '2px' }}>
              Occupancy updates dynamically as patient checks-in. ICU beds and wards are monitored 24/7.
            </p>
          </div>
          
          <button 
            onClick={handleToggleAdmission}
            disabled={bedLoading}
            className="btn" 
            style={{ 
              backgroundColor: '#ffffff', 
              color: 'var(--primary)', 
              boxShadow: '0 4px 14px rgba(0,0,0,0.1)',
              padding: '10px 20px',
              fontSize: '13px'
            }}
          >
            {bedLoading ? 'Processing Request...' : patientData.isAdmitted ? 'Request Discharge Check-out' : 'Request Bed Allocation'}
          </button>
        </div>

        <div className="bed-progress-track">
          <div className="bed-progress-fill" style={{ width: `${(availableBeds / totalBeds) * 100}%` }}></div>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', opacity: 0.85 }}>
          <span>{currentOccupied} Beds Occupied</span>
          <span>Status: {patientData.isAdmitted ? 'ADMITTED (Bed Assigned)' : 'OUTPATIENT'}</span>
        </div>
      </div>

      {/* Patient Vitals statistics */}
      <h3 style={{ fontSize: '18px', fontWeight: 800, color: '#0a2540', marginBottom: '16px' }}>Current Health Indicators</h3>
      <div className="vitals-grid">
        <VitalsCard
          title="Heart Rate"
          value={latestVitals.heartRate}
          unit="bpm"
          status={latestVitals.heartRate > 100 ? 'Alert' : latestVitals.heartRate < 60 ? 'Warning' : 'Normal'}
          statusText={latestVitals.heartRate > 100 ? 'Elevated' : latestVitals.heartRate < 60 ? 'Bradycardia' : 'Stable'}
          icon={<Heart size={18} />}
          themeClass={latestVitals.heartRate > 100 ? 'red' : latestVitals.heartRate < 60 ? 'orange' : 'cyan'}
        />
        <VitalsCard
          title="Blood Pressure"
          value={`${latestVitals.bloodPressureSystolic}/${latestVitals.bloodPressureDiastolic}`}
          unit="mmHg"
          status={latestVitals.bloodPressureSystolic >= 140 ? 'Alert' : 'Normal'}
          statusText={latestVitals.bloodPressureSystolic >= 140 ? 'Hypertensive' : 'Optimal'}
          icon={<Activity size={18} />}
          themeClass={latestVitals.bloodPressureSystolic >= 140 ? 'red' : 'emerald'}
        />
        <VitalsCard
          title="Oxygen Level"
          value={latestVitals.oxygenLevel}
          unit="%"
          status={latestVitals.oxygenLevel < 95 ? 'Alert' : 'Normal'}
          statusText={latestVitals.oxygenLevel < 95 ? 'Hyp hypoxic' : 'Normal'}
          icon={<Droplet size={18} />}
          themeClass={latestVitals.oxygenLevel < 95 ? 'red' : 'primary'}
        />
        <VitalsCard
          title="Body Temp"
          value={`${latestVitals.temperature}°F`}
          unit=""
          status={latestVitals.temperature >= 100.4 ? 'Alert' : 'Normal'}
          statusText={latestVitals.temperature >= 100.4 ? 'High Fever' : 'Normal'}
          icon={<Thermometer size={18} />}
          themeClass={latestVitals.temperature >= 100.4 ? 'red' : 'emerald'}
        />
      </div>

      <div className="dashboard-grid">
        {/* Left Column: Visual trend charts and calendar */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
          
          {/* Temperature Trend Line Chart */}
          <div className="glass-card">
            <div className="panel-header">
              <h3 className="panel-title">Body Temperature Trend Index</h3>
              <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Historical logs (7 days)</span>
            </div>
            
            <div className="chart-container">
              <svg viewBox="0 0 450 150" style={{ width: '100%', height: '100%' }}>
                <defs>
                  <linearGradient id="chart-gradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--primary)" stopOpacity="0.15" />
                    <stop offset="100%" stopColor="var(--primary)" stopOpacity="0" />
                  </linearGradient>
                </defs>
                {/* Grid lines */}
                <line x1="20" y1="20" x2="430" y2="20" className="chart-grid-line" />
                <line x1="20" y1="75" x2="430" y2="75" className="chart-grid-line" />
                <line x1="20" y1="130" x2="430" y2="130" className="chart-grid-line" />
                
                {/* Area under chart */}
                <path d={chartPaths.areaPath} className="chart-area" />
                {/* Stroke line path */}
                <path d={chartPaths.linePath} className="chart-line" />
                
                {/* Data Points */}
                {chartPaths.points.map((p, idx) => (
                  <g key={idx}>
                    <circle cx={p.x} cy={p.y} r="5" fill="#ffffff" stroke="var(--primary)" strokeWidth="2.5" />
                    <text x={p.x} y={p.y - 10} textAnchor="middle" fontSize="10" fontWeight="700" fill="var(--text-primary)">
                      {tempValues[idx]}°
                    </text>
                  </g>
                ))}
              </svg>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0 20px', fontSize: '11px', color: 'var(--text-muted)' }}>
              <span>7 logs ago</span>
              <span>Today</span>
            </div>
          </div>

          {/* Interactive Appointment Calendar Grid */}
          <div className="glass-card">
            <h3 className="panel-title" style={{ marginBottom: '16px' }}>Appointment Calendar</h3>
            <div className="calendar-widget">
              <div className="calendar-header">
                <span>{currentMonthName}</span>
                <span style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 500 }}>
                  Green dots indicate active consultations
                </span>
              </div>

              <div className="calendar-grid">
                {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                  <div key={day} className="calendar-day-label">{day}</div>
                ))}
                
                {calendarCells.map((cell, idx) => (
                  <div 
                    key={idx} 
                    className={`calendar-cell ${cell.isToday ? 'calendar-cell-active' : ''} ${cell.appt ? 'calendar-cell-has-appt' : ''}`}
                    onClick={() => {
                      if (cell.appt) {
                        alert(`Consultation: ${cell.appt.reason} at ${cell.appt.time} with attending doctor.`);
                      }
                    }}
                  >
                    <span>{cell.day}</span>
                    {cell.appt && <span className="calendar-appt-dot"></span>}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Doctor schedule, timeline logs, notification panel */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
          
          {/* Notifications Alerts panel */}
          <div className="glass-card">
            <h3 className="panel-title" style={{ marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Bell size={18} color="var(--primary)" />
              <span>Medical Notifications</span>
            </h3>

            <div className="notifications-panel">
              {notificationList.length > 0 ? (
                notificationList.map((notif, idx) => (
                  <div key={idx} className={`notification-item notification-item-${notif.type}`}>
                    <div className="notification-content">
                      <span className="notification-title">{notif.title}</span>
                      <span style={{ color: 'var(--text-secondary)' }}>{notif.text}</span>
                      <span className="notification-time">{notif.time}</span>
                    </div>
                  </div>
                ))
              ) : (
                <p style={{ fontSize: '13px', color: 'var(--text-muted)', textAlign: 'center', padding: '16px 0' }}>
                  No warnings or reminders on file.
                </p>
              )}
            </div>
          </div>

          {/* Doctor Schedules Shift Panel */}
          <div className="glass-card">
            <h3 className="panel-title" style={{ marginBottom: '16px' }}>Attending Physician Schedule</h3>
            
            {patientData.assignedDoctor ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <div className="avatar-placeholder" style={{ width: '40px', height: '40px' }}>
                    DR
                  </div>
                  <div>
                    <h4 style={{ fontSize: '14px', fontWeight: 700 }}>{patientData.assignedDoctor.name}</h4>
                    <p style={{ fontSize: '12px', color: 'var(--primary)', fontWeight: 600 }}>
                      {patientData.assignedDoctor.specialty} Department
                    </p>
                  </div>
                </div>
                
                <div style={{ padding: '12px', backgroundColor: '#f8fafc', border: '1px solid var(--border-color)', borderRadius: '8px', fontSize: '12px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: 'var(--text-muted)' }}>Clinic Hours:</span>
                    <strong style={{ color: '#0a2540' }}>09:00 AM - 04:00 PM</strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: 'var(--text-muted)' }}>Active Shift:</span>
                    <strong style={{ color: 'var(--success)' }}>Mon, Wed, Fri</strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: 'var(--text-muted)' }}>OPD Consultation:</span>
                    <strong style={{ color: '#0a2540' }}>Room 204 (Wing B)</strong>
                  </div>
                </div>
              </div>
            ) : (
              <p style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>No primary doctor allocated.</p>
            )}
          </div>

          {/* Patient history timeline UI */}
          <div className="glass-card">
            <h3 className="panel-title" style={{ marginBottom: '16px' }}>Clinical Timeline</h3>
            <div className="history-timeline">
              {records.slice(0, 3).map(rec => (
                <div key={rec._id} className="timeline-event">
                  <div className="timeline-event-dot" />
                  <div className="timeline-event-card">
                    <span style={{ fontSize: '10px', color: 'var(--text-muted)', fontWeight: 600 }}>
                      {new Date(rec.date).toLocaleDateString()}
                    </span>
                    <h4 style={{ fontSize: '13px', fontWeight: 700, margin: '2px 0 4px 0' }}>{rec.title}</h4>
                    <span style={{ 
                      fontSize: '10px', 
                      textTransform: 'uppercase', 
                      padding: '2px 6px', 
                      borderRadius: '4px', 
                      backgroundColor: rec.type === 'Prescription' ? 'var(--accent-glow)' : 'var(--primary-glow)', 
                      color: rec.type === 'Prescription' ? 'var(--accent)' : 'var(--primary)' 
                    }}>
                      {rec.type}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PatientDashboard;
