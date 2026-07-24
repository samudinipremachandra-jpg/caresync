import React, { useState, useEffect } from 'react';
import { Users, Calendar, AlertCircle, Eye, FileSpreadsheet, Stethoscope, CheckCircle, Activity, Heart, Droplet, Plus, Thermometer, Clock, Edit2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import StatusBadge from '../components/StatusBadge';
import Modal from '../components/Modal';

const DoctorDashboard = () => {
  const { user, apiGet, apiPost, apiPut } = useAuth();
  const [patients, setPatients] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  
  // Modal states
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [isPrescribeOpen, setIsPrescribeOpen] = useState(false);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  
  // Prescription Form State
  const [medName, setMedName] = useState('');
  const [medDosage, setMedDosage] = useState('');
  const [medFrequency, setMedFrequency] = useState('');
  const [medDuration, setMedDuration] = useState('');
  const [prescError, setPrescError] = useState('');
  const [prescSuccess, setPrescSuccess] = useState(false);
  const [records, setRecords] = useState([]);
  const [dischargeLoading, setDischargeLoading] = useState(false);

  // Vitals Form State
  const [isVitalsOpen, setIsVitalsOpen] = useState(false);
  const [vitalHeartRate, setVitalHeartRate] = useState('75');
  const [vitalSysBP, setVitalSysBP] = useState('120');
  const [vitalDiaBP, setVitalDiaBP] = useState('80');
  const [vitalOxygen, setVitalOxygen] = useState('98');
  const [vitalTemp, setVitalTemp] = useState('98.6');
  const [vitalCondition, setVitalCondition] = useState('');
  const [vitalsError, setVitalsError] = useState('');
  const [vitalsSuccess, setVitalsSuccess] = useState(false);

  // Clinic Day Rescheduling State
  const [editingApptId, setEditingApptId] = useState(null);
  const [rescheduleDate, setRescheduleDate] = useState('');
  const [rescheduleTime, setRescheduleTime] = useState('09:00');
  const [rescheduleError, setRescheduleError] = useState('');
  const [rescheduleSuccess, setRescheduleSuccess] = useState(false);

  // Follow-up consultation Booking State
  const [isNewFollowupOpen, setIsNewFollowupOpen] = useState(false);
  const [followupDate, setFollowupDate] = useState('');
  const [followupTime, setFollowupTime] = useState('09:00');
  const [followupReason, setFollowupReason] = useState('Routine Clinic Follow-up Check');

  // Fetch doctors dashboard metrics
  const fetchDashboardData = async () => {
    try {
      const [patList, aptList] = await Promise.all([
        apiGet('/api/patients'),
        apiGet('/api/appointments')
      ]);
      setPatients(patList);
      setAppointments(aptList);
    } catch (err) {
      setError('Error loading dashboard data: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchPatientRecords = async (patientId) => {
    try {
      const recs = await apiGet(`/api/patients/${patientId}/records`);
      setRecords(Array.isArray(recs) ? recs : []);
    } catch (err) {
      console.error('Failed to load patient records', err);
      setRecords([]);
    }
  };

  const openPatientDetails = (patient) => {
    console.log("openPatientDetails invoked with patient:", patient);
    if (!patient || !patient._id) {
      console.warn("Invalid or missing patient profile:", patient);
      return;
    }

    setSelectedPatient(patient);
    setIsDetailOpen(true);
    setIsVitalsOpen(false);
    setIsPrescribeOpen(false);
    setIsNewFollowupOpen(false);
    setEditingApptId(null);
    setVitalCondition(patient.currentCondition || '');
    setRecords([]); // Clear records from previous views to avoid stale data flash

    // Autofill vitals form with latest values if available
    const latest = patient.vitalsHistory && patient.vitalsHistory.length > 0
      ? patient.vitalsHistory[patient.vitalsHistory.length - 1]
      : null;
    if (latest) {
      setVitalHeartRate(String(latest.heartRate || ''));
      setVitalSysBP(String(latest.bloodPressureSystolic || ''));
      setVitalDiaBP(String(latest.bloodPressureDiastolic || ''));
      setVitalOxygen(String(latest.oxygenLevel || ''));
      setVitalTemp(String(latest.temperature || ''));
    }

    fetchPatientRecords(patient._id);
  };

  const handleCreatePrescription = async (e) => {
    e.preventDefault();
    if (!medName || !medDosage || !medFrequency || !medDuration) {
      return setPrescError('Please fill in all prescription fields');
    }
    setPrescError('');
    setPrescSuccess(false);

    const recordData = {
      type: 'Prescription',
      title: `Rx: ${medName} ${medDosage}`,
      details: {
        medications: [{
          name: medName,
          dosage: medDosage,
          frequency: medFrequency,
          duration: medDuration
        }]
      }
    };

    try {
      await apiPost(`/api/patients/${selectedPatient._id}/records`, recordData);
      setPrescSuccess(true);
      setMedName('');
      setMedDosage('');
      setMedFrequency('');
      setMedDuration('');
      
      // Refresh patient records list
      const recs = await apiGet(`/api/patients/${selectedPatient._id}/records`);
      setRecords(Array.isArray(recs) ? recs : []);
      
      setTimeout(() => {
        setIsPrescribeOpen(false);
        setPrescSuccess(false);
      }, 1500);
    } catch (err) {
      setPrescError('Failed to save prescription: ' + err.message);
    }
  };

  const handleDischargePatient = async () => {
    if (!selectedPatient || dischargeLoading) return;
    setDischargeLoading(true);
    try {
      const nextAdmissionStatus = !selectedPatient.isAdmitted;
      const updated = await apiPost(`/api/patients/${selectedPatient._id}/admission`, {
        isAdmitted: nextAdmissionStatus
      });
      
      setSelectedPatient(prev => ({
        ...prev,
        isAdmitted: updated.isAdmitted
      }));

      // Update patient object in local list
      setPatients(prev => prev.map(p => p._id === selectedPatient._id ? { ...p, isAdmitted: updated.isAdmitted } : p));
      
      alert(updated.isAdmitted ? 'Patient admitted successfully.' : 'Patient discharged successfully.');
    } catch (err) {
      alert('Failed to update patient admission status: ' + err.message);
    } finally {
      setDischargeLoading(false);
    }
  };

  // Record daily patient vitals
  const handleRecordVitals = async (e) => {
    e.preventDefault();
    if (!vitalHeartRate || !vitalSysBP || !vitalDiaBP || !vitalOxygen || !vitalTemp) {
      return setVitalsError('Please fill in all clinical indicators');
    }
    setVitalsError('');
    setVitalsSuccess(false);

    try {
      const updated = await apiPost(`/api/patients/${selectedPatient._id}/vitals`, {
        heartRate: Number(vitalHeartRate),
        bloodPressureSystolic: Number(vitalSysBP),
        bloodPressureDiastolic: Number(vitalDiaBP),
        oxygenLevel: Number(vitalOxygen),
        temperature: Number(vitalTemp),
        currentCondition: vitalCondition || selectedPatient.currentCondition
      });

      // Update active state in modal
      setSelectedPatient(prev => ({
        ...prev,
        vitalsHistory: updated.vitalsHistory,
        currentCondition: updated.currentCondition
      }));

      // Update patient roster list too
      setPatients(prev => prev.map(p => p._id === selectedPatient._id ? updated : p));
      setVitalsSuccess(true);

      setTimeout(() => {
        setIsVitalsOpen(false);
        setVitalsSuccess(false);
      }, 1500);
    } catch (err) {
      setVitalsError(err.message || 'Failed to register patient vitals');
    }
  };

  // Reschedule existing appointment date/time
  const handleRescheduleAppointment = async (apptId) => {
    if (!rescheduleDate || !rescheduleTime) {
      return setRescheduleError('Please select both date and time slot');
    }
    setRescheduleError('');
    setRescheduleSuccess(false);

    try {
      await apiPut(`/api/appointments/${apptId}`, {
        date: rescheduleDate,
        time: rescheduleTime
      });

      // Refresh global appointments state
      const aptList = await apiGet('/api/appointments');
      setAppointments(aptList);
      
      setRescheduleSuccess(true);
      setEditingApptId(null);
      
      setTimeout(() => {
        setRescheduleSuccess(false);
      }, 1500);
    } catch (err) {
      setRescheduleError(err.message || 'Slot conflict or update failure');
    }
  };

  // Create a new follow-up clinic consultation
  const handleCreateFollowup = async (e) => {
    e.preventDefault();
    if (!followupDate || !followupTime || !followupReason) {
      return alert('Please enter date, time, and reason');
    }
    try {
      await apiPost('/api/appointments', {
        patientId: selectedPatient._id,
        doctorId: user._id, // Logged in doctor
        date: followupDate,
        time: followupTime,
        reason: followupReason
      });
      
      // Refresh appointments
      const aptList = await apiGet('/api/appointments');
      setAppointments(aptList);
      
      setIsNewFollowupOpen(false);
      setFollowupDate('');
      setFollowupReason('Routine Clinic Follow-up Check');
      alert('Follow-up clinic consultation scheduled successfully!');
    } catch (err) {
      alert('Follow-up booking failed: ' + err.message);
    }
  };

  const handleUpdateApptStatus = async (apptId, status) => {
    try {
      await apiPut(`/api/appointments/${apptId}`, { status });
      // Refresh list
      const aptList = await apiGet('/api/appointments');
      setAppointments(aptList);
    } catch (err) {
      alert('Failed to update status: ' + err.message);
    }
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '200px' }}>
        <p style={{ color: 'var(--text-secondary)' }}>Loading doctor dashboard metrics...</p>
      </div>
    );
  }

  // Get today's appointments
  const today = new Date().toISOString().split('T')[0];
  const todayAppts = appointments.filter(apt => apt.date === today);

  // Vitals checking utility to trigger alerts
  const checkPatientAlerts = (vHistory = []) => {
    if (vHistory.length === 0) return false;
    const latest = vHistory[vHistory.length - 1];
    return (
      latest.heartRate > 100 || 
      latest.heartRate < 60 || 
      latest.bloodPressureSystolic >= 140 || 
      latest.oxygenLevel < 95 ||
      latest.temperature >= 100.4
    );
  };

  const alertPatientsCount = patients.filter(pat => checkPatientAlerts(pat.vitalsHistory)).length;

  const formatDateSafely = (dateStr) => {
    if (!dateStr) return 'N/A';
    const d = new Date(dateStr);
    return isNaN(d.getTime()) ? 'N/A' : d.toLocaleDateString();
  };
  
  // Filter active appointments for the selected patient in details modal
  const patientAppointments = selectedPatient
    ? appointments.filter(appt => appt.patient && (appt.patient._id === selectedPatient._id || appt.patient === selectedPatient._id))
    : [];

  const timeSlots = ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '14:00', '14:30', '15:00', '15:30', '16:00'];

  // Latest vitals parsing for modal
  const selectedLatestVitals = selectedPatient && selectedPatient.vitalsHistory && selectedPatient.vitalsHistory.length > 0
    ? selectedPatient.vitalsHistory[selectedPatient.vitalsHistory.length - 1]
    : { heartRate: 75, bloodPressureSystolic: 120, bloodPressureDiastolic: 80, oxygenLevel: 98, temperature: 98.6 };

  // Chart values helper for modal
  const tempValues = selectedPatient && selectedPatient.vitalsHistory && selectedPatient.vitalsHistory.length > 0
    ? selectedPatient.vitalsHistory.slice(-5).map(v => v.temperature)
    : [98.6];

  const generateModalChartPath = () => {
    const width = 400;
    const height = 100;
    const padding = 15;
    const chartMaxY = 104;
    const chartMinY = 96;
    
    // fallback if only 1 value
    const mockVals = tempValues.length > 1 ? tempValues : [98.6, 98.6];
    
    const points = mockVals.map((val, idx) => {
      const numericVal = typeof val === 'number' ? val : parseFloat(val) || 98.6;
      const x = padding + (idx * (width - 2 * padding) / (mockVals.length - 1));
      let y = height - padding - ((numericVal - chartMinY) * (height - 2 * padding) / (chartMaxY - chartMinY));
      if (isNaN(y)) y = 50; // Safety center fallback
      return { x, y };
    });

    const linePath = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
    return { linePath, points, mockVals };
  };

  const modalPaths = selectedPatient ? generateModalChartPath() : null;

  const completedToday = todayAppts.filter(a => a.status === 'Completed').length;
  const totalToday = todayAppts.length;
  const apptPercent = totalToday > 0 ? Math.round((completedToday / totalToday) * 100) : 0;

  return (
    <div>
      {/* Top Banner Stats */}
      <div className="vitals-grid">
        {/* Patients Roster Card */}
        <div className="glass-card vital-card vital-cyan" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', minHeight: '170px', padding: '20px 24px' }}>
          <div>
            <div className="vital-header" style={{ marginBottom: '8px' }}>
              <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-muted)' }}>Patients Roster</span>
              <div className="vital-icon-container" style={{ backgroundColor: 'var(--primary-glow)', color: 'var(--primary)' }}>
                <Users size={18} />
              </div>
            </div>
            <div className="vital-value-group" style={{ display: 'flex', alignItems: 'baseline', gap: '4px' }}>
              <span className="vital-value" style={{ fontSize: '34px', fontWeight: 800, color: '#0a2540' }}>{patients.length}</span>
              <span className="vital-unit" style={{ fontSize: '14px', color: 'var(--text-muted)', fontWeight: 600 }}>Active Cases</span>
            </div>
          </div>

          <div>
            <div style={{ height: '6px', backgroundColor: 'var(--bg-main)', borderRadius: '99px', overflow: 'hidden', margin: '10px 0' }}>
              <div style={{ width: `${Math.min((patients.length / 10) * 100, 100)}%`, height: '100%', background: 'linear-gradient(90deg, var(--primary), var(--info))', borderRadius: '99px' }} />
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: 'var(--text-secondary)', fontWeight: 500 }}>
              <span style={{ fontWeight: 700, color: 'var(--primary)' }}>Attending Ward</span>
              <span>Roster load</span>
            </div>
          </div>
        </div>

        {/* Scheduled Today Card */}
        <div className="glass-card vital-card vital-purple" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', minHeight: '170px', padding: '20px 24px' }}>
          <div>
            <div className="vital-header" style={{ marginBottom: '8px' }}>
              <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-muted)' }}>Scheduled Today</span>
              <div className="vital-icon-container" style={{ backgroundColor: 'var(--accent-glow)', color: 'var(--accent)' }}>
                <Calendar size={18} />
              </div>
            </div>
            <div className="vital-value-group" style={{ display: 'flex', alignItems: 'baseline', gap: '4px' }}>
              <span className="vital-value" style={{ fontSize: '34px', fontWeight: 800, color: '#0a2540' }}>{totalToday}</span>
              <span className="vital-unit" style={{ fontSize: '14px', color: 'var(--text-muted)', fontWeight: 600 }}>Consultations</span>
            </div>
          </div>

          <div>
            <div style={{ height: '6px', backgroundColor: 'var(--bg-main)', borderRadius: '99px', overflow: 'hidden', margin: '10px 0' }}>
              <div style={{ width: `${apptPercent || (totalToday > 0 ? 5 : 0)}%`, height: '100%', background: 'linear-gradient(90deg, var(--accent), #c084fc)', borderRadius: '99px', boxShadow: '0 0 6px rgba(139,92,246,0.3)' }} />
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: 'var(--text-secondary)', fontWeight: 500 }}>
              <span style={{ fontWeight: 700, color: 'var(--accent)' }}>{apptPercent}% Completed</span>
              <span>Pending: {totalToday - completedToday}</span>
            </div>
          </div>
        </div>

        {/* Clinical Vitals Alerts Card */}
        <div className="glass-card vital-card vital-red" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', minHeight: '170px', padding: '20px 24px' }}>
          <div>
            <div className="vital-header" style={{ marginBottom: '8px' }}>
              <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-muted)' }}>Clinical Vitals Alerts</span>
              <div className="vital-icon-container" style={{ backgroundColor: 'var(--danger-glow)', color: 'var(--danger)' }}>
                <AlertCircle size={18} />
              </div>
            </div>
            <div className="vital-value-group" style={{ display: 'flex', alignItems: 'baseline', gap: '4px' }}>
              <span className={`vital-value ${alertPatientsCount > 0 ? 'heartbeat-active vital-status-alert' : ''}`} style={{ fontSize: '34px', fontWeight: 800, color: alertPatientsCount > 0 ? 'var(--danger)' : '#0a2540' }}>{alertPatientsCount}</span>
              <span className="vital-unit" style={{ fontSize: '14px', color: 'var(--text-muted)', fontWeight: 600 }}>Telemetry Warnings</span>
            </div>
          </div>

          <div>
            <div style={{ height: '6px', backgroundColor: 'var(--bg-main)', borderRadius: '99px', overflow: 'hidden', margin: '10px 0' }}>
              <div 
                style={{ 
                  width: '100%', 
                  height: '100%', 
                  background: alertPatientsCount > 0 ? 'linear-gradient(90deg, var(--danger), #f87171)' : 'linear-gradient(90deg, var(--success), #34d399)', 
                  borderRadius: '99px',
                  boxShadow: alertPatientsCount > 0 ? '0 0 8px rgba(234,67,53,0.4)' : 'none'
                }} 
              />
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', fontWeight: 700, color: alertPatientsCount > 0 ? 'var(--danger)' : 'var(--success)' }}>
              <span>{alertPatientsCount > 0 ? 'Critical Vitals Detected' : 'All Vitals Normal'}</span>
              <span style={{ color: 'var(--text-muted)', fontWeight: 500 }}>System telemetry</span>
            </div>
          </div>
        </div>
      </div>

      <div className="dashboard-grid">
        {/* Left Column: Patient Roster table */}
        <div className="glass-card">
          <div className="panel-header" style={{ flexWrap: 'wrap', gap: '16px' }}>
            <h3 className="panel-title">Assigned Patients Status</h3>
            <input
              type="text"
              className="form-input"
              placeholder="Search by name or Reg ID..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{ paddingTop: '6px', paddingBottom: '6px', fontSize: '13px', width: '220px' }}
            />
          </div>

          <div className="table-wrapper">
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Patient</th>
                  <th>Age/Gender</th>
                  <th>Latest Vitals</th>
                  <th>Condition</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {patients
                  .filter(pat => {
                    const name = pat.user ? pat.user.name.toLowerCase() : '';
                    const regId = pat.registrationNumber ? pat.registrationNumber.toLowerCase() : '';
                    const query = searchQuery.toLowerCase();
                    return name.includes(query) || regId.includes(query);
                  })
                  .map(pat => {
                    const hasAlert = checkPatientAlerts(pat.vitalsHistory);
                    const latest = pat.vitalsHistory && pat.vitalsHistory.length > 0
                      ? pat.vitalsHistory[pat.vitalsHistory.length - 1]
                      : null;
                    
                    return (
                      <tr key={pat._id} className="patient-row-clickable" onClick={() => openPatientDetails(pat)}>
                        <td>
                          <div style={{ fontWeight: 600, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                            {hasAlert && <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: 'var(--danger)', boxShadow: '0 0 8px var(--danger)' }} />}
                            {pat.user ? pat.user.name : 'Unknown Patient'}
                          </div>
                        </td>
                        <td>{pat.age} yrs / {pat.gender}</td>
                        <td>
                          {latest ? (
                            <div className="patient-vitals-badge-grid">
                              <span className="vital-badge-small" style={{ color: latest.heartRate > 100 || latest.heartRate < 60 ? 'var(--danger)' : 'var(--success)' }}>
                                <Heart size={10} /> {latest.heartRate}
                              </span>
                              <span className="vital-badge-small" style={{ color: latest.bloodPressureSystolic >= 140 ? 'var(--danger)' : 'var(--success)' }}>
                                <Activity size={10} /> {latest.bloodPressureSystolic}/{latest.bloodPressureDiastolic}
                              </span>
                              <span className="vital-badge-small" style={{ color: latest.oxygenLevel < 95 ? 'var(--danger)' : 'var(--primary)' }}>
                                <Droplet size={10} /> {latest.oxygenLevel}%
                              </span>
                            </div>
                          ) : (
                            <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>No readings</span>
                          )}
                        </td>
                        <td>
                          <span style={{ fontSize: '12px', fontWeight: 500, color: hasAlert ? 'var(--danger)' : 'var(--text-secondary)' }}>
                            {pat.currentCondition}
                          </span>
                        </td>
                        <td>
                          <button 
                            className="btn btn-secondary btn-sm" 
                            style={{ 
                              padding: '6px 12px',
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '6px',
                              borderRadius: '6px',
                              backgroundColor: 'var(--primary-glow)',
                              color: 'var(--primary)',
                              border: '1px solid rgba(79, 70, 229, 0.15)',
                              fontWeight: 700,
                              fontSize: '11px',
                              cursor: 'pointer'
                            }}
                            onClick={(e) => {
                              e.stopPropagation();
                              openPatientDetails(pat);
                            }}
                          >
                            <Eye size={12} />
                            <span>View Details</span>
                          </button>
                        </td>
                      </tr>
                    );
                  })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right Column: Today's Appointments checklist */}
        <div className="glass-card">
          <div className="panel-header">
            <h3 className="panel-title">Today's Consultations</h3>
          </div>
          
          {todayAppts.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {todayAppts.map(apt => (
                <div key={apt._id} style={{ padding: '16px', backgroundColor: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-color)', borderRadius: '12px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontWeight: 700, fontSize: '13px', color: 'var(--primary)' }}>{apt.time}</span>
                    <StatusBadge status={apt.status} />
                  </div>
                  <div>
                    <h4 style={{ fontSize: '14px', fontWeight: 700 }}>
                      {apt.patient && apt.patient.user ? apt.patient.user.name : 'Unknown Patient'}
                    </h4>
                    <p style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Reason: {apt.reason}</p>
                  </div>
                  
                  {apt.status === 'Scheduled' && (
                    <div style={{ display: 'flex', gap: '8px', marginTop: '4px' }}>
                      <button className="btn btn-primary btn-sm" style={{ flex: 1, padding: '6px', fontSize: '11px' }} onClick={() => handleUpdateApptStatus(apt._id, 'Completed')}>
                        <CheckCircle size={12} /> Complete
                      </button>
                      <button className="btn btn-danger btn-sm" style={{ flex: 1, padding: '6px', fontSize: '11px', backgroundColor: 'transparent', borderColor: 'var(--danger)', color: 'var(--danger)' }} onClick={() => handleUpdateApptStatus(apt._id, 'Cancelled')}>
                        Cancel
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <p style={{ fontSize: '13px', color: 'var(--text-secondary)', textAlign: 'center', padding: '30px 0' }}>
              No consultations scheduled for today.
            </p>
          )}
        </div>
      </div>

      {/* Patient Detail Modal */}
      {selectedPatient && (
        <Modal 
          isOpen={isDetailOpen} 
          onClose={() => {
            setIsDetailOpen(false);
            setSelectedPatient(null);
            setIsPrescribeOpen(false);
            setIsVitalsOpen(false);
            setIsNewFollowupOpen(false);
          }} 
          title={`${selectedPatient.user ? selectedPatient.user.name : 'Patient'} Medical Registry Details`}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', maxHeight: '80vh', overflowY: 'auto', paddingRight: '8px' }}>
            
            {/* Demographic Parameters & Bed occupancy controls */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', borderBottom: '1px solid var(--border-color)', paddingBottom: '16px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', fontSize: '13px' }}>
                <div><span style={{ color: 'var(--text-muted)' }}>Age:</span> <strong style={{ color: 'var(--text-primary)' }}>{selectedPatient.age} yrs</strong></div>
                <div><span style={{ color: 'var(--text-muted)' }}>Gender:</span> <strong style={{ color: 'var(--text-primary)' }}>{selectedPatient.gender}</strong></div>
                <div><span style={{ color: 'var(--text-muted)' }}>Blood Type:</span> <strong style={{ color: 'var(--text-primary)' }}>{selectedPatient.bloodType}</strong></div>
                <div><span style={{ color: 'var(--text-muted)' }}>Current Status:</span> <strong style={{ color: 'var(--primary)' }}>{selectedPatient.currentCondition}</strong></div>
                <div style={{ gridColumn: 'span 2' }}><span style={{ color: 'var(--text-muted)' }}>Bed Occupancy:</span> <strong style={{ color: selectedPatient.isAdmitted ? 'var(--success)' : 'var(--text-muted)' }}>{selectedPatient.isAdmitted ? 'Admitted' : 'Outpatient (Discharged)'}</strong></div>
              </div>
              
              <div style={{ display: 'flex', gap: '10px' }}>
                <button 
                  className="btn" 
                  style={{ 
                    padding: '8px 16px', 
                    fontSize: '12px', 
                    fontWeight: 700, 
                    display: 'inline-flex', 
                    alignItems: 'center', 
                    gap: '6px',
                    borderRadius: '8px',
                    backgroundColor: selectedPatient.isAdmitted ? 'var(--danger)' : 'var(--success)',
                    color: '#ffffff',
                    border: 'none',
                    cursor: 'pointer',
                    opacity: dischargeLoading ? 0.7 : 1
                  }}
                  disabled={dischargeLoading}
                  onClick={handleDischargePatient}
                >
                  <Activity size={14} />
                  <span>{dischargeLoading ? 'Updating Bed Status...' : (selectedPatient.isAdmitted ? 'Discharge Patient' : 'Admit Patient')}</span>
                </button>
              </div>
            </div>

            {/* Vitals Telemetry (Doctor Views Patient Data) */}
            <div>
              <h4 style={{ fontSize: '14px', fontWeight: 700, marginBottom: '8px', color: 'var(--text-secondary)' }}>Live Telemetry Vitals</h4>
              
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '10px', backgroundColor: '#f8fafc', padding: '12px', border: '1px solid var(--border-color)', borderRadius: '8px', fontSize: '12px', marginBottom: '12px' }}>
                <div style={{ textAlign: 'center' }}>
                  <Heart size={14} color="var(--danger)" style={{ marginBottom: '2px' }} />
                  <span style={{ color: 'var(--text-muted)', display: 'block', fontSize: '9px' }}>Heart Rate</span>
                  <strong>{selectedLatestVitals.heartRate} bpm</strong>
                </div>
                <div style={{ textAlign: 'center' }}>
                  <Activity size={14} color="var(--success)" style={{ marginBottom: '2px' }} />
                  <span style={{ color: 'var(--text-muted)', display: 'block', fontSize: '9px' }}>Pressure</span>
                  <strong>{selectedLatestVitals.bloodPressureSystolic}/{selectedLatestVitals.bloodPressureDiastolic}</strong>
                </div>
                <div style={{ textAlign: 'center' }}>
                  <Droplet size={14} color="var(--primary)" style={{ marginBottom: '2px' }} />
                  <span style={{ color: 'var(--text-muted)', display: 'block', fontSize: '9px' }}>Oxygen Sat</span>
                  <strong>{selectedLatestVitals.oxygenLevel}%</strong>
                </div>
                <div style={{ textAlign: 'center' }}>
                  <Thermometer size={14} color="var(--accent)" style={{ marginBottom: '2px' }} />
                  <span style={{ color: 'var(--text-muted)', display: 'block', fontSize: '9px' }}>Body Temp</span>
                  <strong>{selectedLatestVitals.temperature}°F</strong>
                </div>
              </div>

              {/* Sparkline temperature trend logs */}
              {tempValues.length > 0 && modalPaths && (
                <div style={{ border: '1px solid var(--border-color)', borderRadius: '8px', padding: '10px', backgroundColor: '#ffffff' }}>
                  <span style={{ fontSize: '10px', color: 'var(--text-muted)', display: 'block', marginBottom: '6px' }}>Temperature Trend (last 5 logs)</span>
                  <svg viewBox="0 0 400 100" style={{ width: '100%', height: '60px' }}>
                    <path d={modalPaths.linePath} fill="none" stroke="var(--primary)" strokeWidth="2.5" />
                    {modalPaths.points.map((p, idx) => (
                      <g key={idx}>
                        <circle cx={p.x} cy={p.y} r="3" fill="#ffffff" stroke="var(--primary)" strokeWidth="2" />
                        <text x={p.x} y={p.y - 8} textAnchor="middle" fontSize="8" fill="var(--text-primary)">
                          {modalPaths.mockVals[idx]}°
                        </text>
                      </g>
                    ))}
                  </svg>
                </div>
              )}
            </div>

            {/* Record Vitals Panel (Doctor Updates Patient Parameters) */}
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                <h4 style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text-secondary)' }}>Record New Telemetry Vitals</h4>
                <button className="btn btn-secondary btn-sm" style={{ padding: '4px 8px', fontSize: '11px' }} onClick={() => setIsVitalsOpen(!isVitalsOpen)}>
                  {isVitalsOpen ? 'Hide form' : 'Update Vitals'}
                </button>
              </div>

              {isVitalsOpen && (
                <form onSubmit={handleRecordVitals} style={{ padding: '16px', border: '1px solid var(--border-color)', borderRadius: '12px', backgroundColor: '#f8fafc', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  <h5 style={{ fontSize: '12px', fontWeight: 700, color: 'var(--primary)' }}>Record Current Health Indicators</h5>
                  
                  {vitalsError && <div style={{ fontSize: '11px', color: 'var(--danger)' }}>{vitalsError}</div>}
                  {vitalsSuccess && <div style={{ fontSize: '11px', color: 'var(--success)' }}>Vitals registered successfully!</div>}

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '8px' }}>
                    <div className="form-group" style={{ marginBottom: 0 }}>
                      <label className="form-label" style={{ fontSize: '10px' }}>Heart Rate (bpm)</label>
                      <input type="number" className="form-input" style={{ padding: '8px' }} value={vitalHeartRate} onChange={e => setVitalHeartRate(e.target.value)} />
                    </div>
                    <div className="form-group" style={{ marginBottom: 0 }}>
                      <label className="form-label" style={{ fontSize: '10px' }}>Systolic (mmHg)</label>
                      <input type="number" className="form-input" style={{ padding: '8px' }} value={vitalSysBP} onChange={e => setVitalSysBP(e.target.value)} />
                    </div>
                    <div className="form-group" style={{ marginBottom: 0 }}>
                      <label className="form-label" style={{ fontSize: '10px' }}>Diastolic (mmHg)</label>
                      <input type="number" className="form-input" style={{ padding: '8px' }} value={vitalDiaBP} onChange={e => setVitalDiaBP(e.target.value)} />
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                    <div className="form-group" style={{ marginBottom: 0 }}>
                      <label className="form-label" style={{ fontSize: '10px' }}>Oxygen Sat (%)</label>
                      <input type="number" className="form-input" style={{ padding: '8px' }} value={vitalOxygen} onChange={e => setVitalOxygen(e.target.value)} />
                    </div>
                    <div className="form-group" style={{ marginBottom: 0 }}>
                      <label className="form-label" style={{ fontSize: '10px' }}>Temperature (°F)</label>
                      <input type="number" step="0.1" className="form-input" style={{ padding: '8px' }} value={vitalTemp} onChange={e => setVitalTemp(e.target.value)} />
                    </div>
                  </div>

                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label" style={{ fontSize: '10px' }}>Current Condition Diagnosis</label>
                    <input type="text" className="form-input" style={{ padding: '8px' }} placeholder="e.g. Recovering, Stable" value={vitalCondition} onChange={e => setVitalCondition(e.target.value)} />
                  </div>

                  <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end', marginTop: '4px' }}>
                    <button type="button" className="btn btn-secondary btn-sm" style={{ padding: '6px 12px' }} onClick={() => setIsVitalsOpen(false)}>Cancel</button>
                    <button type="submit" className="btn btn-primary btn-sm" style={{ padding: '6px 12px' }}>Save Vitals</button>
                  </div>
                </form>
              )}
            </div>

            {/* Clinic Consultations Dates & Reschedule Actions */}
            <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '16px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                <h4 style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text-secondary)' }}>Clinic Consultations / Day Schedule</h4>
                <button className="btn btn-secondary btn-sm" style={{ padding: '4px 8px', fontSize: '11px', gap: '4px' }} onClick={() => setIsNewFollowupOpen(!isNewFollowupOpen)}>
                  <Plus size={12} /> Schedule Day
                </button>
              </div>

              {isNewFollowupOpen && (
                <form onSubmit={handleCreateFollowup} style={{ padding: '16px', border: '1px solid var(--border-color)', borderRadius: '12px', backgroundColor: '#f8fafc', marginBottom: '12px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  <h5 style={{ fontSize: '11px', fontWeight: 700, color: 'var(--primary)' }}>Schedule Follow-up Consultation</h5>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                    <div className="form-group" style={{ marginBottom: 0 }}>
                      <label className="form-label" style={{ fontSize: '9px' }}>Clinic Date</label>
                      <input type="date" className="form-input" style={{ padding: '6px' }} value={followupDate} onChange={e => setFollowupDate(e.target.value)} required />
                    </div>
                    <div className="form-group" style={{ marginBottom: 0 }}>
                      <label className="form-label" style={{ fontSize: '9px' }}>Time Slot</label>
                      <select className="form-select" style={{ padding: '6px' }} value={followupTime} onChange={e => setFollowupTime(e.target.value)}>
                        {timeSlots.map(slot => (
                          <option key={slot} value={slot}>{slot}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label" style={{ fontSize: '9px' }}>Follow-up Diagnosis Reason</label>
                    <input type="text" className="form-input" style={{ padding: '6px' }} value={followupReason} onChange={e => setFollowupReason(e.target.value)} required />
                  </div>
                  <div style={{ display: 'flex', gap: '6px', justifyContent: 'flex-end', marginTop: '4px' }}>
                    <button type="button" className="btn btn-secondary btn-sm" style={{ padding: '4px 8px', fontSize: '10px' }} onClick={() => setIsNewFollowupOpen(false)}>Cancel</button>
                    <button type="submit" className="btn btn-primary btn-sm" style={{ padding: '4px 8px', fontSize: '10px' }}>Book Appointment</button>
                  </div>
                </form>
              )}

              {rescheduleError && <div style={{ fontSize: '11px', color: 'var(--danger)', marginBottom: '8px' }}>{rescheduleError}</div>}
              {rescheduleSuccess && <div style={{ fontSize: '11px', color: 'var(--success)', marginBottom: '8px' }}>Clinic schedule updated successfully!</div>}

              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '180px', overflowY: 'auto' }}>
                {patientAppointments.length > 0 ? (
                  patientAppointments.map(appt => (
                    <div key={appt._id} style={{ padding: '12px', border: '1px solid var(--border-color)', borderRadius: '8px', fontSize: '12px', backgroundColor: '#ffffff' }}>
                      {editingApptId === appt._id ? (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                          <span style={{ fontWeight: 700, color: 'var(--primary)' }}>Reschedule Day</span>
                          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                            <input type="date" className="form-input" style={{ padding: '6px' }} value={rescheduleDate} onChange={e => setRescheduleDate(e.target.value)} required />
                            <select className="form-select" style={{ padding: '6px' }} value={rescheduleTime} onChange={e => setRescheduleTime(e.target.value)}>
                              {timeSlots.map(slot => (
                                <option key={slot} value={slot}>{slot}</option>
                              ))}
                            </select>
                          </div>
                          <div style={{ display: 'flex', gap: '6px', justifyContent: 'flex-end' }}>
                            <button type="button" className="btn btn-secondary btn-sm" style={{ padding: '4px 8px', fontSize: '10px' }} onClick={() => setEditingApptId(null)}>Cancel</button>
                            <button type="button" className="btn btn-primary btn-sm" style={{ padding: '4px 8px', fontSize: '10px' }} onClick={() => handleRescheduleAppointment(appt._id)}>Reschedule</button>
                          </div>
                        </div>
                      ) : (
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                              <Clock size={12} color="var(--primary)" />
                              <strong style={{ color: '#0a2540' }}>{appt.date}</strong>
                              <span style={{ color: 'var(--text-muted)' }}>at {appt.time}</span>
                            </div>
                            <div style={{ color: 'var(--text-secondary)', fontSize: '11px', marginTop: '2px' }}>Reason: {appt.reason}</div>
                          </div>
                          
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <StatusBadge status={appt.status} />
                            {appt.status === 'Scheduled' && (
                              <button 
                                className="btn btn-secondary btn-sm" 
                                style={{ padding: '4px', borderRadius: '4px' }}
                                title="Reschedule Clinic Day"
                                onClick={() => {
                                  setEditingApptId(appt._id);
                                  setRescheduleDate(appt.date);
                                  setRescheduleTime(appt.time);
                                  setRescheduleError('');
                                }}
                              >
                                <Edit2 size={12} />
                              </button>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  ))
                ) : (
                  <p style={{ fontSize: '11px', color: 'var(--text-muted)' }}>No consultations scheduled on file.</p>
                )}
              </div>
            </div>

            {/* Allergies / Flags */}
            <div>
              <h4 style={{ fontSize: '14px', fontWeight: 700, marginBottom: '8px', color: 'var(--text-secondary)' }}>Allergies & Clinical Warnings</h4>
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                {selectedPatient.allergies && selectedPatient.allergies.length > 0 ? (
                  selectedPatient.allergies.map((all, i) => (
                    <span key={i} style={{ fontSize: '11px', color: 'var(--danger)', backgroundColor: 'var(--danger-glow)', border: '1px solid rgba(239, 68, 68, 0.2)', padding: '2px 8px', borderRadius: '4px', fontWeight: 600 }}>
                      {all}
                    </span>
                  ))
                ) : (
                  <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>No known allergies</span>
                )}
              </div>
            </div>

            {/* Prescriptions & Clinical Documents Locker */}
            <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '16px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                <h4 style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text-secondary)' }}>Prescriptions Slip Record</h4>
                <button className="btn btn-primary btn-sm" style={{ padding: '4px 10px', gap: '4px' }} onClick={() => setIsPrescribeOpen(true)}>
                  <Plus size={14} /> New Prescription
                </button>
              </div>

              {isPrescribeOpen && (
                <form onSubmit={handleCreatePrescription} style={{ padding: '16px', border: '1px solid var(--border-color)', borderRadius: '12px', backgroundColor: '#f8fafc', marginBottom: '16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  <h5 style={{ fontSize: '12px', fontWeight: 700, color: 'var(--primary)' }}>Create Prescription</h5>
                  
                  {prescError && <div style={{ fontSize: '11px', color: 'var(--danger)' }}>{prescError}</div>}
                  {prescSuccess && <div style={{ fontSize: '11px', color: 'var(--success)' }}>Prescription issued successfully!</div>}

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                    <div className="form-group" style={{ marginBottom: 0 }}>
                      <label className="form-label" style={{ fontSize: '10px' }}>Medication</label>
                      <input type="text" className="form-input" style={{ padding: '8px' }} placeholder="Lisinopril" value={medName} onChange={e => setMedName(e.target.value)} />
                    </div>
                    <div className="form-group" style={{ marginBottom: 0 }}>
                      <label className="form-label" style={{ fontSize: '10px' }}>Dosage</label>
                      <input type="text" className="form-input" style={{ padding: '8px' }} placeholder="10mg" value={medDosage} onChange={e => setMedDosage(e.target.value)} />
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                    <div className="form-group" style={{ marginBottom: 0 }}>
                      <label className="form-label" style={{ fontSize: '10px' }}>Frequency</label>
                      <input type="text" className="form-input" style={{ padding: '8px' }} placeholder="Once daily" value={medFrequency} onChange={e => setMedFrequency(e.target.value)} />
                    </div>
                    <div className="form-group" style={{ marginBottom: 0 }}>
                      <label className="form-label" style={{ fontSize: '10px' }}>Duration</label>
                      <input type="text" className="form-input" style={{ padding: '8px' }} placeholder="90 days" value={medDuration} onChange={e => setMedDuration(e.target.value)} />
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end', marginTop: '4px' }}>
                    <button type="button" className="btn btn-secondary btn-sm" style={{ padding: '6px 12px' }} onClick={() => setIsPrescribeOpen(false)}>Cancel</button>
                    <button type="submit" className="btn btn-primary btn-sm" style={{ padding: '6px 12px' }}>Save Rx</button>
                  </div>
                </form>
              )}

              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', maxHeight: '180px', overflowY: 'auto' }}>
                {records.length > 0 ? (
                  records.map((rec) => (
                    <div key={rec._id} style={{ padding: '10px', border: '1px solid var(--border-color)', borderRadius: '8px', fontSize: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#ffffff' }}>
                      <div>
                        <div style={{ fontWeight: 600 }}>{rec.title}</div>
                        <div style={{ color: 'var(--text-muted)', fontSize: '10px' }}>
                          Issued: {formatDateSafely(rec.date)}
                        </div>
                      </div>
                      <span style={{ fontSize: '10px', textTransform: 'uppercase', padding: '2px 6px', borderRadius: '4px', backgroundColor: rec.type === 'Prescription' ? 'var(--accent-glow)' : 'var(--primary-glow)', color: rec.type === 'Prescription' ? 'var(--accent)' : 'var(--primary)' }}>
                        {rec.type}
                      </span>
                    </div>
                  ))
                ) : (
                  <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>No medical files on record.</p>
                )}
              </div>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};

export default DoctorDashboard;
