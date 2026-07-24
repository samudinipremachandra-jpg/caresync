import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import Modal from '../components/Modal';
import StatusBadge from '../components/StatusBadge';
import { Calendar, Plus, Clock, AlertCircle, CheckCircle } from 'lucide-react';

const Appointments = () => {
  const { user, apiGet, apiPost, apiPut } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Modal Booking State
  const [isBookOpen, setIsBookOpen] = useState(false);
  const [selectedDocId, setSelectedDocId] = useState('');
  const [selectedPatId, setSelectedPatId] = useState('');
  const [bookingDate, setBookingDate] = useState('');
  const [bookingTime, setBookingTime] = useState('09:00');
  const [bookingReason, setBookingReason] = useState('');
  const [bookError, setBookError] = useState('');
  const [bookSuccess, setBookSuccess] = useState(false);

  const fetchData = async () => {
    try {
      const [apptList, docList] = await Promise.all([
        apiGet('/api/appointments'),
        apiGet('/api/doctors')
      ]);
      setAppointments(apptList);
      setDoctors(docList);

      if (user.role === 'admin') {
        const patList = await apiGet('/api/patients');
        setPatients(patList);
      }
    } catch (err) {
      setError('Failed to fetch records: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleBookAppointment = async (e) => {
    e.preventDefault();
    if (!selectedDocId || !bookingDate || !bookingTime || !bookingReason) {
      return setBookError('Please fill in all booking fields');
    }
    if (user.role === 'admin' && !selectedPatId) {
      return setBookError('Please select a patient profile');
    }
    setBookError('');
    setBookSuccess(false);

    const bookingPayload = {
      doctorId: selectedDocId,
      date: bookingDate,
      time: bookingTime,
      reason: bookingReason,
      ...(user.role === 'admin' ? { patientId: selectedPatId } : {})
    };

    try {
      await apiPost('/api/appointments', bookingPayload);
      setBookSuccess(true);
      setSelectedDocId('');
      setSelectedPatId('');
      setBookingDate('');
      setBookingReason('');
      
      // Refresh list
      const apptList = await apiGet('/api/appointments');
      setAppointments(apptList);

      setTimeout(() => {
        setIsBookOpen(false);
        setBookSuccess(false);
      }, 1500);
    } catch (err) {
      setBookError(err.message || 'Slot is already booked for this doctor.');
    }
  };

  const handleStatusChange = async (apptId, newStatus) => {
    try {
      await apiPut(`/api/appointments/${apptId}`, { status: newStatus });
      // Refresh list
      const apptList = await apiGet('/api/appointments');
      setAppointments(apptList);
    } catch (err) {
      alert('Failed to update status: ' + err.message);
    }
  };

  const timeSlots = ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '14:00', '14:30', '15:00', '15:30', '16:00'];

  return (
    <div>
      {/* App Header Frame */}
      <div className="app-header-frame">
        <h1 className="app-header-title">Consultations Scheduler</h1>
        <p className="app-header-subtitle">View medical bookings, patient records, and doctor calendars</p>
      </div>

      <div className="page-container">
        {error ? (
          <div className="glass-card" style={{ color: 'var(--danger)', padding: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <AlertCircle />
            <span>{error}</span>
          </div>
        ) : loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '200px' }}>
            <p style={{ color: 'var(--text-secondary)' }}>Loading schedule...</p>
          </div>
        ) : (
          <div className="glass-card">
            <div className="panel-header">
              <h3 className="panel-title">Hospital Appointment Calendar</h3>
              {user.role !== 'doctor' && (
                <button className="btn btn-primary btn-sm" style={{ gap: '6px' }} onClick={() => setIsBookOpen(true)}>
                  <Plus size={16} />
                  <span>Book Appointment</span>
                </button>
              )}
            </div>

            <div className="table-wrapper">
              <table className="custom-table">
                <thead>
                  <tr>
                    <th>Date / Time</th>
                    <th>{user.role === 'patient' ? 'Attending Doctor' : 'Patient'}</th>
                    <th>Specialty / Details</th>
                    <th>Consultation Reason</th>
                    <th>Status</th>
                    {user.role !== 'patient' && <th>Action</th>}
                  </tr>
                </thead>
                <tbody>
                  {appointments.length > 0 ? (
                    appointments.map(appt => (
                      <tr key={appt._id}>
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <Clock size={16} color="var(--primary)" />
                            <div>
                              <div style={{ fontWeight: 700, color: 'var(--text-primary)' }}>{appt.date}</div>
                              <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{appt.time}</div>
                            </div>
                          </div>
                        </td>
                        <td>
                          {user.role === 'patient' ? (
                            <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
                              {appt.doctor ? appt.doctor.name : 'Attending Staff'}
                            </div>
                          ) : (
                            <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
                              {appt.patient && appt.patient.user ? appt.patient.user.name : 'Unknown Patient'}
                            </div>
                          )}
                        </td>
                        <td>
                          {user.role === 'patient' ? (
                            <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--primary)', backgroundColor: 'var(--primary-glow)', padding: '2px 8px', borderRadius: '4px' }}>
                              {appt.doctor ? appt.doctor.specialty : 'General'}
                            </span>
                          ) : (
                            <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                              Age {appt.patient ? appt.patient.age : '--'} ({appt.patient ? appt.patient.gender : '--'})
                            </span>
                          )}
                        </td>
                        <td style={{ maxWidth: '240px', fontSize: '13px' }}>
                          <div style={{ fontWeight: 500 }}>{appt.reason}</div>
                          {appt.notes && <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '2px' }}>Note: {appt.notes}</div>}
                        </td>
                        <td>
                          <StatusBadge status={appt.status} />
                        </td>
                        {user.role !== 'patient' && (
                          <td>
                            {appt.status === 'Scheduled' ? (
                              <div style={{ display: 'flex', gap: '6px' }}>
                                <button className="btn btn-secondary btn-sm" style={{ padding: '4px 8px', fontSize: '11px' }} onClick={() => handleStatusChange(appt._id, 'Completed')}>
                                  Complete
                                </button>
                                <button className="btn btn-danger btn-sm" style={{ padding: '4px 8px', fontSize: '11px', backgroundColor: 'transparent', borderColor: 'var(--danger)', color: 'var(--danger)' }} onClick={() => handleStatusChange(appt._id, 'Cancelled')}>
                                  Cancel
                                </button>
                              </div>
                            ) : (
                              <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Archived</span>
                            )}
                          </td>
                        )}
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="6" style={{ textAlign: 'center', padding: '40px 0', color: 'var(--text-secondary)' }}>
                        No scheduled appointments on file.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Book Appointment Modal */}
      <Modal isOpen={isBookOpen} onClose={() => setIsBookOpen(false)} title="Schedule Medical Consultation">
        <form onSubmit={handleBookAppointment} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {bookError && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px', borderRadius: '8px', backgroundColor: 'var(--danger-glow)', border: '1px solid rgba(239, 68, 68, 0.2)', color: 'var(--danger)', fontSize: '12px' }}>
              <AlertCircle size={16} />
              <span>{bookError}</span>
            </div>
          )}
          
          {bookSuccess && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px', borderRadius: '8px', backgroundColor: 'var(--success-glow)', border: '1px solid rgba(52, 168, 83, 0.2)', color: 'var(--success)', fontSize: '12px' }}>
              <CheckCircle size={16} />
              <span>Appointment scheduled successfully!</span>
            </div>
          )}

          {user.role === 'admin' && (
            <div className="form-group">
              <label className="form-label">Select Patient</label>
              <select className="form-select" value={selectedPatId} onChange={e => setSelectedPatId(e.target.value)}>
                <option value="">-- Choose Patient Profile --</option>
                {patients.map(pat => (
                  <option key={pat._id} value={pat._id}>
                    {pat.user ? pat.user.name : 'Unknown'} (Age {pat.age})
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="form-group">
            <label className="form-label">Attending Doctor / Specialist</label>
            <select className="form-select" value={selectedDocId} onChange={e => setSelectedDocId(e.target.value)}>
              <option value="">-- Choose Doctor --</option>
              {doctors.map(doc => (
                <option key={doc._id} value={doc._id}>
                  {doc.name} ({doc.specialty})
                </option>
              ))}
            </select>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div className="form-group">
              <label className="form-label">Date</label>
              <input
                type="date"
                className="form-input"
                value={bookingDate}
                onChange={e => setBookingDate(e.target.value)}
                min={new Date().toISOString().split('T')[0]}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Time Slot</label>
              <select className="form-select" value={bookingTime} onChange={e => setBookingTime(e.target.value)}>
                {timeSlots.map(slot => (
                  <option key={slot} value={slot}>{slot}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Reason for Consultation</label>
            <textarea
              className="form-input"
              style={{ minHeight: '80px', fontFamily: 'inherit', resize: 'vertical' }}
              placeholder="Describe symptoms or reasons for follow-up..."
              value={bookingReason}
              onChange={e => setBookingReason(e.target.value)}
            />
          </div>

          <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', marginTop: '8px' }}>
            <button type="button" className="btn btn-secondary" onClick={() => setIsBookOpen(false)} disabled={bookSuccess}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={bookSuccess}>Confirm Booking</button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Appointments;
