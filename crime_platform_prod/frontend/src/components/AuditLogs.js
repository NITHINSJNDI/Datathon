import React, { useState, useEffect } from 'react';

import { Search } from 'lucide-react';



export default function AuditLogs() {

  const [data, setData] = useState(null);

  const [loading, setLoading] = useState(true);

  const [searchQuery, setSearchQuery] = useState('');



  useEffect(() => {

    fetch('/server/api-backend/api/v1/analytics/audit')

      .then(res => res.json())

      .then(json => {

        setData(json);

        setLoading(false);

      })

      .catch(err => {

        console.error('Failed to fetch audit logs data:', err);

        setLoading(false);

      });

  }, []);



  if (loading) return <div style={{ padding: '30px', color: '#38bdf8', height: '100%', backgroundColor: '#0f172a' }}>Loading Audit Logs...</div>;

  if (!data) return <div style={{ padding: '30px', color: '#ef4444', height: '100%', backgroundColor: '#0f172a' }}>Error loading data.</div>;



  const filteredLogs = (data.logs || []).filter(log => 

    log.action.toLowerCase().includes(searchQuery.toLowerCase()) || 

    log.user.toLowerCase().includes(searchQuery.toLowerCase())

  );



  return (

    <div style={{ padding: '20px', color: '#f8fafc', height: '100%', overflowY: 'auto' }}>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '20px' }}>

        <div>

          <h2 style={{ color: '#38bdf8', margin: '0 0 10px 0' }}>Secure Role-Based Governance & Audit Logs</h2>

          <p style={{ color: '#94a3b8', margin: 0 }}>Traceability and accountability ledger. Displays real-time ABAC (Attribute-Based Access Control) filter applications.</p>

        </div>

        

        <div style={{ display: 'flex', alignItems: 'center', backgroundColor: '#0f172a', border: '1px solid #334155', borderRadius: '6px', padding: '5px 15px', minWidth: '300px' }}>

          <Search size={18} color="#64748b" style={{ marginRight: '10px' }} />

          <input 

            type="text" 

            placeholder="Search by Case ID, Action, or User..."

            value={searchQuery}

            onChange={(e) => setSearchQuery(e.target.value)}

            style={{ backgroundColor: 'transparent', border: 'none', color: '#f8fafc', outline: 'none', width: '100%', padding: '5px 0' }}

          />

        </div>

      </div>

      

      <div style={{ backgroundColor: '#1e293b', borderRadius: '8px', border: '1px solid #334155', overflow: 'hidden' }}>

        <table style={{ width: '100%', textAlign: 'left', borderCollapse: 'collapse' }}>

          <thead>

            <tr style={{ backgroundColor: '#0f172a', borderBottom: '1px solid #334155' }}>

              <th style={{ padding: '15px', color: '#94a3b8' }}>Timestamp</th>

              <th style={{ padding: '15px', color: '#94a3b8' }}>User Entity</th>

              <th style={{ padding: '15px', color: '#94a3b8' }}>Role Token</th>

              <th style={{ padding: '15px', color: '#94a3b8' }}>System Action</th>

              <th style={{ padding: '15px', color: '#94a3b8' }}>ABAC Masking Active</th>

            </tr>

          </thead>

          <tbody>

            {filteredLogs.length > 0 ? filteredLogs.map((log, i) => (

              <tr key={i} style={{ borderBottom: '1px solid #334155' }}>

                <td style={{ padding: '15px', color: '#cbd5e1', fontSize: '0.9rem' }}>{log.time}</td>

                <td style={{ padding: '15px', fontWeight: 'bold' }}>{log.user}</td>

                <td style={{ padding: '15px' }}>

                  <span style={{ 

                    padding: '4px 8px', borderRadius: '4px', fontSize: '0.75rem',

                    backgroundColor: log.role === 'Policymaker' ? '#9333ea' : log.role === 'Investigator' ? '#0284c7' : '#059669', color: 'white'

                  }}>{log.role}</span>

                </td>

                <td style={{ padding: '15px', color: '#f8fafc', fontSize: '0.9rem' }}>{log.action}</td>

                <td style={{ padding: '15px' }}>

                  {log.masked ? 

                    <span style={{ color: '#f59e0b', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '5px' }}>🛡️ DATA REDACTED</span> : 

                    <span style={{ color: '#10b981', fontSize: '0.8rem' }}>UNRESTRICTED</span>}

                </td>

              </tr>

            )) : (

              <tr>

                <td colSpan="5" style={{ padding: '30px', textAlign: 'center', color: '#64748b' }}>No logs match your search.</td>

              </tr>

            )}

          </tbody>

        </table>

      </div>

    </div>

  );

}

