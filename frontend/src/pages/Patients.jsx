import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import Modal from '../components/Modal';
import { Search, Edit, AlertCircle } from 'lucide-react';

const Patients = () => {
  const { apiGet, apiPut } = useAuth();
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [error, setError] = useState('');

  // Edit Modal States
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [newCondition, setNewCondition] = useState('');
  const [newDocId, setNewDocId] = useState('');
  const [editError, setEditError] = useState('');

  const fetchPatientsData = async () => {
    try {
      const [patList, docList] = await Promise.all([
        apiGet('/api/patients'),
        apiGet('/api/doctors')
      ]);
      setPatients(patList);
      setDoctors(docList);
    } catch (err) {
      setError('Unauthorized access or server error: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPatientsData();
  }, []);

  const openEditModal = (patient) => {
    setSelectedPatient(patient);
    setNewCondition(patient.currentCondition || '');
    setNewDocId(patient.assignedDoctor ? (patient.assignedDoctor._id || patient.assignedDoctor) : '');
    setIsEditOpen(true);
  };

  const handleUpdatePatient = async (e) => {
    e.preventDefault();
    if (!newCondition) {
      return setEditError('Please enter clinical status description');
    }
    setEditError('');

    try {
      await apiPut(`/api/patients/${selectedPatient._id}`, {
        currentCondition: newCondition,
        assignedDoctor: newDocId || null
      });

      setIsEditOpen(false);
      setSelectedPatient(null);
      await fetchPatientsData();
    } catch (err) {
      setEditError('Update failed: ' + err.message);
    }
  };

  const filteredPatients = patients.filter(pat => {
    const name = pat.user ? pat.user.name.toLowerCase() : '';
    const regId = pat.registrationNumber ? pat.registrationNumber.toLowerCase() : '';
    const query = searchQuery.toLowerCase();
    return name.includes(query) || regId.includes(query);
  });

  return (
    <div>
      {/* App Header Frame */}
      <div className="app-header-frame">
        <h1 className="app-header-title">Patients Registry</h1>
        <p className="app-header-subtitle">Manage patient allocations, conditions, and diagnostic indices</p>
      </div>

      <div className="page-container">
        {error ? (
          <div className="glass-card" style={{ color: 'var(--danger)', padding: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <AlertCircle />
            <span>{error}</span>
          </div>
        ) : loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '200px' }}>
            <p style={{ color: 'var(--text-secondary)' }}>Loading registry lists...</p>
          </div>
        ) : (
          <div className="glass-card">
            <div className="panel-header" style={{ flexWrap: 'wrap', gap: '16px' }}>
              <h3 className="panel-title">Active Patients Directory</h3>
              
              {/* Search Bar */}
              <div style={{ position: 'relative', width: '100%', maxWidth: '300px' }}>
                <Search size={16} color="var(--text-muted)" style={{ position: 'absolute', left: '12px', top: '12px' }} />
                <input
                  type="text"
                  className="form-input"
                  placeholder="Search by patient name..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  style={{ paddingLeft: '36px', width: '100%', paddingTop: '8px', paddingBottom: '8px', fontSize: '13px' }}
                />
              </div>
            </div>

            <div className="table-wrapper">
              <table className="custom-table">
                <thead>
                  <tr>
                    <th>Patient Name</th>
                    <th>Age / Gender</th>
                    <th>Allergies</th>
                    <th>Assigned Doctor</th>
                    <th>Current Condition</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredPatients.length > 0 ? (
                    filteredPatients.map(pat => (
                      <tr key={pat._id}>
                        <td style={{ fontWeight: 700, color: 'var(--text-primary)' }}>
                          {pat.user ? pat.user.name : 'Unknown'}
                        </td>
                        <td>{pat.age} yrs / {pat.gender}</td>
                        <td>
                          {pat.allergies && pat.allergies.length > 0 ? (
                            <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
                              {pat.allergies.map((all, i) => (
                                <span key={i} style={{ fontSize: '10px', color: 'var(--danger)', backgroundColor: 'var(--danger-glow)', padding: '2px 6px', borderRadius: '4px', fontWeight: 600 }}>
                                  {all}
                                </span>
                              ))}
                            </div>
                          ) : (
                            <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>None</span>
                          )}
                        </td>
                        <td>
                          {pat.assignedDoctor ? (
                            <div>
                              <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--primary)' }}>
                                {pat.assignedDoctor.name || 'Assigned'}
                              </div>
                              <div style={{ fontSize: '10px', color: 'var(--text-secondary)' }}>
                                {pat.assignedDoctor.specialty}
                              </div>
                            </div>
                          ) : (
                            <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Unassigned</span>
                          )}
                        </td>
                        <td>
                          <span style={{ fontSize: '12px', fontWeight: 500 }}>
                            {pat.currentCondition}
                          </span>
                        </td>
                        <td>
                          <button className="btn btn-secondary btn-sm" style={{ padding: '6px 12px', gap: '4px' }} onClick={() => openEditModal(pat)}>
                            <Edit size={12} /> Edit
                          </button>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="6" style={{ textAlign: 'center', padding: '30px', color: 'var(--text-secondary)' }}>
                        No patient records found matching query.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Edit Patient Condition & Doctor Assignment Modal */}
      {selectedPatient && (
        <Modal isOpen={isEditOpen} onClose={() => setIsEditOpen(false)} title={`Update Clinical Status: ${selectedPatient.user ? selectedPatient.user.name : ''}`}>
          <form onSubmit={handleUpdatePatient} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {editError && <div style={{ fontSize: '12px', color: 'var(--danger)' }}>{editError}</div>}

            <div className="form-group">
              <label className="form-label">Current Condition / Diagnosis Status</label>
              <input
                type="text"
                className="form-input"
                value={newCondition}
                onChange={(e) => setNewCondition(e.target.value)}
                placeholder="E.g., Stable, Recovering from fever"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Re-allocate Attending Physician</label>
              <select
                className="form-select"
                value={newDocId}
                onChange={(e) => setNewDocId(e.target.value)}
              >
                <option value="">-- Unassigned / General Practitioner --</option>
                {doctors.map(doc => (
                  <option key={doc._id} value={doc._id}>
                    {doc.name} ({doc.specialty})
                  </option>
                ))}
              </select>
            </div>

            <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', marginTop: '8px' }}>
              <button type="button" className="btn btn-secondary" onClick={() => setIsEditOpen(false)}>Cancel</button>
              <button type="submit" className="btn btn-primary">Save Changes</button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};

export default Patients;
