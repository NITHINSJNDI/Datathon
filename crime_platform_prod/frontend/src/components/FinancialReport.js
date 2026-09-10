import React, { useEffect, useRef, useState } from 'react';

import cytoscape from 'cytoscape';

import { AlertCircle, CheckCircle2, Circle, TrendingUp, ShieldAlert, List, ArrowRight, Search } from 'lucide-react';



export default function FinancialReport({ caseId, setCaseId }) {

  const [data, setData] = useState(null);

  const [loading, setLoading] = useState(true);

  const [availableCases, setAvailableCases] = useState([]);

  const [localSearch, setLocalSearch] = useState(caseId);

  const cyRef = useRef(null);

  const containerRef = useRef(null);



  useEffect(() => {

    fetch('/server/api-backend/api/v1/cases')

      .then(res => res.json())

      .then(d => {

        if (d && d.cases) {

          setAvailableCases(d.cases);

        }

      })

      .catch(err => console.error('Failed to fetch cases list', err));

  }, []);



  useEffect(() => {

    setLoading(true);

    fetch(`/server/api-backend/api/v1/analytics/finance_report?case_id=${caseId}`)

      .then(res => res.json())

      .then(json => {

        if (json && (json.detail || json.status === "failure")) {

            setData({});

        } else {

            setData(json);

        }

        setLoading(false);

      })

      .catch(err => {

        console.error('Failed to fetch finance report:', err);

        setLoading(false);

      });

  }, [caseId]);



  useEffect(() => {

    if (!data || !containerRef.current) return;



    if (cyRef.current) {

      cyRef.current.destroy();

    }



    const themeColor = '#10b981'; // Green for financial



    cyRef.current = cytoscape({

      container: containerRef.current,

      elements: data.moneyTrailElements,

      style: [

        {

          selector: 'node',

          style: {

            'background-color': '#1e293b',

            'border-width': 2,

            'border-color': themeColor,

            'label': 'data(label)',

            'color': '#f8fafc',

            'font-family': 'system-ui, sans-serif',

            'font-size': '12px',

            'font-weight': 'bold',

            'text-valign': 'bottom',

            'text-margin-y': '8px',

            'width': 40,

            'height': 40,

            'text-background-color': '#0f172a',

            'text-background-opacity': 0.8,

            'text-background-padding': '4px',

            'text-background-shape': 'roundrectangle'

          }

        },

        {

          selector: 'node[type="person"]',

          style: { 'shape': 'ellipse', 'border-color': '#ef4444' }

        },

        {

          selector: 'node[type="account"]',

          style: { 'shape': 'round-rectangle', 'border-color': '#10b981' }

        },

        {

          selector: 'node[type="crypto"]',

          style: { 'shape': 'diamond', 'border-color': '#f59e0b' }

        },

        {

          selector: 'edge',

          style: {

            'width': 2,

            'line-color': '#475569',

            'target-arrow-color': '#475569',

            'target-arrow-shape': 'triangle',

            'curve-style': 'bezier',

            'label': 'data(label)',

            'font-size': '11px',

            'color': '#10b981',

            'text-background-color': '#1e293b',

            'text-background-opacity': 1,

            'text-background-padding': '3px'

          }

        }

      ],

      layout: {

        name: 'breadthfirst',

        directed: true,

        padding: 50,

        spacingFactor: 1.5

      }

    });



    return () => {

      if (cyRef.current) cyRef.current.destroy();

    };

  }, [data]);



  if (loading) return <div style={{ padding: '30px', color: '#10b981', backgroundColor: '#0f172a', height: '100%' }}>Loading Financial Data...</div>;

  if (!data || Object.keys(data).length === 0) return <div style={{ padding: '30px', color: '#ef4444', backgroundColor: '#0f172a', height: '100%' }}>No financial data found.</div>;



  return (

    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', backgroundColor: '#0f172a', color: '#f8fafc', overflowY: 'auto' }}>

      

      <div style={{ padding: '20px 30px', backgroundColor: '#1e293b', borderBottom: '1px solid #334155', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>

        <div>

          <h2 style={{ color: '#10b981', margin: '0 0 5px 0', display: 'flex', alignItems: 'center', gap: '10px' }}>

            <TrendingUp size={24} />

            Financial Investigation Report

          </h2>

          <p style={{ color: '#94a3b8', margin: 0, fontSize: '0.9rem' }}>Detection of financial transactions linked to criminal activities & money trail.</p>

        </div>

        

        <form 

          onSubmit={(e) => {

            e.preventDefault();

            if (localSearch.trim() && setCaseId) {

              setCaseId(localSearch.trim());

            }

          }}

          style={{ display: 'flex', alignItems: 'center' }}

        >

          <select 

            value={caseId || ''}

            onChange={(e) => {

              if (setCaseId) setCaseId(e.target.value);

            }}

            style={{ padding: '8px 12px', borderRadius: '4px', border: '1px solid #10b981', backgroundColor: '#0f172a', color: '#f8fafc', outline: 'none', width: '250px', fontSize: '0.9rem' }}

          >

            <option value="">-- Select a Registered FIR Case --</option>

            {availableCases.map(c => (

              <option key={c.case_id} value={c.case_id}>{c.case_id} ({c.crime_type})</option>

            ))}

          </select>

        </form>

      </div>



      <div style={{ padding: '20px 30px', display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '20px' }}>

        

        {/* LEFT COLUMN */}

        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>

          

          {/* TRANSACTIONS TABLE */}

          <div style={{ backgroundColor: '#1e293b', borderRadius: '8px', border: '1px solid #334155', padding: '20px' }}>

            <h3 style={{ margin: '0 0 15px 0', color: '#f8fafc', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '1.1rem' }}>

              <List size={18} color="#38bdf8" />

              Transaction Table

            </h3>

            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>

              <thead>

                <tr style={{ borderBottom: '1px solid #475569', color: '#94a3b8', textAlign: 'left' }}>

                  <th style={{ padding: '10px 5px' }}>Transaction ID</th>

                  <th style={{ padding: '10px 5px' }}>From</th>

                  <th style={{ padding: '10px 5px' }}>To</th>

                  <th style={{ padding: '10px 5px' }}>Amount</th>

                  <th style={{ padding: '10px 5px' }}>Date</th>

                  <th style={{ padding: '10px 5px' }}>Risk</th>

                  <th style={{ padding: '10px 5px' }}>Linked Case</th>

                </tr>

              </thead>

              <tbody>

                {data.transactions.map((tx, idx) => (

                  <tr key={idx} style={{ borderBottom: '1px solid #334155' }}>

                    <td style={{ padding: '10px 5px', color: '#e2e8f0' }}>{tx.id}</td>

                    <td style={{ padding: '10px 5px', color: '#94a3b8' }}>{tx.from}</td>

                    <td style={{ padding: '10px 5px', color: '#94a3b8' }}>{tx.to}</td>

                    <td style={{ padding: '10px 5px', color: '#10b981', fontWeight: 'bold' }}>{tx.amount}</td>

                    <td style={{ padding: '10px 5px', color: '#94a3b8' }}>{tx.date}</td>

                    <td style={{ padding: '10px 5px' }}>

                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', color: tx.risk === 'High' ? '#ef4444' : '#10b981', backgroundColor: tx.risk === 'High' ? 'rgba(239,68,68,0.1)' : 'rgba(16,185,129,0.1)', padding: '2px 8px', borderRadius: '12px', fontSize: '0.8rem' }}>

                        <Circle fill={tx.risk === 'High' ? '#ef4444' : '#10b981'} size={8} />

                        {tx.risk}

                      </span>

                    </td>

                    <td style={{ padding: '10px 5px', color: '#38bdf8' }}>{tx.linkedCase}</td>

                  </tr>

                ))}

              </tbody>

            </table>

          </div>



          {/* MONEY TRAIL VISUALIZATION */}

          <div style={{ backgroundColor: '#1e293b', borderRadius: '8px', border: '1px solid #334155', padding: '20px', height: '400px', display: 'flex', flexDirection: 'column' }}>

            <h3 style={{ margin: '0 0 15px 0', color: '#f8fafc', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '1.1rem' }}>

              <TrendingUp size={18} color="#10b981" />

              Money Trail Visualization

            </h3>

            <div style={{ flex: 1, position: 'relative', border: '1px solid #0f172a', borderRadius: '4px', overflow: 'hidden' }}>

              <div ref={containerRef} style={{ width: '100%', height: '100%', position: 'absolute' }} />

            </div>

          </div>

        </div>



        {/* RIGHT COLUMN */}

        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>

          

          {/* AI FLAGS */}

          <div style={{ backgroundColor: '#1e293b', borderRadius: '8px', border: '1px solid #334155', padding: '20px' }}>

            <h3 style={{ margin: '0 0 15px 0', color: '#ef4444', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '1.1rem' }}>

              <ShieldAlert size={18} color="#ef4444" />

              AI/Rule-Based Flags

            </h3>

            <ul style={{ margin: 0, padding: 0, listStyleType: 'none', display: 'flex', flexDirection: 'column', gap: '10px' }}>

              {data.flags.map((flag, idx) => (

                <li key={idx} style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', fontSize: '0.9rem', color: '#cbd5e1', backgroundColor: 'rgba(239,68,68,0.05)', padding: '10px', borderRadius: '6px', border: '1px solid rgba(239,68,68,0.1)' }}>

                  <AlertCircle size={16} color="#ef4444" style={{ marginTop: '2px', flexShrink: 0 }} />

                  {flag}

                </li>

              ))}

            </ul>

          </div>



          {/* INVESTIGATION WORKFLOW */}

          <div style={{ backgroundColor: '#1e293b', borderRadius: '8px', border: '1px solid #334155', padding: '20px' }}>

            <h3 style={{ margin: '0 0 15px 0', color: '#f8fafc', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '1.1rem' }}>

              <CheckCircle2 size={18} color="#a855f7" />

              Investigation Workflow

            </h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>

              {data.workflow.map((step, idx) => (

                <React.Fragment key={idx}>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '10px', backgroundColor: step.status === 'COMPLETED' ? 'rgba(16,185,129,0.05)' : 'rgba(15,23,42,0.5)', borderRadius: '6px', border: `1px solid ${step.status === 'COMPLETED' ? 'rgba(16,185,129,0.2)' : 'rgba(51,65,85,0.5)'}` }}>

                    {step.status === 'COMPLETED' ? (

                      <CheckCircle2 size={18} color="#10b981" />

                    ) : (

                      <div style={{ width: '16px', height: '16px', border: '2px solid #64748b', borderRadius: '4px' }}></div>

                    )}

                    <span style={{ color: step.status === 'COMPLETED' ? '#e2e8f0' : '#94a3b8', fontSize: '0.9rem', fontWeight: step.status === 'COMPLETED' ? '500' : 'normal' }}>

                      {step.step}

                    </span>

                  </div>

                  {idx < data.workflow.length - 1 && (

                    <div style={{ paddingLeft: '14px', margin: '2px 0' }}>

                      <ArrowRight size={14} color="#475569" style={{ transform: 'rotate(90deg)' }} />

                    </div>

                  )}

                </React.Fragment>

              ))}

            </div>

          </div>

          

        </div>

      </div>

    </div>

  );

}

