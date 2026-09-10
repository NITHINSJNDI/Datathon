import React, { useState, useEffect } from 'react';

import { Search, Brain, Layers, CheckSquare, AlertTriangle, AlertCircle, FileText, CheckCircle2, Crosshair, ChevronRight } from 'lucide-react';



export default function InvestigatorSupport({ caseId, setCaseId }) {

  const [data, setData] = useState(null);

  const [loading, setLoading] = useState(true);

  const [localSearch, setLocalSearch] = useState(caseId || '');



  useEffect(() => {

    setLoading(true);

    fetch(`/server/api-backend/api/v1/analytics/investigator?case_id=${caseId}`)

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

        console.error('Failed to fetch investigator support data:', err);

        setLoading(false);

      });

  }, [caseId]);



  const glassStyle = {

    background: 'rgba(10, 17, 32, 0.65)',

    backdropFilter: 'blur(12px)',

    border: '1px solid rgba(0, 243, 255, 0.15)',

    boxShadow: '0 8px 32px 0 rgba(0, 0, 0, 0.5), inset 0 0 20px rgba(0, 243, 255, 0.05)',

    borderRadius: '16px',

    padding: '25px',

    position: 'relative',

    overflow: 'hidden',

    display: 'flex',

    flexDirection: 'column',

    transition: 'transform 0.3s ease, box-shadow 0.3s ease',

  };



  const glowText = {

    color: '#00f3ff',

    textShadow: '0 0 10px rgba(0, 243, 255, 0.5)',

    letterSpacing: '2px',

    textTransform: 'uppercase',

  };



  if (loading) return (

    <div style={{ padding: '30px', color: '#00f3ff', height: '100%', backgroundColor: 'transparent', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>

      <div style={{ position: 'relative', display: 'flex', justifyContent: 'center', alignItems: 'center', marginBottom: '30px' }}>

        <div style={{ position: 'absolute', width: '120px', height: '120px', border: '2px solid rgba(0,243,255,0.2)', borderRadius: '50%', animation: 'pulse-green 2s infinite', borderTopColor: '#00f3ff' }}></div>

        <Brain size={56} style={{ color: '#00f3ff', filter: 'drop-shadow(0 0 15px rgba(0,243,255,0.8))' }} />

      </div>

      <h2 style={{ ...glowText, fontSize: '1.5rem', marginBottom: '10px' }}>NEURAL LINK ESTABLISHED</h2>

      <p style={{ color: '#64748b', fontSize: '1rem', letterSpacing: '1px' }}>Synthesizing TF-IDF Vectors & AI Insights...</p>

    </div>

  );

  

  if (!data || data.error) return <div style={{ padding: '30px', color: '#ef4444', height: '100%' }}>Error loading case: {data?.error || "Unknown Error"}</div>;



  const { activeCase = "", analysis = { aiSummary: [], recommendations: [], missingEvidence: [], similarCases: [] } } = data || {};



  return (

    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', color: '#e2e8f0', overflowY: 'auto', paddingBottom: '40px' }}>

      

      <div style={{ padding: '25px 40px', background: 'linear-gradient(90deg, rgba(5,11,20,1) 0%, rgba(10,17,32,0.9) 100%)', borderBottom: '1px solid rgba(0,243,255,0.2)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', position: 'sticky', top: 0, zIndex: 10 }}>

        <div>

          <h2 style={{ ...glowText, margin: '0 0 8px 0', fontSize: '1.8rem', display: 'flex', alignItems: 'center', gap: '15px' }}>

            <Crosshair size={28} color="#00f3ff" />

            AI Investigator Protocol

          </h2>

          <p style={{ color: '#94a3b8', margin: 0, fontSize: '0.95rem', letterSpacing: '1px' }}>Powered by Catalyst QuickML & Vector Search Engine</p>

        </div>

        

        <form 

          onSubmit={(e) => {

            e.preventDefault();

            if (localSearch.trim() && setCaseId) {

              setCaseId(localSearch.trim());

            }

          }}

          style={{ display: 'flex', alignItems: 'center', boxShadow: '0 0 15px rgba(0,243,255,0.1)' }}

        >

          <input 

            type="text" 

            placeholder="ACCESS CASE ID..."

            value={localSearch}

            onChange={(e) => setLocalSearch(e.target.value)}

            style={{ padding: '12px 18px', borderRadius: '4px 0 0 4px', border: '1px solid rgba(0,243,255,0.3)', backgroundColor: 'rgba(5,11,20,0.8)', color: '#00f3ff', outline: 'none', width: '250px', fontSize: '1rem', letterSpacing: '1px', textTransform: 'uppercase' }}

          />

          <button type="submit" style={{ padding: '12px 20px', borderRadius: '0 4px 4px 0', border: '1px solid #00f3ff', backgroundColor: 'rgba(0,243,255,0.1)', color: '#00f3ff', cursor: 'pointer', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '8px', transition: 'all 0.2s', ':hover': { backgroundColor: '#00f3ff', color: '#000' } }}>

            <Search size={18} /> LOAD

          </button>

        </form>

      </div>



      <div style={{ padding: '30px 40px', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(500px, 1fr))', gap: '30px', maxWidth: '1800px', margin: '0 auto', width: '100%' }}>

        

        {/* AI CASE SUMMARY */}

        <div style={{ ...glassStyle, gridColumn: '1 / -1' }} className="hover-glow">

          <div style={{ position: 'absolute', top: 0, right: 0, width: '200px', height: '200px', background: 'radial-gradient(circle, rgba(0,243,255,0.15) 0%, transparent 70%)', pointerEvents: 'none' }}></div>

          <h3 style={{ margin: '0 0 25px 0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>

            <span style={{ ...glowText, display: 'flex', alignItems: 'center', gap: '12px', fontSize: '1.2rem' }}>

              <FileText size={24} color="#00f3ff" />

              Intelligence Briefing

            </span>

            <span style={{ backgroundColor: 'rgba(0,243,255,0.1)', border: '1px solid #00f3ff', padding: '6px 15px', borderRadius: '4px', fontSize: '0.9rem', color: '#00f3ff', letterSpacing: '2px', boxShadow: '0 0 10px rgba(0,243,255,0.2)' }}>

              {activeCase}

            </span>

          </h3>

          

          <div style={{ display: 'grid', gap: '15px' }}>

            {analysis.aiSummary.map((point, i) => (

              <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: '15px', backgroundColor: 'rgba(0,0,0,0.3)', padding: '15px 20px', borderRadius: '8px', borderLeft: '3px solid #00f3ff' }}>

                <ChevronRight size={20} color="#00f3ff" style={{ marginTop: '2px', flexShrink: 0 }} />

                <span style={{ fontSize: '1.05rem', color: '#e2e8f0', lineHeight: '1.6', fontFamily: 'sans-serif' }}>{point}</span>

              </div>

            ))}

          </div>

        </div>



        {/* AI RECOMMENDATIONS */}

        <div style={{ ...glassStyle, borderTop: '3px solid #10b981' }}>

          <h3 style={{ margin: '0 0 25px 0', ...glowText, color: '#10b981', textShadow: '0 0 10px rgba(16,185,129,0.5)', display: 'flex', alignItems: 'center', gap: '12px' }}>

            <CheckSquare size={24} color="#10b981" />

            Tactical Recommendations

          </h3>

          

          <div style={{ display: 'flex', flexDirection: 'column', gap: '18px', flex: 1 }}>

            {analysis.recommendations.map((rec, idx) => (

              <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '18px', backgroundColor: 'rgba(16,185,129,0.05)', padding: '18px', borderRadius: '8px', border: '1px solid rgba(16,185,129,0.2)', transition: 'transform 0.2s', cursor: 'default' }}>

                <div style={{ backgroundColor: 'rgba(16,185,129,0.15)', width: '36px', height: '36px', borderRadius: '50%', display: 'flex', justifyContent: 'center', alignItems: 'center', flexShrink: 0, border: '1px solid rgba(16,185,129,0.5)', boxShadow: '0 0 10px rgba(16,185,129,0.2)' }}>

                  <CheckCircle2 size={20} color="#10b981" />

                </div>

                <span style={{ color: '#f8fafc', fontSize: '1.05rem', flex: 1, lineHeight: '1.5', fontFamily: 'sans-serif' }}>{rec}</span>

              </div>

            ))}

          </div>

        </div>



        {/* MISSING EVIDENCE DETECTION */}

        <div style={{ ...glassStyle, borderTop: '3px solid #ef4444' }}>

          <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', background: 'radial-gradient(circle at bottom right, rgba(239, 68, 68, 0.1) 0%, transparent 60%)', pointerEvents: 'none' }}></div>

          <h3 style={{ margin: '0 0 25px 0', ...glowText, color: '#ef4444', textShadow: '0 0 10px rgba(239,68,68,0.5)', display: 'flex', alignItems: 'center', gap: '12px' }}>

            <AlertTriangle size={24} color="#ef4444" />

            Evidence Gap Analysis

          </h3>

          

          <div style={{ display: 'flex', flexDirection: 'column', gap: '18px', flex: 1, position: 'relative', zIndex: 1 }}>

            {analysis.missingEvidence.map((missing, idx) => (

              <div key={idx} style={{ display: 'flex', alignItems: 'flex-start', gap: '18px', backgroundColor: 'rgba(239,68,68,0.05)', border: '1px solid rgba(239,68,68,0.2)', padding: '18px', borderRadius: '8px' }}>

                <AlertCircle size={22} color="#ef4444" style={{ marginTop: '2px', flexShrink: 0 }} />

                <span style={{ color: '#f8fafc', fontSize: '1.05rem', lineHeight: '1.5', fontFamily: 'sans-serif' }}>{missing}</span>

              </div>

            ))}

          </div>

          <p style={{ marginTop: '25px', fontSize: '0.85rem', color: '#94a3b8', lineHeight: '1.5', position: 'relative', zIndex: 1, borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: '15px' }}>

            > SYSTEM WARNING: Missing artifacts detected against standard SOPs. Address immediately to preserve chain of custody.

          </p>

        </div>



        {/* SIMILAR PAST CASES (VECTOR SEARCH) */}

        <div style={{ ...glassStyle, gridColumn: '1 / -1', borderTop: '3px solid #a855f7' }}>

          <h3 style={{ margin: '0 0 25px 0', ...glowText, color: '#a855f7', textShadow: '0 0 10px rgba(168,85,247,0.5)', display: 'flex', alignItems: 'center', gap: '12px' }}>

            <Layers size={24} color="#a855f7" />

            Vector Search: Historical Pattern Matching

          </h3>

          

          {analysis.similarCases && analysis.similarCases.length > 0 ? (

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', gap: '20px', flex: 1 }}>

              {analysis.similarCases.map((sim, idx) => (

                <div key={idx} style={{ backgroundColor: 'rgba(0,0,0,0.4)', border: '1px solid rgba(168,85,247,0.3)', borderRadius: '12px', padding: '20px', display: 'flex', flexDirection: 'column', position: 'relative', overflow: 'hidden' }}>

                  <div style={{ position: 'absolute', top: 0, left: 0, width: `${sim.match_percent}%`, height: '3px', background: 'linear-gradient(90deg, #a855f7, #c084fc)' }}></div>

                  

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>

                    <strong style={{ color: '#00f3ff', fontSize: '1.2rem', letterSpacing: '1px' }}>{sim.case_id}</strong>

                    <div style={{ backgroundColor: 'rgba(168, 85, 247, 0.15)', color: '#c084fc', border: '1px solid #a855f7', padding: '6px 12px', borderRadius: '20px', fontSize: '0.9rem', fontWeight: 'bold', boxShadow: '0 0 10px rgba(168,85,247,0.2)' }}>

                      {sim.match_percent}% MATCH

                    </div>

                  </div>

                  

                  <div style={{ marginBottom: '20px', flex: 1 }}>

                    <span style={{ fontSize: '0.85rem', color: '#64748b', textTransform: 'uppercase', letterSpacing: '1px', display: 'block', marginBottom: '10px' }}>Correlation Vectors</span>

                    <ul style={{ margin: 0, padding: 0, listStyleType: 'none', display: 'flex', flexDirection: 'column', gap: '8px' }}>

                      {sim.reasons.map((reason, i) => (

                        <li key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', color: '#cbd5e1', fontSize: '0.95rem', lineHeight: '1.4', fontFamily: 'sans-serif' }}>

                          <span style={{ color: '#a855f7', marginTop: '2px' }}>⚡</span> {reason}

                        </li>

                      ))}

                    </ul>

                  </div>

                  

                  <div style={{ backgroundColor: 'rgba(168,85,247,0.05)', padding: '12px 15px', borderRadius: '8px', borderLeft: '4px solid #a855f7' }}>

                    <span style={{ fontSize: '0.8rem', color: '#94a3b8', display: 'block', marginBottom: '5px', textTransform: 'uppercase', letterSpacing: '1px' }}>Historical Outcome</span>

                    <strong style={{ color: '#f8fafc', fontSize: '0.95rem', fontFamily: 'sans-serif' }}>{sim.outcome}</strong>

                  </div>

                </div>

              ))}

            </div>

          ) : (

            <div style={{ padding: '30px', textAlign: 'center', color: '#64748b', border: '1px dashed rgba(168,85,247,0.3)', borderRadius: '8px' }}>

              No high-confidence historical matches found in the vector database.

            </div>

          )}

        </div>



      </div>

      

      {/* Global styles for this component injected directly */}

      <style>{`

        .hover-glow:hover {

          box-shadow: 0 8px 32px 0 rgba(0, 243, 255, 0.2), inset 0 0 20px rgba(0, 243, 255, 0.1) !important;

        }

        button:hover {

          background-color: rgba(0,243,255,0.2) !important;

          box-shadow: 0 0 15px rgba(0,243,255,0.4);

        }

      `}</style>

    </div>

  );

}



