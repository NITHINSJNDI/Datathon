import React, { useState, useEffect } from 'react';



export default function CaseDetails({ globalCaseId }) {

  const [activeCaseId, setActiveCaseId] = useState(globalCaseId || '');

  const [searchInput, setSearchInput] = useState(globalCaseId || '');

  const [caseData, setCaseData] = useState(null);

  const [loading, setLoading] = useState(false);

  const [error, setError] = useState(null);



  useEffect(() => {

    if (globalCaseId) {

        setActiveCaseId(globalCaseId);

        setSearchInput(globalCaseId);

    }

  }, [globalCaseId]);



  const fetchCaseDetails = (idToFetch) => {

    if (!idToFetch) return;

    setLoading(true);

    setError(null);

    fetch(`/server/api-backend/api/v1/cases/${idToFetch.trim()}`)

      .then(res => {

          if (!res.ok) throw new Error("Case not found");

          return res.json();

      })

      .then(data => {

        setCaseData(data);

        setLoading(false);

      })

      .catch(err => {

        console.error("Error fetching case details:", err);

        setError(err.message);

        setLoading(false);

        setCaseData(null);

      });

  };



  useEffect(() => {

    fetchCaseDetails(activeCaseId);

  }, [activeCaseId]);



  const handleSearch = (e) => {

    e.preventDefault();

    if (searchInput.trim()) {

        setActiveCaseId(searchInput.trim());

    }

  };



  const handleRefresh = () => {

    fetchCaseDetails(activeCaseId);

  };



  const handleDownloadFIR = async () => {

      if (!caseData) return;

      

      const content = `

FORM NO. 245

(Under Section 154 Cr.P.C.)

FIRST INFORMATION REPORT

(Pratham Samachara Varadi)



1. State: Karnataka

   District: ${caseData.location || '_________________'}

   Police Station: ${caseData.location ? caseData.location + ' P.S.' : '_________________'}

   FIR No.: ${caseData.case_id || '_________________'}

   Date: ${caseData.date || '_________________'}



2. Acts and Sections: ${caseData.crime_type || '_________________'}



3. (a) Occurrence of Offence:

       Day: ${caseData.date ? new Date(caseData.date).toLocaleDateString('en-US', {weekday: 'long'}) : '_________________'}

       Time Range: ${caseData.time_range || '_________________'}

       Time: ${caseData.incident_time || '_________________'}

   (b) Information received at P.S.:

       Date: ${caseData.date || '_________________'}

       Time: ${caseData.incident_time || '_________________'}



4. Type of Information: Written / Oral



5. Place of Occurrence:

       (a) Direction and Distance from P.S.: _________________

       (b) Address: ${caseData.location || '_________________'}



6. Complainant / Informant:

       (a) Name: _________________

       (b) Father's/Husband's Name: _________________

       (c) Nationality: Indian



7. Details of known / suspected / unknown accused with full particulars:

       Name: ${caseData.offender_name || 'Unknown'}

       ID: ${caseData.offender_id || 'Unknown'}

       Gender: ${caseData.demographics?.gender || 'Unknown'}

       Age: ${caseData.demographics?.age || 'Unknown'}

       Gang Affiliation: ${caseData.gang_name || 'None'}

       Weapon Used: ${caseData.weapon || 'None'}



8. Reasons for delay in reporting by the complainant / informant:

       None



9. Particulars of properties stolen / involved:

       ${caseData.target || '_________________'}



10. F.I.R. Contents / Brief Facts:

       ${caseData.fir_text || 'No description provided.'}



11. Modus Operandi: 

       ${caseData.modus_operandi || '_________________'}



12. Action taken: Since the above report reveals commission of offence(s) u/s as mentioned at Item No. 2, the case is registered and the investigation is taken up.



Signature / Thumb Impression

of the Complainant / Informant                       Signature of the Officer-In-Charge, Police Station



Date: ......................                         Name: .......................................

                                                     Rank: .......................................

      `.trim();



      try {

        const response = await fetch('/server/api-backend/api/v1/cases/export_fir', {

            method: 'POST',

            headers: { 'Content-Type': 'application/json' },

            body: JSON.stringify({ content: content })

        });

        

        if (!response.ok) throw new Error("Failed to generate PDF");

        

        const blob = await response.blob();

        const url = window.URL.createObjectURL(blob);

        const a = document.createElement('a');

        a.href = url;

        a.download = `FIR_${caseData.case_id || 'Case'}.pdf`;

        document.body.appendChild(a);

        a.click();

        document.body.removeChild(a);

        URL.revokeObjectURL(url);

      } catch (e) {

        console.error("Error downloading FIR:", e);

        alert("Failed to generate FIR via Catalyst. Please try again.");

      }

  };



  const {

      case_id, crime_type, location, date, incident_time, time_range, fir_text,

      modus_operandi, gang_name, offender_name, offender_id, target, weapon, entry, exit,

      demographics = {}, convicted, financial_transactions = [], timeline = [], evidence = [], compliance_checklist = [], audit_logs = []

  } = caseData || {};



  const standardCrimeTypes = ['Cybercrime', 'Financial Fraud', 'Violent Crime', 'Theft / Burglary', 'Theft', 'Assault'];

  const standardMos = ['Phishing / Vishing', 'Night Break-in', 'Vehicle Theft', 'Identity Theft', 'Phishing', 'Break-in', 'Vehicle', 'Theft'];

  

  const displayCrimeType = crime_type ? (standardCrimeTypes.some(t => crime_type.toLowerCase().includes(t.toLowerCase())) ? crime_type : 'Other') : '';

  const displayMo = modus_operandi ? (standardMos.some(m => modus_operandi.toLowerCase().includes(m.toLowerCase())) ? modus_operandi : 'Other') : '';



  const sectionStyle = { backgroundColor: '#1e293b', borderRadius: '8px', border: '1px solid #334155', padding: '20px', marginBottom: '20px' };

  const h4Style = { color: '#38bdf8', marginTop: 0, marginBottom: '15px', fontSize: '1.2rem' };

  const labelStyle = { color: '#94a3b8', fontSize: '0.9rem', marginBottom: '4px', display: 'block' };

  const valueStyle = { color: '#f8fafc', fontWeight: 'bold', fontSize: '1rem', marginBottom: '15px' };

  

  const renderGrid = (items) => (

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '15px' }}>

          {items.map((item, idx) => (

              <div key={idx}>

                  <span style={labelStyle}>{item.label}</span>

                  <div style={valueStyle}>{item.value || '-'}</div>

              </div>

          ))}

      </div>

  );



  return (

    <div style={{ height: '100%', display: 'flex', flexDirection: 'column', backgroundColor: '#0f172a', padding: '20px', overflowY: 'auto' }}>

      

      {/* Search Bar */}

      <div style={{ display: 'flex', gap: '10px', marginBottom: '20px' }}>

        <form onSubmit={handleSearch} style={{ display: 'flex', gap: '10px', flex: 1 }}>

          <input 

            type="text" 

            value={searchInput} 

            onChange={(e) => setSearchInput(e.target.value)} 

            placeholder="Enter Case ID (e.g. FIR-2026-1234)" 

            style={{ padding: '10px', borderRadius: '6px', border: '1px solid #334155', backgroundColor: '#1e293b', color: 'white', flex: 1, maxWidth: '400px' }} 

          />

          <button type="submit" style={{ padding: '10px 20px', backgroundColor: '#38bdf8', color: '#0f172a', border: 'none', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer' }}>

            Search

          </button>

        </form>

        {activeCaseId && (

            <button type="button" onClick={handleRefresh} style={{ padding: '10px 20px', backgroundColor: '#334155', color: '#f8fafc', border: '1px solid #475569', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer' }}>

              Refresh Data

            </button>

        )}

      </div>



      {!activeCaseId && (

        <div style={{ padding: '20px', color: '#94a3b8' }}>

            <p>Please enter or search for a Case ID above to view details.</p>

        </div>

      )}



      {loading && <div style={{ padding: '20px', color: '#94a3b8' }}>Loading case details...</div>}



      {error && <div style={{ padding: '20px', color: '#ef4444' }}>Error: {error}</div>}



      {activeCaseId && !loading && !error && !caseData && (

          <div style={{ padding: '20px', color: '#94a3b8' }}>No data available for this case.</div>

      )}



      {caseData && !loading && !error && (

        <>

          <h3 style={{ margin: '0 0 20px 0', color: '#e2e8f0', borderBottom: '1px solid #334155', paddingBottom: '15px', textTransform: 'uppercase', letterSpacing: '1px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>

            <span>Case Details: {case_id}</span>

            {convicted !== undefined && (

                <span style={{ fontSize: '0.9rem', padding: '5px 12px', borderRadius: '20px', backgroundColor: convicted ? 'rgba(16, 185, 129, 0.2)' : 'rgba(239, 68, 68, 0.2)', color: convicted ? '#10b981' : '#ef4444', border: `1px solid ${convicted ? '#10b981' : '#ef4444'}` }}>

                    {convicted ? 'CONVICTED' : 'NOT CONVICTED / PENDING'}

                </span>

            )}

          </h3>

      

      <div style={sectionStyle}>

        <h4 style={h4Style}>General Information</h4>

        {renderGrid([

            { label: 'Crime Type', value: displayCrimeType },

            { label: 'Location', value: location },

            { label: 'Date', value: date },

            { label: 'Time', value: incident_time },

            { label: 'Time Range', value: time_range },

        ])}

        <div style={{ marginTop: '10px' }}>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>

                <span style={labelStyle}>Description / FIR Text</span>

                <button onClick={handleDownloadFIR} style={{ padding: '5px 12px', backgroundColor: '#38bdf8', color: '#0f172a', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '0.85rem', fontWeight: 'bold' }}>Download FIR</button>

            </div>

            <div style={{ color: '#f8fafc', backgroundColor: '#0f172a', padding: '15px', borderRadius: '6px', border: '1px solid #334155', marginTop: '5px' }}>

                {fir_text || '-'}

            </div>

        </div>

      </div>



      <div style={sectionStyle}>

        <h4 style={h4Style}>Suspect & Modus Operandi</h4>

        {renderGrid([

            { label: 'Offender Name', value: offender_name },

            { label: 'Offender ID', value: offender_id },

            { label: 'Gang Name', value: gang_name },

            { label: 'Weapon', value: weapon },

            { label: 'Target', value: target },

            { label: 'Entry Point', value: entry },

            { label: 'Exit Point', value: exit },

            { label: 'Modus Operandi', value: displayMo },

        ])}

      </div>



      <div style={sectionStyle}>

        <h4 style={h4Style}>Demographics & Risk Factors</h4>

        {renderGrid([

            { label: 'Age', value: demographics?.age },

            { label: 'Gender', value: demographics?.gender },

            { label: 'Income', value: demographics?.income },

            { label: 'Education Level', value: demographics?.education_level },

            { label: 'Employment Status', value: demographics?.employment_status },

            { label: 'Occupation', value: demographics?.occupation },

            { label: 'Social Risk Factor', value: demographics?.social_risk_factor },

            { label: 'Behavioral Risk', value: demographics?.behavioral_risk },

        ])}

      </div>



      {financial_transactions && financial_transactions.length > 0 && (

          <div style={sectionStyle}>

            <h4 style={h4Style}>Financial Transactions</h4>

            <div style={{ overflowX: 'auto' }}>

              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>

                <thead>

                  <tr style={{ backgroundColor: '#0f172a', color: '#94a3b8', fontSize: '0.9rem', textTransform: 'uppercase' }}>

                    <th style={{ padding: '12px 15px', borderBottom: '2px solid #334155' }}>Txn ID</th>

                    <th style={{ padding: '12px 15px', borderBottom: '2px solid #334155' }}>From</th>

                    <th style={{ padding: '12px 15px', borderBottom: '2px solid #334155' }}>To</th>

                    <th style={{ padding: '12px 15px', borderBottom: '2px solid #334155' }}>Amount</th>

                    <th style={{ padding: '12px 15px', borderBottom: '2px solid #334155' }}>Risk</th>

                  </tr>

                </thead>

                <tbody>

                  {financial_transactions.map((txn, idx) => (

                      <tr key={idx} style={{ borderBottom: '1px solid #334155', color: '#f8fafc' }}>

                        <td style={{ padding: '12px 15px' }}>{txn.id}</td>

                        <td style={{ padding: '12px 15px' }}>{txn.from}</td>

                        <td style={{ padding: '12px 15px' }}>{txn.to}</td>

                        <td style={{ padding: '12px 15px', fontWeight: 'bold' }}>{txn.amount}</td>

                        <td style={{ padding: '12px 15px', fontWeight: 'bold', color: txn.risk === 'High' ? '#ef4444' : (txn.risk === 'Medium' ? '#f59e0b' : '#10b981') }}>

                            {txn.risk}

                        </td>

                      </tr>

                  ))}

                </tbody>

              </table>

            </div>

          </div>

      )}



      {timeline && timeline.length > 0 && (

          <div style={sectionStyle}>

            <h4 style={h4Style}>Investigation Timeline</h4>

            <ul style={{ listStyleType: 'none', padding: 0, margin: 0 }}>

                {timeline.map((item, idx) => (

                    <li key={idx} style={{ padding: '10px 0', borderBottom: idx < timeline.length - 1 ? '1px solid #334155' : 'none', display: 'flex', alignItems: 'center' }}>

                        <span style={{ display: 'inline-block', width: '12px', height: '12px', borderRadius: '50%', backgroundColor: item.status === 'completed' ? '#10b981' : '#f59e0b', marginRight: '15px' }}></span>

                        <span style={{ color: '#f8fafc', flex: 1 }}>{item.event}</span>

                        <span style={{ color: '#94a3b8', fontSize: '0.85rem', textTransform: 'uppercase' }}>{item.status}</span>

                    </li>

                ))}

            </ul>

          </div>

      )}



      {compliance_checklist && compliance_checklist.length > 0 && (

          <div style={sectionStyle}>

            <h4 style={h4Style}>Compliance Checklist</h4>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '15px' }}>

                {compliance_checklist.map((item, idx) => (

                    <div key={idx} style={{ display: 'flex', alignItems: 'center', backgroundColor: '#0f172a', padding: '10px 15px', borderRadius: '6px', border: '1px solid #334155' }}>

                        <input type="checkbox" checked={item.completed} readOnly style={{ marginRight: '10px' }} />

                        <span style={{ color: item.completed ? '#f8fafc' : '#94a3b8', textDecoration: item.completed ? 'none' : 'none' }}>

                            {item.task || 'Unknown Task'}

                        </span>

                    </div>

                ))}

            </div>

          </div>

      )}



      {evidence && evidence.length > 0 && (

          <div style={sectionStyle}>

            <h4 style={h4Style}>Evidence & Integrity</h4>

            <ul style={{ listStyleType: 'none', padding: 0, margin: 0 }}>

                {evidence.map((item, idx) => (

                    <li key={idx} style={{ padding: '10px 0', borderBottom: idx < evidence.length - 1 ? '1px solid #334155' : 'none' }}>

                        <div style={{ color: '#f8fafc', fontWeight: 'bold', marginBottom: '5px' }}>{item.item}</div>

                        <div style={{ color: '#94a3b8', fontSize: '0.85rem', fontFamily: 'monospace' }}>Hash: {item.hash}</div>

                    </li>

                ))}

            </ul>

          </div>

      )}



      {audit_logs && audit_logs.length > 0 && (

          <div style={sectionStyle}>

            <h4 style={h4Style}>Audit Logs</h4>

            <ul style={{ listStyleType: 'none', padding: 0, margin: 0 }}>

                {audit_logs.map((log, idx) => (

                    <li key={idx} style={{ backgroundColor: '#0f172a', padding: '12px 15px', borderRadius: '6px', border: '1px solid #334155', marginBottom: '10px', color: '#cbd5e1', display: 'flex', alignItems: 'center', gap: '10px' }}>

                        <span style={{ color: '#38bdf8', fontWeight: 'bold', fontSize: '0.9rem' }}>[{log.timestamp || 'No Time'}]</span> 

                        <span style={{ flex: 1 }}>{log.action || 'Unknown Action'}</span>

                        <span style={{ fontSize: '0.85rem', color: '#94a3b8' }}>by <span style={{ color: '#e2e8f0', fontWeight: 'bold' }}>{log.user || 'System'}</span></span>

                    </li>

                ))}

            </ul>

          </div>

      )}

        </>

      )}

    </div>

  );

}

