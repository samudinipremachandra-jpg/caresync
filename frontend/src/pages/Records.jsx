import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import StatusBadge from '../components/StatusBadge';
import { FileText, Pill, FileSpreadsheet, CreditCard, Calendar, ShieldAlert } from 'lucide-react';

const Records = () => {
  const { user, apiGet, apiPost } = useAuth();
  const [records, setRecords] = useState([]);
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('Prescription');

  // For Admin/Doctor who need to choose a patient to see records:
  const [selectedPatId, setSelectedPatId] = useState('');

  const fetchRecordsData = async () => {
    try {
      if (user.role === 'patient') {
        const recList = await apiGet(`/api/patients/${user.patientId}/records`);
        setRecords(recList);
      } else {
        const patList = await apiGet('/api/patients');
        setPatients(patList);
        // Default to first patient if exists
        if (patList.length > 0) {
          setSelectedPatId(patList[0]._id);
          const recList = await apiGet(`/api/patients/${patList[0]._id}/records`);
          setRecords(recList);
        }
      }
    } catch (err) {
      setError('Error loading records repository: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRecordsData();
  }, [user.role, user.patientId]);

  const handlePatientSelectChange = async (patId) => {
    if (!patId) return;
    setSelectedPatId(patId);
    setLoading(true);
    try {
      const recList = await apiGet(`/api/patients/${patId}/records`);
      setRecords(recList);
    } catch (err) {
      setError('Failed to fetch records: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  // Pay invoice simulation
  const handlePayInvoice = async (record) => {
    const updatedDetails = {
      ...record.details,
      status: 'Paid'
    };

    try {
      const targetId = user.role === 'patient' ? user.patientId : selectedPatId;
      await apiPost(`/api/patients/${targetId}/records`, {
        type: 'Invoice',
        title: record.title + ' (Paid)',
        details: updatedDetails
      });
      
      // Refresh list
      const recList = await apiGet(`/api/patients/${targetId}/records`);
      setRecords(recList);
    } catch (err) {
      alert('Payment processing failed: ' + err.message);
    }
  };

  const filteredRecords = records.filter(rec => rec.type === activeTab);

  return (
    <div>
      {/* App Header Frame */}
      <div className="app-header-frame">
        <h1 className="app-header-title">Clinical Document Locker</h1>
        <p className="app-header-subtitle">View and print prescription slips, diagnostics reports, and billing ledgers</p>
      </div>

      <div className="page-container">
        {error && (
          <div className="glass-card" style={{ color: 'var(--danger)', padding: '20px', display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '20px' }}>
            <ShieldAlert />
            <span>{error}</span>
          </div>
        )}

        {/* Clinician/Admin Patient Selector Header */}
        {user.role !== 'patient' && patients.length > 0 && (
          <div className="glass-card" style={{ marginBottom: '24px', padding: '16px 24px', display: 'flex', alignItems: 'center', gap: '16px', flexWrap: 'wrap' }}>
            <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-secondary)' }}>Select Patient Record:</span>
            <select 
              className="form-select" 
              style={{ minWidth: '220px', padding: '8px 12px' }}
              value={selectedPatId}
              onChange={e => handlePatientSelectChange(e.target.value)}
            >
              {patients.map(pat => (
                <option key={pat._id} value={pat._id}>
                  {pat.user ? pat.user.name : 'Unknown'} (Age {pat.age})
                </option>
              ))}
            </select>
          </div>
        )}

        <div className="glass-card" style={{ padding: '0px', overflow: 'hidden' }}>
          {/* Tab header buttons */}
          <div style={{ display: 'flex', borderBottom: '1px solid var(--border-color)', backgroundColor: 'rgba(0,0,0,0.01)' }}>
            {[
              { type: 'Prescription', label: 'Prescriptions', icon: <Pill size={16} /> },
              { type: 'LabReport', label: 'Lab Reports', icon: <FileSpreadsheet size={16} /> },
              { type: 'Invoice', label: 'Billing Invoices', icon: <CreditCard size={16} /> }
            ].map(tab => (
              <button
                key={tab.type}
                onClick={() => setActiveTab(tab.type)}
                style={{
                  flex: 1,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                  padding: '16px',
                  background: 'none',
                  border: 'none',
                  borderBottom: activeTab === tab.type ? '3px solid var(--primary)' : '3px solid transparent',
                  color: activeTab === tab.type ? 'var(--primary)' : 'var(--text-secondary)',
                  fontWeight: 600,
                  fontSize: '14px',
                  cursor: 'pointer',
                  transition: 'all var(--transition-fast)'
                }}
              >
                {tab.icon}
                <span>{tab.label}</span>
              </button>
            ))}
          </div>

          {/* Tab details list */}
          <div style={{ padding: '24px' }}>
            {loading ? (
              <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '120px' }}>
                <p style={{ color: 'var(--text-secondary)' }}>Retrieving clinical files...</p>
              </div>
            ) : filteredRecords.length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                {filteredRecords.map(rec => (
                  <div 
                    key={rec._id} 
                    className="glass-card" 
                    style={{ 
                      margin: 0, 
                      display: 'flex', 
                      flexDirection: 'column', 
                      gap: '16px', 
                      borderColor: '#e2e8f0',
                      backgroundColor: '#f8fafc'
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '12px' }}>
                      <div>
                        <span style={{ fontSize: '11px', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '4px', marginBottom: '4px' }}>
                          <Calendar size={12} />
                          <span>{new Date(rec.date).toLocaleDateString('en-US', { weekday: 'short', year: 'numeric', month: 'long', day: 'numeric' })}</span>
                        </span>
                        <h4 style={{ fontSize: '16px', fontWeight: 700, color: '#0a2540' }}>{rec.title}</h4>
                      </div>
                      <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                        Issued by: <strong style={{ color: '#0a2540' }}>{rec.doctor ? rec.doctor.name : 'Attending Staff'}</strong>
                      </span>
                    </div>

                    {/* Render based on Record Type */}
                    {rec.type === 'Prescription' && rec.details.medications && (
                      <div style={{ padding: '16px', backgroundColor: '#ffffff', border: '1px solid var(--border-color)', borderRadius: '8px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        <span style={{ fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', color: 'var(--primary)', letterSpacing: '0.5px' }}>
                          Rx Details / Dosage
                        </span>
                        {rec.details.medications.map((med, i) => (
                          <div key={i} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px' }}>
                            <span><strong>{med.name}</strong> • {med.dosage}</span>
                            <span style={{ color: 'var(--text-secondary)' }}>{med.frequency} (Take for {med.duration})</span>
                          </div>
                        ))}
                      </div>
                    )}

                    {rec.type === 'LabReport' && (
                      <div style={{ padding: '16px', backgroundColor: '#ffffff', border: '1px solid var(--border-color)', borderRadius: '8px', fontSize: '13px' }}>
                        <span style={{ display: 'block', fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', color: 'var(--primary)', letterSpacing: '0.5px', marginBottom: '8px' }}>
                          Diagnostic Assessment
                        </span>
                        <p style={{ color: 'var(--text-secondary)', lineHeight: 1.6 }}>{rec.details.description}</p>
                      </div>
                    )}

                    {rec.type === 'Invoice' && (
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#ffffff', padding: '16px', border: '1px solid var(--border-color)', borderRadius: '8px', flexWrap: 'wrap', gap: '16px' }}>
                        <div>
                          <span style={{ fontSize: '11px', color: 'var(--text-muted)', display: 'block' }}>ACCOUNT DUE</span>
                          <span style={{ fontSize: '20px', fontWeight: 800, color: 'var(--primary)' }}>${rec.details.amount.toFixed(2)} USD</span>
                        </div>
                        
                        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                          <StatusBadge status={rec.details.status} />
                          
                          {rec.details.status === 'Unpaid' && (
                            <button className="btn btn-primary btn-sm" onClick={() => handlePayInvoice(rec)}>
                              Pay Invoice
                            </button>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div style={{ textAlign: 'center', padding: '40px 0' }}>
                <FileText size={48} color="var(--border-color)" style={{ marginBottom: '12px', margin: '0 auto 12px auto' }} />
                <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>
                  No {activeTab.toLowerCase()} files present on this patient record.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Records;
