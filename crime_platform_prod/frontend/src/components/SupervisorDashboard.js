import React, { useState, useEffect } from 'react';



export default function SupervisorDashboard({ globalCaseId, setGlobalCaseId }) {

  const [data, setData] = useState(null);

  const [loading, setLoading] = useState(true);

  const [localSearch, setLocalSearch] = useState(globalCaseId || '');

  const [error, setError] = useState(null);

  const [sensitiveData, setSensitiveData] = useState(null);

  const [loadingSensitive, setLoadingSensitive] = useState(false);

  const [sensitiveError, setSensitiveError] = useState('');



  useEffect(() => {

    fetchDashboardData(globalCaseId);

    setLocalSearch(globalCaseId);

    setSensitiveData(null);

    setSensitiveError('');

  }, [globalCaseId]);



  const fetchDashboardData = (caseId) => {

    setLoading(true);

    fetch(`/server/api-backend/api/v1/analytics/supervisor?case_id=${caseId}`)

      .then(res => res.json())

      .then(json => {

        if (json && Object.keys(json).length > 0) {

          setData(json);

          setError(null);

        } else {

          setError("Data not found for this case ID.");

        }

        setLoading(false);

      })

      .catch(err => {

        console.error('Failed to fetch supervisor data:', err);

        setError("Error connecting to server.");

        setLoading(false);

      });

  };



  const handleSearch = (e) => {

    e.preventDefault();

    if (localSearch.trim()) {

      setGlobalCaseId(localSearch.trim());

      fetchDashboardData(localSearch.trim());

      setSensitiveData(null);

      setSensitiveError('');

    }

  };



  const handleRevealSensitive = async () => {

    setLoadingSensitive(true);

    setSensitiveError('');

    try {

      const token = sessionStorage.getItem('jwt_token');

      const res = await fetch(`/server/api-backend/api/v1/cases/${data.caseData.caseId}/sensitive`, {

        headers: {

          'Authorization': `Bearer ${token}`

        }

      });

      if (res.ok) {

        const sensitiveInfo = await res.json();

        setSensitiveData(sensitiveInfo);

      } else {

        setSensitiveError("Unauthorized access.");

      }

    } catch (err) {

      setSensitiveError("Failed to fetch data.");

    } finally {

      setLoadingSensitive(false);

    }

  };

  const Card = ({ title, value, color }) => (

    <div style={{

      backgroundColor: '#1e293b',

      border: `1px solid ${color}`,

      borderRadius: '8px',

      padding: '20px',

      flex: 1,

      display: 'flex',

      flexDirection: 'column',

      justifyContent: 'center',

      alignItems: 'center',

      boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',

      transition: 'transform 0.2s',

      cursor: 'default'

    }}

    onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-5px)'}

    onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}>

      <h3 style={{ margin: 0, color: '#94a3b8', fontSize: '0.9rem', textAlign: 'center' }}>{title}</h3>

      <p style={{ margin: '10px 0 0 0', fontSize: '2rem', fontWeight: 'bold', color: color }}>{value}</p>

    </div>

  );



  const SectionTitle = ({ title }) => (

    <h3 style={{ color: '#38bdf8', borderBottom: '1px solid #334155', paddingBottom: '10px', marginTop: '30px' }}>{title}</h3>

  );



  return (

    <div style={{ padding: '20px', color: '#f8fafc', height: '100%', overflowY: 'auto', boxSizing: 'border-box' }}>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>

        <div>

          <h2 style={{ color: '#38bdf8', margin: '0 0 5px 0' }}>Supervisor Dashboard</h2>

          <p style={{ color: '#94a3b8', margin: 0 }}>Comprehensive oversight and case auditing.</p>

        </div>

        <form onSubmit={handleSearch} style={{ display: 'flex', gap: '10px' }}>

          <input 

            type="text" 

            value={localSearch}

            onChange={(e) => setLocalSearch(e.target.value)}

            placeholder="Search Case ID..."

            style={{

              padding: '10px 15px',

              borderRadius: '6px',

              border: '1px solid #334155',

              backgroundColor: '#0f172a',

              color: 'white',

              outline: 'none'

            }}

          />

          <button type="submit" style={{

            padding: '10px 20px',

            backgroundColor: '#0ea5e9',

            color: 'white',

            border: 'none',

            borderRadius: '6px',

            cursor: 'pointer',

            fontWeight: 'bold',

            transition: 'background 0.2s'

          }}

          onMouseEnter={(e) => e.target.style.backgroundColor = '#0284c7'}

          onMouseLeave={(e) => e.target.style.backgroundColor = '#0ea5e9'}>

            Search

          </button>

        </form>

      </div>



      {loading && <div style={{ color: '#38bdf8', padding: '20px' }}>Loading dashboard...</div>}

      

      {!loading && error && <div style={{ color: '#ef4444', padding: '20px', backgroundColor: '#450a0a', borderRadius: '8px' }}>{error}</div>}



      {!loading && !error && data && (

        <>

          {/* Global Stats */}

          <div style={{ display: 'flex', gap: '20px', marginBottom: '30px', flexWrap: 'wrap' }}>

            <Card title="Total Cases" value={data.globalStats?.totalCases || 0} color="#38bdf8" />

            <Card title="Cases Convicted" value={data.globalStats?.casesConvicted || 0} color="#10b981" />

            <Card title="Audit Logs Today" value={data.globalStats?.auditLogsToday || 0} color="#f59e0b" />

          </div>



          {data.caseData ? (

            <div style={{ backgroundColor: '#0f172a', padding: '20px', borderRadius: '12px', border: '1px solid #1e293b' }}>

              <h3 style={{ margin: '0 0 20px 0', color: '#e2e8f0' }}>Details for Case: <span style={{ color: '#38bdf8' }}>{data.caseData.caseId}</span></h3>

              

              <div style={{ backgroundColor: '#1e293b', padding: '20px', borderRadius: '8px', marginBottom: '30px', border: '1px solid #334155' }}>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>

                  <h4 style={{ margin: 0, color: '#f8fafc' }}>Restricted Case Details</h4>

                  {!sensitiveData && (

                    <button 

                      onClick={handleRevealSensitive}

                      disabled={loadingSensitive}

                      style={{

                        padding: '6px 12px', backgroundColor: '#ef4444', color: 'white', border: 'none', borderRadius: '4px', cursor: loadingSensitive ? 'not-allowed' : 'pointer'

                      }}

                    >

                      {loadingSensitive ? 'Verifying...' : 'View'}

                    </button>

                  )}

                </div>

                {sensitiveError && <p style={{ color: '#ef4444', fontSize: '0.85rem' }}>{sensitiveError}</p>}

                <div style={{ display: 'grid', gridTemplateColumns: '150px 1fr', gap: '10px', color: '#94a3b8' }}>

                  <strong>Victim Name:</strong>

                  <span>{sensitiveData ? sensitiveData.victim_name : '********'}</span>

                  

                  <strong>Phone Number:</strong>

                  <span>{sensitiveData ? sensitiveData.phone_number : '**********'}</span>

                  

                  <strong>Address:</strong>

                  <span>{sensitiveData ? sensitiveData.address : '**************'}</span>

                </div>

              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '30px' }}>

                {/* Timeline */}

                <div>

                  <SectionTitle title="Case Activity Timeline" />

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '15px', marginTop: '20px' }}>

                    {data.caseData.timeline?.map((item, idx) => (

                      <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>

                        <div style={{ 

                          width: '12px', height: '12px', borderRadius: '50%', 

                          backgroundColor: item.status === 'completed' ? '#10b981' : '#f59e0b',

                          boxShadow: `0 0 10px ${item.status === 'completed' ? '#10b981' : '#f59e0b'}`

                        }}></div>

                        <div style={{ flex: 1, padding: '10px 15px', backgroundColor: '#1e293b', borderRadius: '6px', borderLeft: `3px solid ${item.status === 'completed' ? '#10b981' : '#f59e0b'}` }}>

                          {item.event}

                        </div>

                      </div>

                    ))}

                  </div>

                </div>



                {/* Checklist */}

                <div>

                  <SectionTitle title="Investigation Compliance Checklist" />

                  <div style={{ marginTop: '20px', backgroundColor: '#1e293b', borderRadius: '8px', padding: '20px' }}>

                    {data.caseData.complianceChecklist?.map((item, idx) => (

                      <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '15px' }}>

                        <div style={{ 

                          width: '20px', height: '20px', borderRadius: '4px', 

                          backgroundColor: item.completed ? '#10b981' : 'transparent',

                          border: `2px solid ${item.completed ? '#10b981' : '#64748b'}`,

                          display: 'flex', justifyContent: 'center', alignItems: 'center',

                          color: '#0f172a', fontWeight: 'bold', fontSize: '12px'

                        }}>

                          {item.completed ? '✓' : ''}

                        </div>

                        <span style={{ color: item.completed ? '#cbd5e1' : '#94a3b8', textDecoration: item.completed ? 'line-through' : 'none' }}>

                          {item.task}

                        </span>

                      </div>

                    ))}

                  </div>

                </div>

              </div>



              {/* Evidence Integrity */}

              <SectionTitle title="Evidence Integrity" />

              <div style={{ backgroundColor: '#1e293b', borderRadius: '8px', overflow: 'hidden', marginTop: '15px' }}>

                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>

                  <thead style={{ backgroundColor: '#0f172a' }}>

                    <tr>

                      <th style={{ padding: '12px 15px', color: '#94a3b8' }}>Evidence</th>

                      <th style={{ padding: '12px 15px', color: '#94a3b8' }}>Uploaded By</th>

                      <th style={{ padding: '12px 15px', color: '#94a3b8' }}>Upload Date</th>

                      <th style={{ padding: '12px 15px', color: '#94a3b8' }}>Status</th>

                    </tr>

                  </thead>

                  <tbody>

                    {data.caseData.evidenceIntegrity?.map((item, idx) => (

                      <tr key={idx} style={{ borderBottom: '1px solid #334155' }}>

                        <td style={{ padding: '12px 15px' }}>{item.evidence}</td>

                        <td style={{ padding: '12px 15px' }}>{item.uploadedBy}</td>

                        <td style={{ padding: '12px 15px' }}>{item.uploadDate}</td>

                        <td style={{ padding: '12px 15px' }}>

                          <span style={{ 

                            padding: '4px 8px', borderRadius: '4px', fontSize: '0.8rem',

                            backgroundColor: item.status === 'Verified' ? 'rgba(16, 185, 129, 0.2)' : 'rgba(245, 158, 11, 0.2)',

                            color: item.status === 'Verified' ? '#10b981' : '#f59e0b'

                          }}>

                            {item.status}

                          </span>

                        </td>

                      </tr>

                    ))}

                  </tbody>

                </table>

              </div>





            </div>

          ) : (

            <div style={{ padding: '30px', textAlign: 'center', backgroundColor: '#1e293b', borderRadius: '8px', color: '#94a3b8' }}>

              No case-specific data found for the searched ID. Ensure the Case ID is correct.

            </div>

          )}

        </>

      )}

    </div>

  );

}

