import React, { useState, useEffect } from 'react';
import { DollarSign, Landmark, Plus, RefreshCw, AlertTriangle, Building, CreditCard, CheckCircle, FileText } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import StatusBadge from '../components/StatusBadge';
import Modal from '../components/Modal';

const AdminDashboard = () => {
  const { apiGet, apiPost, apiPut } = useAuth();
  const [patients, setPatients] = useState([]);
  const [records, setRecords] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Hospital occupancy details (Local State mock-tracked)
  const [occupancy, setOccupancy] = useState({
    icu: { current: 7, max: 10 },
    cardiology: { current: 11, max: 15 },
    pediatrics: { current: 8, max: 12 },
    general: { current: 15, max: 20 }
  });

  // Modal Invoice State
  const [isInvoiceOpen, setIsInvoiceOpen] = useState(false);
  const [selectedPatientId, setSelectedPatientId] = useState('');
  const [billTitle, setBillTitle] = useState('');
  const [billAmount, setBillAmount] = useState('');
  const [billError, setBillError] = useState('');

  const fetchAdminData = async () => {
    try {
      const [patList, aptList] = await Promise.all([
        apiGet('/api/patients'),
        apiGet('/api/appointments')
      ]);
      setPatients(patList);
      setAppointments(aptList);

      // Extract invoices (since records doesn't have a direct /api/records endpoint, we gather them by querying each patient's records or seeding them)
      // For simplicity, we can fetch records of the seeded patients.
      const invoicePromises = patList.map(pat => apiGet(`/api/patients/${pat._id}/records`));
      const allRecordsArray = await Promise.all(invoicePromises);
      const collapsedRecords = allRecordsArray.flat().filter(r => r.type === 'Invoice');
      setRecords(collapsedRecords);

    } catch (err) {
      setError('Failed to fetch hospital metrics: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, []);

  const handleCreateInvoice = async (e) => {
    e.preventDefault();
    if (!selectedPatientId || !billTitle || !billAmount) {
      return setBillError('Please fill in all invoice details');
    }
    setBillError('');

    const invoiceData = {
      type: 'Invoice',
      title: billTitle,
      details: {
        amount: parseFloat(billAmount),
        status: 'Unpaid'
      }
    };

    try {
      await apiPost(`/api/patients/${selectedPatientId}/records`, invoiceData);
      setBillTitle('');
      setBillAmount('');
      setSelectedPatientId('');
      setIsInvoiceOpen(false);
      
      // Refresh details
      await fetchAdminData();
    } catch (err) {
      setBillError('Failed to issue invoice: ' + err.message);
    }
  };

  const handleMarkAsPaid = async (record) => {
    // Record update
    const updatedDetails = {
      ...record.details,
      status: 'Paid'
    };

    try {
      // In Mongoose / local fallback, records update can be triggered by recreating or editing it.
      // For the seeder/records schema, we update details via update endpoint
      await apiPost(`/api/patients/${record.patient}/records`, {
        type: 'Invoice',
        title: record.title + ' (Paid)',
        details: updatedDetails
      });
      // Refresh ledger
      await fetchAdminData();
    } catch (err) {
      alert('Failed to update invoice: ' + err.message);
    }
  };

  // Adjust beds occupancy mock values
  const adjustOccupancy = (dept, type) => {
    setOccupancy(prev => {
      const deptData = { ...prev[dept] };
      if (type === 'add' && deptData.current < deptData.max) {
        deptData.current += 1;
      } else if (type === 'sub' && deptData.current > 0) {
        deptData.current -= 1;
      }
      return { ...prev, [dept]: deptData };
    });
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '200px' }}>
        <p style={{ color: 'var(--text-secondary)' }}>Loading hospital dashboard metrics...</p>
      </div>
    );
  }

  // Calc billing totals
  const totalBilled = records.reduce((sum, r) => sum + (r.details.amount || 0), 0);
  const totalCollected = records
    .filter(r => r.details.status === 'Paid')
    .reduce((sum, r) => sum + (r.details.amount || 0), 0);
  
  const unpaidInvoices = records.filter(r => r.details.status === 'Unpaid');

  // Calc total hospital occupancy
  const totalCurrentBeds = Object.values(occupancy).reduce((sum, d) => sum + d.current, 0);
  const totalMaxBeds = Object.values(occupancy).reduce((sum, d) => sum + d.max, 0);
  const bedPercent = Math.round((totalCurrentBeds / totalMaxBeds) * 100);
  const compliancePercent = Math.round((totalCollected / (totalBilled || 1)) * 100);

  return (
    <div>
      {/* Metrics Banner */}
      <div className="admin-stats-grid">
        {/* Bed Occupancy Card */}
        <div className="glass-card vital-card vital-cyan" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', minHeight: '170px', padding: '20px 24px' }}>
          <div>
            <div className="vital-header" style={{ marginBottom: '8px' }}>
              <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-muted)' }}>Bed Occupancy</span>
              <div className="vital-icon-container" style={{ backgroundColor: 'var(--primary-glow)', color: 'var(--primary)' }}>
                <Building size={18} />
              </div>
            </div>
            <div className="vital-value-group" style={{ display: 'flex', alignItems: 'baseline', gap: '4px' }}>
              <span className="vital-value" style={{ fontSize: '34px', fontWeight: 800, color: '#0a2540' }}>{totalCurrentBeds}</span>
              <span className="vital-unit" style={{ fontSize: '14px', color: 'var(--text-muted)', fontWeight: 600 }}>/ {totalMaxBeds} Beds</span>
            </div>
          </div>
          
          <div>
            {/* Custom progress bar */}
            <div style={{ height: '6px', backgroundColor: 'var(--bg-main)', borderRadius: '99px', overflow: 'hidden', margin: '10px 0' }}>
              <div style={{ width: `${bedPercent}%`, height: '100%', background: 'linear-gradient(90deg, var(--primary), var(--info))', borderRadius: '99px', boxShadow: '0 0 6px rgba(26,115,232,0.3)' }} />
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', fontWeight: 700, color: bedPercent > 80 ? 'var(--warning)' : 'var(--success)' }}>
              <span>{bedPercent}% Occupied</span>
              <span style={{ color: 'var(--text-muted)', fontWeight: 500 }}>Active ward capacity</span>
            </div>
          </div>
        </div>

        {/* Invoice Billing Card */}
        <div className="glass-card vital-card vital-purple" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', minHeight: '170px', padding: '20px 24px' }}>
          <div>
            <div className="vital-header" style={{ marginBottom: '8px' }}>
              <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-muted)' }}>Invoice Billing</span>
              <div className="vital-icon-container" style={{ backgroundColor: 'var(--accent-glow)', color: 'var(--accent)' }}>
                <DollarSign size={18} />
              </div>
            </div>
            <div className="vital-value-group" style={{ display: 'flex', alignItems: 'baseline', gap: '4px' }}>
              <span className="vital-value" style={{ fontSize: '34px', fontWeight: 800, color: '#0a2540' }}>${totalBilled.toLocaleString()}</span>
              <span className="vital-unit" style={{ fontSize: '14px', color: 'var(--text-muted)', fontWeight: 600 }}>USD</span>
            </div>
          </div>

          <div>
            <div style={{ height: '6px', backgroundColor: 'var(--bg-main)', borderRadius: '99px', overflow: 'hidden', margin: '10px 0' }}>
              <div style={{ width: '100%', height: '100%', background: 'linear-gradient(90deg, var(--accent), #c084fc)', borderRadius: '99px' }} />
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: 'var(--text-secondary)', fontWeight: 500 }}>
              <span style={{ fontWeight: 700, color: 'var(--accent)' }}>Accounts Issued</span>
              <span>Pending: ${ (totalBilled - totalCollected).toLocaleString() }</span>
            </div>
          </div>
        </div>

        {/* Collected Revenue Card */}
        <div className="glass-card vital-card vital-emerald" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', minHeight: '170px', padding: '20px 24px' }}>
          <div>
            <div className="vital-header" style={{ marginBottom: '8px' }}>
              <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-muted)' }}>Collected Revenue</span>
              <div className="vital-icon-container" style={{ backgroundColor: 'var(--success-glow)', color: 'var(--success)' }}>
                <Landmark size={18} />
              </div>
            </div>
            <div className="vital-value-group" style={{ display: 'flex', alignItems: 'baseline', gap: '4px' }}>
              <span className="vital-value" style={{ fontSize: '34px', fontWeight: 800, color: '#0a2540' }}>${totalCollected.toLocaleString()}</span>
              <span className="vital-unit" style={{ fontSize: '14px', color: 'var(--text-muted)', fontWeight: 600 }}>USD</span>
            </div>
          </div>

          <div>
            <div style={{ height: '6px', backgroundColor: 'var(--bg-main)', borderRadius: '99px', overflow: 'hidden', margin: '10px 0' }}>
              <div style={{ width: `${compliancePercent}%`, height: '100%', background: 'linear-gradient(90deg, var(--success), #34d399)', borderRadius: '99px', boxShadow: '0 0 6px rgba(52,168,83,0.3)' }} />
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', fontWeight: 700, color: 'var(--success)' }}>
              <span>{compliancePercent}% Compliance</span>
              <span style={{ color: 'var(--text-muted)', fontWeight: 500 }}>Cleared invoices</span>
            </div>
          </div>
        </div>

        {/* Pending Invoices Card */}
        <div className="glass-card vital-card vital-orange" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', minHeight: '170px', padding: '20px 24px' }}>
          <div>
            <div className="vital-header" style={{ marginBottom: '8px' }}>
              <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-muted)' }}>Pending Invoices</span>
              <div className="vital-icon-container" style={{ backgroundColor: 'var(--warning-glow)', color: 'var(--warning)' }}>
                <CreditCard size={18} />
              </div>
            </div>
            <div className="vital-value-group" style={{ display: 'flex', alignItems: 'baseline', gap: '4px' }}>
              <span className="vital-value" style={{ fontSize: '34px', fontWeight: 800, color: '#0a2540' }}>{unpaidInvoices.length}</span>
              <span className="vital-unit" style={{ fontSize: '14px', color: 'var(--text-muted)', fontWeight: 600 }}>Unpaid Bills</span>
            </div>
          </div>

          <div>
            <div style={{ height: '6px', backgroundColor: 'var(--bg-main)', borderRadius: '99px', overflow: 'hidden', margin: '10px 0' }}>
              <div style={{ width: `${100 - compliancePercent}%`, height: '100%', background: 'linear-gradient(90deg, var(--warning), var(--danger))', borderRadius: '99px' }} />
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', fontWeight: 700, color: 'var(--warning)' }}>
              <span>${(totalBilled - totalCollected).toLocaleString()} Due</span>
              <span style={{ color: 'var(--text-muted)', fontWeight: 500 }}>Ledger deficits</span>
            </div>
          </div>
        </div>
      </div>

      <div className="dashboard-grid">
        {/* Left Column: Bed Occupancy Manager & Dept break down */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
          <div className="glass-card">
            <h3 className="panel-title" style={{ marginBottom: '16px' }}>Bed Occupancy Tracker by Department</h3>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              {Object.keys(occupancy).map(dept => {
                const data = occupancy[dept];
                const pct = Math.round((data.current / data.max) * 100);
                
                return (
                  <div key={dept} style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ textTransform: 'capitalize', fontWeight: 600 }}>{dept === 'icu' ? 'ICU (Critical Care)' : dept}</span>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
                          {data.current} / {data.max} occupied ({pct}%)
                        </span>
                        <div style={{ display: 'flex', gap: '4px' }}>
                          <button className="btn btn-secondary btn-sm" style={{ padding: '2px 8px' }} onClick={() => adjustOccupancy(dept, 'sub')}>-</button>
                          <button className="btn btn-secondary btn-sm" style={{ padding: '2px 8px' }} onClick={() => adjustOccupancy(dept, 'add')}>+</button>
                        </div>
                      </div>
                    </div>
                    {/* Progress Bar */}
                    <div style={{ height: '6px', backgroundColor: 'var(--border-color)', borderRadius: '99px', overflow: 'hidden' }}>
                      <div style={{ width: `${pct}%`, height: '100%', backgroundColor: pct > 85 ? 'var(--danger)' : pct > 65 ? 'var(--warning)' : 'var(--success)', transition: 'width 0.4s ease' }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Column: Billing ledger with quick invoice button */}
        <div className="glass-card">
          <div className="panel-header">
            <h3 className="panel-title">Hospital Billing Ledger</h3>
            <button className="btn btn-primary btn-sm" style={{ padding: '4px 10px', gap: '4px' }} onClick={() => setIsInvoiceOpen(true)}>
              <Plus size={14} /> Issue Bill
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', maxHeight: '320px', overflowY: 'auto' }}>
            {records.length > 0 ? (
              records.map(rec => (
                <div key={rec._id} style={{ padding: '12px', border: '1px solid var(--border-color)', borderRadius: '8px', fontSize: '13px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <div style={{ fontWeight: 700 }}>{rec.title}</div>
                    <div style={{ color: 'var(--text-muted)', fontSize: '11px' }}>
                      Amount: <strong>${rec.details.amount}</strong> • Date: {new Date(rec.date).toLocaleDateString()}
                    </div>
                  </div>
                  
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <StatusBadge status={rec.details.status} />
                    {rec.details.status === 'Unpaid' && (
                      <button className="btn btn-secondary btn-sm" style={{ padding: '4px 8px', fontSize: '10px' }} onClick={() => handleMarkAsPaid(rec)}>
                        Mark Paid
                      </button>
                    )}
                  </div>
                </div>
              ))
            ) : (
              <p style={{ fontSize: '13px', color: 'var(--text-secondary)', textAlign: 'center', padding: '20px 0' }}>
                No invoice records currently generated.
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Create Invoice Modal */}
      <Modal isOpen={isInvoiceOpen} onClose={() => setIsInvoiceOpen(false)} title="Issue Patient Invoice">
        <form onSubmit={handleCreateInvoice} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {billError && <div style={{ fontSize: '12px', color: 'var(--danger)' }}>{billError}</div>}

          <div className="form-group">
            <label className="form-label">Select Patient</label>
            <select className="form-select" value={selectedPatientId} onChange={e => setSelectedPatientId(e.target.value)}>
              <option value="">-- Select Patient Profile --</option>
              {patients.map(pat => (
                <option key={pat._id} value={pat._id}>
                  {pat.user ? pat.user.name : 'Unknown'} (Age {pat.age})
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Invoice Title / Description</label>
            <input 
              type="text" 
              className="form-input" 
              placeholder="E.g., Outpatient Treatment Invoice" 
              value={billTitle} 
              onChange={e => setBillTitle(e.target.value)} 
            />
          </div>

          <div className="form-group">
            <label className="form-label">Billing Amount (USD)</label>
            <input 
              type="number" 
              className="form-input" 
              placeholder="350.00" 
              value={billAmount} 
              onChange={e => setBillAmount(e.target.value)} 
            />
          </div>

          <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', marginTop: '8px' }}>
            <button type="button" className="btn btn-secondary" onClick={() => setIsInvoiceOpen(false)}>Cancel</button>
            <button type="submit" className="btn btn-primary">Create Invoice</button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default AdminDashboard;
