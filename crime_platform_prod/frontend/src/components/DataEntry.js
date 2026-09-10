import React, { useState } from 'react';



export default function DataEntry({ setGlobalCaseId }) {

  const defaultTimeline = [];

  const defaultChecklist = [];



  const generateCaseId = () => `FIR-2026-${Math.floor(1000 + Math.random() * 9000)}`;

  const generateOffenderId = () => `OFF-2026-${Math.floor(1000 + Math.random() * 9000)}`;



  const getLocalDate = () => {

    const today = new Date();

    const year = today.getFullYear();

    const month = String(today.getMonth() + 1).padStart(2, '0');

    const day = String(today.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;

  };



  const [formData, setFormData] = useState({

    case_id: generateCaseId(), offender_id: generateOffenderId(), offender_name: '', crime_type: '', location: '', description: '', victim_name: '', phone_number: '', address: '',

    month: new Date().toLocaleString('default', { month: 'long' }), date: getLocalDate(), incident_time: '', incident_ampm: 'AM', time_range: '', modus_operandi: '', gang_name: '', age: '', gender: 'Male', income: 'Low', education_level: 'HS or Less', employment_status: 'Unemployed', occupation: 'Manual Labor', social_risk_factor: 'Poverty', behavioral_risk: 'Drug Abuse', target: '', entry: '', exit: '', weapon: '', isExistingOffender: false

  });



  const [editData, setEditData] = useState(null);



  const [status, setStatus] = useState({ type: '', msg: '' });

  const [loading, setLoading] = useState(false);

  const [submitting, setSubmitting] = useState(false);

  

  const [editCaseId, setEditCaseId] = useState('');

  const [editMessage, setEditMessage] = useState(null);

  const [editLoading, setEditLoading] = useState(false);

  const [viewMode, setViewMode] = useState('add');



  const handleChange = (e) => {

    const { name, value } = e.target;

    if (name === 'date') {

      const selectedDate = new Date(value);

      if (!isNaN(selectedDate.getTime())) {

        const monthString = selectedDate.toLocaleString('default', { month: 'long' });

        setFormData({ ...formData, date: value, month: monthString });

        return;

      }

    }

    setFormData({ ...formData, [name]: value });

  };



  const handleOffenderIdBlur = async () => {

    if (!formData.offender_id || !formData.offender_id.trim()) return;

    try {

      const oid = formData.offender_id.trim().toUpperCase();

      let foundName = '';

      

      const res = await fetch('/server/api-backend/api/v1/analytics/offenders');

      if (res.ok) {

        const data = await res.json();

        const profiles = data.profilesDB || {};

        if (profiles[oid]) {

          foundName = profiles[oid].name;

        }

      }



      const casesRes = await fetch('/server/api-backend/api/v1/cases');

      if (casesRes.ok) {

        const casesData = await casesRes.json();

        const offenderCases = casesData.cases ? casesData.cases.filter(c => c.offender_id === oid) : casesData.filter(c => c.offender_id === oid);

        if (offenderCases.length > 0) {

            const lastCase = offenderCases[offenderCases.length - 1];

            const demo = lastCase.demographics || {};

            setFormData(prev => ({ 

                ...prev, 

                offender_name: foundName || lastCase.offender_name || prev.offender_name,

                offender_id: oid,

                age: demo.age || prev.age,

                gender: demo.gender || prev.gender,

                income: demo.income || prev.income,

                education_level: demo.education_level || prev.education_level,

                employment_status: demo.employment_status || prev.employment_status,

                occupation: demo.occupation || prev.occupation,

                social_risk_factor: demo.social_risk_factor || prev.social_risk_factor,

                behavioral_risk: demo.behavioral_risk || prev.behavioral_risk,

                gang_name: lastCase.gang_name || prev.gang_name

            }));

            setStatus({ type: 'success', msg: `Loaded existing offender & demographics: ${foundName || lastCase.offender_name}` });

            return;

        }

      }



      if (foundName) {

         setFormData(prev => ({ ...prev, offender_name: foundName, offender_id: oid }));

         setStatus({ type: 'success', msg: `Loaded existing offender: ${foundName}` });

      } else {

         setStatus({ type: 'error', msg: `Offender ${oid} not found!` });

      }

    } catch (e) {

      console.error(e);

    }

  };



  const handleArrayChange = (arrayName, index, field, value) => {

    if (!editData) return;

    const updatedArray = [...editData[arrayName]];

    updatedArray[index][field] = value;

    setEditData({ ...editData, [arrayName]: updatedArray });

  };



  const addArrayItem = (arrayName, defaultItem) => {

    if (!editData) return;

    setEditData({ ...editData, [arrayName]: [...editData[arrayName], defaultItem] });

  };



  const handleSubmit = async (e) => {

    e.preventDefault();

    setSubmitting(true);

    setStatus({ type: '', msg: '' });



    const formattedTime = formData.incident_time ? `${formData.incident_time} ${formData.incident_ampm || 'AM'}` : '';



    const payload = {

        ...formData,

        incident_time: formattedTime,

        audit_logs: [],

        evidence_integrity: [],

        timeline: [...defaultTimeline],

        compliance_checklist: [...defaultChecklist]

    };



    try {

      const response = await fetch('/server/api-backend/api/v1/cases/new', {

        method: 'POST',

        headers: { 'Content-Type': 'application/json' },

        body: JSON.stringify(payload)

      });

      const data = await response.json();

      

      if (response.ok) {

        setStatus({ type: 'success', msg: data.message || 'Case successfully added!' });

        setGlobalCaseId(formData.case_id);

        setFormData({ 

          case_id: generateCaseId(), offender_id: generateOffenderId(), offender_name: '', crime_type: '', location: '', description: '', victim_name: '', phone_number: '', address: '',

          month: new Date().toLocaleString('default', { month: 'long' }), date: getLocalDate(), incident_time: '', incident_ampm: 'AM', time_range: '', modus_operandi: '', gang_name: '', age: '', gender: 'Male', income: 'Low', education_level: 'HS or Less', employment_status: 'Unemployed', occupation: 'Manual Labor', social_risk_factor: 'Poverty', behavioral_risk: 'Drug Abuse', target: '', entry: '', exit: '', weapon: '', isExistingOffender: false

        });

      } else {

        setStatus({ type: 'error', msg: data.detail || 'Failed to add case.' });

      }

    } catch (error) {

      setStatus({ type: 'error', msg: 'Network error occurred.' });

    } finally {

      setSubmitting(false);

    }

  };



  const loadCaseForEdit = async () => {

    if (!editCaseId.trim()) return;

    setEditLoading(true);

    setEditMessage(null);

    try {

      const response = await fetch(`/server/api-backend/api/v1/cases/${editCaseId.trim()}`);

      if (response.ok) {

        const caseData = await response.json();

        setEditData({

            evidence_integrity: caseData.evidence || [],

            timeline: caseData.timeline || [...defaultTimeline],

            compliance_checklist: caseData.compliance_checklist || [...defaultChecklist],

            audit_logs: caseData.audit_logs || [],

            financial_transactions: caseData.financial_transactions || [],

            convicted: caseData.convicted || false

        });

        setEditMessage({ type: 'success', text: `Loaded Case: ${editCaseId}` });

      } else {

        setEditMessage({ type: 'error', text: 'Case not found!' });

        setEditData(null);

      }

    } catch (e) {

      setEditMessage({ type: 'error', text: 'Network error.' });

      setEditData(null);

    } finally {

      setEditLoading(false);

    }

  };



  const handleEditSubmit = (e) => {

    e.preventDefault();

    if (!editCaseId.trim() || !editData) return;

    setEditLoading(true);



    fetch(`/server/api-backend/api/v1/cases/${editCaseId.trim()}/update_arrays`, {

      method: 'POST',

      headers: { 'Content-Type': 'application/json' },

      body: JSON.stringify(editData)

    })

    .then(res => res.json())

    .then(data => {

        return fetch(`/server/api-backend/api/v1/cases/${editCaseId.trim()}/convict`, {

            method: 'POST',

            headers: { 'Content-Type': 'application/json' },

            body: JSON.stringify({ convicted: editData.convicted })

        });

    })

    .then(res => res.json())

    .then(data => {

      setEditMessage({ type: 'success', text: `Case ${editCaseId} successfully updated!` });

      setTimeout(() => setEditMessage(null), 3000);

      setEditData(null);

      setEditCaseId('');

    })

    .catch(err => {

      setEditMessage({ type: 'error', text: 'Failed to update case.' });

      setTimeout(() => setEditMessage(null), 3000);

    })

    .finally(() => {

        setEditLoading(false);

    });

  };



  const inputStyle = { width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #334155', backgroundColor: '#0f172a', color: 'white', boxSizing: 'border-box' };

  const labelStyle = { display: 'block', marginBottom: '5px', color: '#cbd5e1', fontSize: '0.85rem' };

  const sectionTitleStyle = { color: '#38bdf8', borderBottom: '1px solid #334155', paddingBottom: '10px', marginTop: '30px', marginBottom: '20px' };



  return (

    <div style={{ padding: '30px', color: '#f8fafc', height: '100%', overflowY: 'auto' }}>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '10px' }}>

        <div>

          <h2 style={{ color: '#38bdf8', margin: '0 0 10px 0' }}>Data Entry Portal</h2>

          <p style={{ color: '#94a3b8', margin: 0 }}>Enter comprehensive case details to instantly update analytics, supervisor dashboards, and the chatbot knowledge base.</p>

        </div>

        <button 

          onClick={() => setViewMode(viewMode === 'add' ? 'update' : 'add')} 

          style={{ padding: '10px 20px', backgroundColor: '#38bdf8', color: '#0f172a', border: 'none', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer', whiteSpace: 'nowrap' }}

        >

          {viewMode === 'add' ? 'Update Cases' : 'Add New Case'}

        </button>

      </div>

      <div style={{ marginBottom: '30px' }}></div>



      {status.msg && (

        <div style={{ padding: '15px', borderRadius: '6px', marginBottom: '20px', 

          backgroundColor: status.type === 'success' ? 'rgba(16, 185, 129, 0.2)' : 'rgba(239, 68, 68, 0.2)',

          color: status.type === 'success' ? '#10b981' : '#ef4444', border: `1px solid ${status.type === 'success' ? '#10b981' : '#ef4444'}`

        }}>

          {status.msg}

        </div>

      )}



      {/* UPDATE CASES SECTION */}

      {viewMode === 'update' && (

      <div style={{ marginBottom: '40px', padding: '20px', backgroundColor: '#1e293b', borderRadius: '12px', border: '1px solid #334155', maxWidth: '900px' }}>

        <h3 style={{ color: '#38bdf8', margin: '0 0 20px 0', fontSize: '1.2rem' }}>Update Cases (Update Investigation & Conviction Status)</h3>

        {editMessage && (

          <div style={{ padding: '10px 15px', backgroundColor: editMessage.type === 'success' ? 'rgba(16,185,129,0.1)' : 'rgba(239,68,68,0.1)', color: editMessage.type === 'success' ? '#10b981' : '#ef4444', border: `1px solid ${editMessage.type === 'success' ? '#10b981' : '#ef4444'}`, borderRadius: '6px', marginBottom: '20px' }}>

            {editMessage.text}

          </div>

        )}

        

        <div style={{ display: 'flex', alignItems: 'flex-end', gap: '20px', marginBottom: '20px' }}>

          <div>

            <label style={labelStyle}>FIR Case ID</label>

            <input type="text" value={editCaseId} onChange={(e) => setEditCaseId(e.target.value)} placeholder="e.g. FIR-2026-1234" style={{...inputStyle, width: '250px'}} />

          </div>

          <button type="button" onClick={loadCaseForEdit} disabled={editLoading} style={{ padding: '10px 20px', backgroundColor: '#334155', color: '#f8fafc', border: '1px solid #475569', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer', height: '40px' }}>

            {editLoading ? 'Loading...' : 'Load Case Data'}

          </button>

        </div>



        {editData && (

          <form onSubmit={handleEditSubmit}>

            

            <div style={{ display: 'flex', alignItems: 'center', height: '40px', marginBottom: '20px', padding: '10px', backgroundColor: 'rgba(56, 189, 248, 0.1)', border: '1px solid #0369a1', borderRadius: '6px' }}>

              <input type="checkbox" id="convictedCheck" checked={editData.convicted} onChange={(e) => setEditData({...editData, convicted: e.target.checked})} style={{ marginRight: '10px', cursor: 'pointer', width: '18px', height: '18px' }} />

              <label htmlFor="convictedCheck" style={{ color: '#f8fafc', cursor: 'pointer', userSelect: 'none', fontWeight: 'bold' }}>Mark Case as Convicted</label>

            </div>



            <div style={{ backgroundColor: '#0f172a', padding: '15px', borderRadius: '8px', marginBottom: '20px' }}>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>

                <h4 style={{ color: '#f8fafc', margin: 0 }}>Financial Transactions</h4>

                <button type="button" onClick={() => addArrayItem('financial_transactions', { id: '', from: '', to: '', amount: '', date: '', risk: 'Low', linked_case: '' })}

                  style={{ padding: '5px 10px', backgroundColor: '#334155', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '0.8rem' }}>

                  + Add Transaction

                </button>

              </div>

              {editData.financial_transactions.map((txn, idx) => (

                <div key={idx} style={{ display: 'flex', gap: '10px', marginBottom: '10px', flexWrap: 'wrap' }}>

                  <input type="text" value={txn.id} onChange={(e) => handleArrayChange('financial_transactions', idx, 'id', e.target.value)} placeholder="Txn ID (e.g. TX001)" style={{...inputStyle, flex: 1, minWidth: '100px'}} />

                  <input type="text" value={txn.from} onChange={(e) => handleArrayChange('financial_transactions', idx, 'from', e.target.value)} placeholder="From" style={{...inputStyle, flex: 1, minWidth: '100px'}} />

                  <input type="text" value={txn.to} onChange={(e) => handleArrayChange('financial_transactions', idx, 'to', e.target.value)} placeholder="To" style={{...inputStyle, flex: 1, minWidth: '100px'}} />

                  <input type="text" value={txn.amount} onChange={(e) => handleArrayChange('financial_transactions', idx, 'amount', e.target.value)} placeholder="Amount (e.g. ₹5,000)" style={{...inputStyle, flex: 1, minWidth: '100px'}} />

                  <input type="text" value={txn.date} onChange={(e) => handleArrayChange('financial_transactions', idx, 'date', e.target.value)} placeholder="Date (e.g. 12 Jul)" style={{...inputStyle, flex: 1, minWidth: '100px'}} />

                  <select value={txn.risk} onChange={(e) => handleArrayChange('financial_transactions', idx, 'risk', e.target.value)} style={{...inputStyle, flex: 1, minWidth: '100px'}}>

                    <option value="Low">Low Risk</option>

                    <option value="Medium">Medium Risk</option>

                    <option value="High">High Risk</option>

                  </select>

                  <input type="text" value={txn.linked_case} onChange={(e) => handleArrayChange('financial_transactions', idx, 'linked_case', e.target.value)} placeholder="Linked Case ID" style={{...inputStyle, flex: 1, minWidth: '120px'}} />

                </div>

              ))}

            </div>



            <div style={{ backgroundColor: '#0f172a', padding: '15px', borderRadius: '8px', marginBottom: '20px' }}>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>

                <h4 style={{ color: '#f8fafc', margin: 0 }}>Evidence Integrity</h4>

                <button type="button" onClick={() => addArrayItem('evidence_integrity', { evidence: '', uploaded_by: '', uploadDate: '', status: 'Pending' })}

                  style={{ padding: '5px 10px', backgroundColor: '#334155', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '0.8rem' }}>

                  + Add Evidence

                </button>

              </div>

              {editData.evidence_integrity.map((ev, idx) => (

                <div key={idx} style={{ display: 'flex', gap: '10px', marginBottom: '10px' }}>

                  <input type="text" value={ev.evidence} onChange={(e) => handleArrayChange('evidence_integrity', idx, 'evidence', e.target.value)} placeholder="Evidence Name" style={{...inputStyle, flex: 2}} />

                  <input type="text" value={ev.uploaded_by} onChange={(e) => handleArrayChange('evidence_integrity', idx, 'uploaded_by', e.target.value)} placeholder="Uploaded By" style={{...inputStyle, flex: 1}} />

                  <input type="date" value={ev.uploadDate} onChange={(e) => handleArrayChange('evidence_integrity', idx, 'uploadDate', e.target.value)} style={{...inputStyle, flex: 1}} />

                  <select value={ev.status} onChange={(e) => handleArrayChange('evidence_integrity', idx, 'status', e.target.value)} style={{...inputStyle, flex: 1}}>

                    <option value="Pending">Pending</option>

                    <option value="Verified">Verified</option>

                    <option value="Rejected">Rejected</option>

                  </select>

                </div>

              ))}

            </div>



            <div style={{ backgroundColor: '#0f172a', padding: '15px', borderRadius: '8px', marginBottom: '20px' }}>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>

                <h4 style={{ color: '#f8fafc', margin: 0 }}>Case Activity Timeline</h4>

                <button type="button" onClick={() => addArrayItem('timeline', { event: '', status: 'pending' })}

                  style={{ padding: '5px 10px', backgroundColor: '#334155', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '0.8rem' }}>

                  + Add Event

                </button>

              </div>

              {editData.timeline.map((item, idx) => (

                <div key={idx} style={{ display: 'flex', gap: '10px', marginBottom: '10px' }}>

                  <input type="text" value={item.event} onChange={(e) => handleArrayChange('timeline', idx, 'event', e.target.value)} placeholder="Event Name" style={{...inputStyle, flex: 3}} />

                  <select value={item.status} onChange={(e) => handleArrayChange('timeline', idx, 'status', e.target.value)} style={{...inputStyle, flex: 1}}>

                    <option value="pending">Pending</option>

                    <option value="completed">Completed</option>

                  </select>

                </div>

              ))}

            </div>



            <div style={{ backgroundColor: '#0f172a', padding: '15px', borderRadius: '8px', marginBottom: '20px' }}>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>

                <h4 style={{ color: '#f8fafc', margin: 0 }}>Investigation Compliance Checklist</h4>

                <button type="button" onClick={() => addArrayItem('compliance_checklist', { task: '', completed: false })}

                  style={{ padding: '5px 10px', backgroundColor: '#334155', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '0.8rem' }}>

                  + Add Task

                </button>

              </div>

              {editData.compliance_checklist.map((item, idx) => (

                <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>

                  <input type="checkbox" checked={item.completed} onChange={(e) => handleArrayChange('compliance_checklist', idx, 'completed', e.target.checked)} style={{ width: '20px', height: '20px' }} />

                  <input type="text" value={item.task} onChange={(e) => handleArrayChange('compliance_checklist', idx, 'task', e.target.value)} placeholder="Task Name" style={{...inputStyle, flex: 1}} />

                </div>

              ))}

            </div>



            <div style={{ backgroundColor: '#0f172a', padding: '15px', borderRadius: '8px', marginBottom: '20px' }}>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>

                <h4 style={{ color: '#f8fafc', margin: 0 }}>Audit Log Entry (Manual System Override)</h4>

                <button type="button" onClick={() => addArrayItem('audit_logs', { date: getLocalDate(), time: new Date().toLocaleTimeString('en-US', { hour12: false }), user: '', role: 'Investigator', action: '', masked: false })}

                  style={{ padding: '5px 10px', backgroundColor: '#334155', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '0.8rem' }}>

                  + Add Log

                </button>

              </div>

              {editData.audit_logs.map((log, idx) => (

                <div key={idx} style={{ display: 'flex', gap: '10px', marginBottom: '10px', flexWrap: 'wrap' }}>

                  <input type="text" value={log.time} onChange={(e) => handleArrayChange('audit_logs', idx, 'time', e.target.value)} placeholder="Time" style={{...inputStyle, flex: 1, minWidth: '100px'}} />

                  <input type="text" value={log.user} onChange={(e) => handleArrayChange('audit_logs', idx, 'user', e.target.value)} placeholder="User Entity" style={{...inputStyle, flex: 2, minWidth: '150px'}} />

                  <select value={log.role} onChange={(e) => handleArrayChange('audit_logs', idx, 'role', e.target.value)} style={{...inputStyle, flex: 1, minWidth: '150px'}}>

                    <option value="Investigator">Investigator</option>

                    <option value="Policymaker">Policymaker</option>

                    <option value="Data Analyst">Data Analyst</option>

                  </select>

                  <input type="text" value={log.action} onChange={(e) => handleArrayChange('audit_logs', idx, 'action', e.target.value)} placeholder="System Action" style={{...inputStyle, flex: 3, minWidth: '200px'}} />

                  <div style={{ display: 'flex', alignItems: 'center', gap: '5px', flex: 1, minWidth: '150px' }}>

                    <input type="checkbox" checked={log.masked} onChange={(e) => handleArrayChange('audit_logs', idx, 'masked', e.target.checked)} />

                    <label style={{ color: '#94a3b8', fontSize: '0.8rem' }}>ABAC Masked</label>

                  </div>

                </div>

              ))}

            </div>



            <button type="submit" disabled={editLoading} style={{ padding: '10px 20px', backgroundColor: '#38bdf8', color: '#0f172a', border: 'none', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer', height: '40px', width: '100%' }}>

              {editLoading ? 'Updating...' : 'Save Case Updates'}

            </button>

          </form>

        )}

      </div>

      )}



      {viewMode === 'add' && (

      <form onSubmit={handleSubmit} style={{ backgroundColor: '#1e293b', padding: '30px', borderRadius: '12px', border: '1px solid #334155', maxWidth: '900px' }}>

        

        <h3 style={{...sectionTitleStyle, marginTop: 0}}>Core Details (New Case Registration)</h3>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '20px' }}>

          <div>

            <label style={labelStyle}>Case ID (Auto-Generated) *</label>

            <input type="text" name="case_id" value={formData.case_id} readOnly style={{...inputStyle, backgroundColor: '#334155', color: '#94a3b8'}} />

          </div>

          <div>

            <label style={labelStyle}>Crime Type *</label>

            <input type="text" name="crime_type" value={formData.crime_type} onChange={handleChange} required style={inputStyle} placeholder="e.g. Cyber Fraud" />

          </div>

          <div>

            <label style={labelStyle}>Location / Area *</label>

            <input type="text" name="location" value={formData.location} onChange={handleChange} required style={inputStyle} placeholder="e.g. MG Road, Bangalore" />

          </div>

          <div>

            <label style={labelStyle}>Month (Auto)</label>

            <input type="text" name="month" value={formData.month} readOnly style={{...inputStyle, backgroundColor: '#334155', color: '#94a3b8'}} />

          </div>

          <div>

            <label style={labelStyle}>Date *</label>

            <input type="date" name="date" value={formData.date} onChange={handleChange} required style={inputStyle} />

          </div>

          <div style={{ display: 'flex', flexDirection: 'column' }}>

            <label style={labelStyle}>Incident Time (HH:MM)</label>

            <div style={{ display: 'flex', gap: '10px' }}>

              <input type="text" name="incident_time" value={formData.incident_time} onChange={handleChange} style={{...inputStyle, flex: 2}} placeholder="e.g. 02:30" />

              <select name="incident_ampm" value={formData.incident_ampm || 'AM'} onChange={handleChange} style={{...inputStyle, flex: 1, minWidth: '70px', padding: '10px 5px'}}>

                <option value="AM">AM</option>

                <option value="PM">PM</option>

              </select>

            </div>

          </div>

        </div>



        <h3 style={sectionTitleStyle}>Offender & Modus Operandi</h3>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '20px' }}>

          <div style={{ display: 'flex', gap: '20px', gridColumn: '1 / -1' }}>

            <label style={{ display: 'flex', alignItems: 'center', gap: '10px', color: '#f8fafc', cursor: 'pointer' }}>

              <input type="radio" name="offenderType" value="new" checked={!formData.isExistingOffender} onChange={() => setFormData({ ...formData, isExistingOffender: false, offender_id: generateOffenderId(), offender_name: '' })} />

              Create New Offender

            </label>

            <label style={{ display: 'flex', alignItems: 'center', gap: '10px', color: '#f8fafc', cursor: 'pointer' }}>

              <input type="radio" name="offenderType" value="existing" checked={formData.isExistingOffender} onChange={() => setFormData({ ...formData, isExistingOffender: true, offender_id: '', offender_name: '' })} />

              Select Existing Offender

            </label>

          </div>



          {formData.isExistingOffender ? (

            <div>

              <label style={labelStyle}>Offender ID (Type and click outside to load)</label>

              <input type="text" name="offender_id" value={formData.offender_id} onChange={handleChange} onBlur={handleOffenderIdBlur} style={inputStyle} placeholder="e.g. OFF-2026-1234" />

            </div>

          ) : (

            <div>

              <label style={labelStyle}>Offender ID (Auto-Generated)</label>

              <input type="text" name="offender_id" value={formData.offender_id} readOnly style={{...inputStyle, backgroundColor: '#334155', color: '#94a3b8'}} />

            </div>

          )}

          

          <div>

            <label style={labelStyle}>Offender Name</label>

            <input type="text" name="offender_name" value={formData.offender_name} onChange={handleChange} style={formData.isExistingOffender ? {...inputStyle, backgroundColor: '#334155', color: '#94a3b8'} : inputStyle} readOnly={formData.isExistingOffender} placeholder="e.g. John Doe" />

          </div>

          <div>

            <label style={labelStyle}>Modus Operandi</label>

            <input type="text" name="modus_operandi" value={formData.modus_operandi} onChange={handleChange} style={inputStyle} placeholder="e.g. Phishing email" />

          </div>

          <div>

            <label style={labelStyle}>Gang Name (Optional)</label>

            <input type="text" name="gang_name" value={formData.gang_name} onChange={handleChange} style={inputStyle} placeholder="e.g. Shadow Syndicate" />

          </div>

          <div>

            <label style={labelStyle}>Target</label>

            <input type="text" name="target" value={formData.target} onChange={handleChange} style={inputStyle} placeholder="e.g. Elderly individuals" />

          </div>

          <div>

            <label style={labelStyle}>Weapon Used</label>

            <input type="text" name="weapon" value={formData.weapon} onChange={handleChange} style={inputStyle} placeholder="e.g. None / Malware" />

          </div>

          <div>

            <label style={labelStyle}>Entry Method</label>

            <input type="text" name="entry" value={formData.entry} onChange={handleChange} style={inputStyle} placeholder="e.g. Phishing Link" />

          </div>

          <div>

            <label style={labelStyle}>Exit Method</label>

            <input type="text" name="exit" value={formData.exit} onChange={handleChange} style={inputStyle} placeholder="e.g. Crypto Transfer" />

          </div>

        </div>



        <h3 style={sectionTitleStyle}>Sociological Profiling</h3>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '20px', marginBottom: '20px' }}>

          <div>

            <label style={labelStyle}>Age</label>

            <input type="number" name="age" value={formData.age} onChange={handleChange} style={inputStyle} placeholder="e.g. 25" />

          </div>

          <div>

            <label style={labelStyle}>Gender</label>

            <select name="gender" value={formData.gender} onChange={handleChange} style={inputStyle}>

              <option value="Male">Male</option>

              <option value="Female">Female</option>

              <option value="Others">Others</option>

            </select>

          </div>

          <div>

            <label style={labelStyle}>Income Level</label>

            <select name="income" value={formData.income} onChange={handleChange} style={inputStyle}>

              <option value="Low">Low</option>

              <option value="Medium">Medium</option>

              <option value="High">High</option>

            </select>

          </div>

          <div>

            <label style={labelStyle}>Education Level</label>

            <select name="education_level" value={formData.education_level} onChange={handleChange} style={inputStyle}>

              <option value="HS or Less">HS or Less</option>

              <option value="Some College">Some College</option>

              <option value="Bachelor+">Bachelor+</option>

            </select>

          </div>

          <div>

            <label style={labelStyle}>Employment Status</label>

            <select name="employment_status" value={formData.employment_status} onChange={handleChange} style={inputStyle}>

              <option value="Unemployed">Unemployed</option>

              <option value="Part-time">Part-time</option>

              <option value="Full-time">Full-time</option>

            </select>

          </div>

          <div>

            <label style={labelStyle}>Occupation</label>

            <select name="occupation" value={formData.occupation} onChange={handleChange} style={inputStyle}>

              <option value="Manual Labor">Manual Labor</option>

              <option value="Service">Service</option>

              <option value="Professional">Professional</option>

            </select>

          </div>

          <div>

            <label style={labelStyle}>Social Risk Factor (Correlation)</label>

            <select name="social_risk_factor" value={formData.social_risk_factor} onChange={handleChange} style={inputStyle}>

              <option value="Unemployed">Unemployed</option>

              <option value="Migrated">Migrated</option>

              <option value="Literacy">Low Literacy</option>

              <option value="Urbanization">Rapid Urbanization</option>

              <option value="Poverty">Poverty</option>

            </select>

          </div>

          <div>

            <label style={labelStyle}>Behavioral Risk (Ranking)</label>

            <select name="behavioral_risk" value={formData.behavioral_risk} onChange={handleChange} style={inputStyle}>

              <option value="Drug Abuse">Drug Abuse</option>

              <option value="Poverty">Poverty</option>

              <option value="Alcohol Abuse">Alcohol Abuse</option>

              <option value="School Dropout">School Dropout</option>

              <option value="Domestic Violence">Domestic Violence</option>

            </select>

          </div>

        </div>



        <h3 style={{ color: '#ef4444', borderBottom: '1px solid #334155', paddingBottom: '10px', marginTop: '30px', marginBottom: '20px' }}>Sensitive Victim Details</h3>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '20px' }}>

          <div>

            <label style={labelStyle}>Victim Name *</label>

            <input type="text" name="victim_name" value={formData.victim_name} onChange={handleChange} required style={inputStyle} />

          </div>

          <div>

            <label style={labelStyle}>Phone Number *</label>

            <input type="text" name="phone_number" value={formData.phone_number} onChange={handleChange} required style={inputStyle} />

          </div>

          <div style={{ gridColumn: '1 / -1' }}>

            <label style={labelStyle}>Address *</label>

            <input type="text" name="address" value={formData.address} onChange={handleChange} required style={inputStyle} />

          </div>

        </div>



        <h3 style={sectionTitleStyle}>Investigation Narrative</h3>

        <div style={{ marginBottom: '30px' }}>

          <label style={labelStyle}>Description (Used by Chatbot) *</label>

          <textarea name="description" value={formData.description} onChange={handleChange} required rows="3"

            style={{ ...inputStyle, resize: 'vertical' }}

            placeholder="Enter detailed description of the incident..." />

        </div>



        <button type="submit" disabled={submitting}

          style={{ width: '100%', padding: '15px', backgroundColor: submitting ? '#0369a1' : '#0ea5e9', color: 'white', border: 'none', borderRadius: '6px', fontWeight: 'bold', cursor: submitting ? 'not-allowed' : 'pointer', fontSize: '1.1rem', marginTop: '20px' }}>

          {submitting ? 'Processing...' : 'Submit New Case'}

        </button>

      </form>

      )}

    </div>

  );

}

