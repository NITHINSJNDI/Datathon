import React, { useState, useEffect } from 'react';

import { TrendingUp, AlertTriangle, Users, Clock, ArrowRight, Activity, ShieldAlert, AlertCircle } from 'lucide-react';



export default function EmergingTrends() {

  const [selectedCrimeType, setSelectedCrimeType] = useState('');

  const [selectedGang, setSelectedGang] = useState('');

  const [data, setData] = useState(null);

  const [loading, setLoading] = useState(true);



  useEffect(() => {

    fetch('/server/api-backend/api/v1/analytics/emerging')

      .then(res => res.json())

      .then(json => {

        setData(json);

        if (json.repeatCrimeData && Object.keys(json.repeatCrimeData).length > 0) {

          setSelectedCrimeType(Object.keys(json.repeatCrimeData)[0]);

        }

        if (json.gangData && Object.keys(json.gangData).length > 0) {

          setSelectedGang(Object.keys(json.gangData)[0]);

        }

        setLoading(false);

      })

      .catch(err => {

        console.error("Failed to fetch emerging trends:", err);

        setLoading(false);

      });

  }, []);



  if (loading) return <div style={{ padding: '30px', color: '#38bdf8', height: '100%', backgroundColor: '#0f172a' }}>Loading Trends...</div>;

  if (!data) return <div style={{ padding: '30px', color: '#ef4444', height: '100%', backgroundColor: '#0f172a' }}>Error loading data.</div>;



  const { cityRisk = [], repeatCrimeData = [], gangData = [] } = data;

  const currentCrimeData = repeatCrimeData[selectedCrimeType] || { past: 0, current: 0, increase: '0%', color: '#94a3b8' };

  const currentGangData = gangData[selectedGang] || { risk: 'No Risk', members: 0, crimes: 0, areas: [] };



  return (

    <div style={{ padding: '30px', color: '#f8fafc', height: '100%', overflowY: 'auto', backgroundColor: '#0f172a' }}>

      

      <div style={{ marginBottom: '30px' }}>

        <h2 style={{ color: '#38bdf8', margin: '0 0 10px 0', fontSize: '1.8rem', letterSpacing: '1px', display: 'flex', alignItems: 'center', gap: '10px' }}>

          <Activity size={28} />

          Identification of Emerging Crime Patterns

        </h2>

        <p style={{ color: '#94a3b8', margin: 0, fontSize: '1rem', maxWidth: '800px' }}>

          Real-time statistical analysis of recent case data to proactively identify crime spikes and track gang activities.

        </p>

      </div>



      {/* OVERALL RISK METER */}

      <div style={{ backgroundColor: '#1e293b', padding: '25px', borderRadius: '12px', border: '1px solid #10b981', marginBottom: '25px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>

        <div>

          <div style={{ color: '#94a3b8', fontSize: '0.9rem', fontWeight: 'bold', letterSpacing: '1px' }}>OVERALL RISK METER</div>

          <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#f8fafc', marginTop: '5px' }}>CITY RISK INDEX</div>

        </div>

        <div style={{ width: '50%' }}>

          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>

            <span style={{ fontSize: '1.5rem', fontWeight: 'bold', color: cityRisk.score > 50 ? '#ef4444' : '#10b981' }}>{cityRisk.score} / 100</span>

            <span style={{ backgroundColor: cityRisk.score > 50 ? 'rgba(239, 68, 68, 0.15)' : 'rgba(16, 185, 129, 0.15)', color: cityRisk.score > 50 ? '#ef4444' : '#10b981', padding: '4px 12px', borderRadius: '20px', fontWeight: 'bold', border: `1px solid ${cityRisk.score > 50 ? '#ef4444' : '#10b981'}` }}>{cityRisk.label}</span>

          </div>

          <div style={{ width: '100%', backgroundColor: '#334155', height: '16px', borderRadius: '8px', overflow: 'hidden' }}>

            <div style={{ width: `${cityRisk.score}%`, backgroundColor: cityRisk.score > 50 ? '#ef4444' : '#10b981', height: '100%', boxShadow: `0 0 10px ${cityRisk.score > 50 ? '#ef4444' : '#10b981'}` }}></div>

          </div>

        </div>

      </div>



      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '25px', marginBottom: '25px' }}>

        

        {/* TREND DASHBOARD */}

        <div style={{ backgroundColor: '#1e293b', padding: '25px', borderRadius: '12px', border: '1px solid #334155' }}>

          <h3 style={{ margin: '0 0 20px 0', color: '#cbd5e1', fontSize: '1.1rem', display: 'flex', alignItems: 'center', gap: '8px' }}>

            <TrendingUp size={20} color="#38bdf8" />

            Trend Dashboard

          </h3>

          <div style={{ backgroundColor: '#0f172a', border: '1px solid #334155', borderRadius: '8px', padding: '20px' }}>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>

              <h4 style={{ margin: 0, color: '#94a3b8', fontSize: '0.9rem', textTransform: 'uppercase' }}>Repeated Pattern</h4>

              <select 

                style={{ backgroundColor: '#1e293b', color: '#f8fafc', border: '1px solid #334155', padding: '6px 12px', borderRadius: '4px' }}

                value={selectedCrimeType}

                onChange={(e) => setSelectedCrimeType(e.target.value)}

              >

                {Object.keys(repeatCrimeData).map(type => (

                  <option key={type} value={type}>{type}</option>

                ))}

              </select>

            </div>

            

            <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>

              <div>

                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '5px', fontSize: '0.85rem', color: '#94a3b8' }}>

                  <span>Past Month</span>

                </div>

                <div style={{ width: '100%', backgroundColor: '#334155', height: '12px', borderRadius: '6px', overflow: 'hidden' }}>

                  <div style={{ width: `${currentCrimeData.past}%`, backgroundColor: '#64748b', height: '100%' }}></div>

                </div>

              </div>

              

              <div>

                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '5px', fontSize: '0.85rem', color: '#94a3b8' }}>

                  <span>Current Month</span>

                </div>

                <div style={{ width: '100%', backgroundColor: '#334155', height: '12px', borderRadius: '6px', overflow: 'hidden' }}>

                  <div style={{ width: `${currentCrimeData.current}%`, backgroundColor: currentCrimeData.color, height: '100%' }}></div>

                </div>

              </div>

            </div>



            <div style={{ marginTop: '25px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: currentCrimeData.increase.startsWith('+') ? 'rgba(239, 68, 68, 0.1)' : 'rgba(16, 185, 129, 0.1)', padding: '15px', borderRadius: '8px', border: `1px solid ${currentCrimeData.increase.startsWith('+') ? 'rgba(239, 68, 68, 0.2)' : 'rgba(16, 185, 129, 0.2)'}` }}>

              <span style={{ color: currentCrimeData.increase.startsWith('+') ? '#ef4444' : '#10b981', fontWeight: 'bold' }}>{currentCrimeData.increase.startsWith('+') ? 'Increase' : 'Decrease'}</span>

              <span style={{ fontSize: '1.8rem', fontWeight: 'bold', color: currentCrimeData.increase.startsWith('+') ? '#ef4444' : '#10b981' }}>{currentCrimeData.increase}</span>

            </div>

          </div>

        </div>





        

        {/* GANG ACTIVITY MONITORING */}

        <div style={{ backgroundColor: '#1e293b', padding: '25px', borderRadius: '12px', border: '1px solid #334155' }}>

          <h3 style={{ margin: '0 0 20px 0', color: '#cbd5e1', fontSize: '1.1rem', display: 'flex', alignItems: 'center', gap: '8px' }}>

            <Users size={20} color="#a855f7" />

            Gang Activity Monitoring

          </h3>

          

          <div style={{ backgroundColor: '#0f172a', border: '1px solid #334155', borderRadius: '8px', padding: '25px', position: 'relative', overflow: 'hidden' }}>

            <div style={{ position: 'absolute', top: 0, right: 0, width: '100px', height: '100px', background: 'radial-gradient(circle, rgba(239,68,68,0.15) 0%, rgba(30,41,59,0) 70%)', pointerEvents: 'none' }}></div>

            

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '25px' }}>

              <div>

                <div style={{ fontSize: '0.8rem', color: '#94a3b8', textTransform: 'uppercase', marginBottom: '4px' }}>Gang Profile</div>

                <select 

                  style={{ backgroundColor: '#1e293b', color: '#f8fafc', border: '1px solid #334155', padding: '6px 12px', borderRadius: '4px', fontSize: '1.2rem', fontWeight: 'bold' }}

                  value={selectedGang}

                  onChange={(e) => setSelectedGang(e.target.value)}

                >

                  {Object.keys(gangData).map(gang => (

                    <option key={gang} value={gang}>{gang}</option>

                  ))}

                </select>

              </div>

              <div style={{ backgroundColor: currentGangData.risk.includes('Extreme') || currentGangData.risk.includes('Critical') ? 'rgba(239,68,68,0.1)' : currentGangData.risk === 'No Risk' ? 'rgba(148, 163, 184, 0.1)' : 'rgba(245,158,11,0.1)', border: `1px solid ${currentGangData.risk.includes('Extreme') || currentGangData.risk.includes('Critical') ? '#ef4444' : currentGangData.risk === 'No Risk' ? '#94a3b8' : '#f59e0b'}`, color: currentGangData.risk.includes('Extreme') || currentGangData.risk.includes('Critical') ? '#ef4444' : currentGangData.risk === 'No Risk' ? '#94a3b8' : '#f59e0b', padding: '6px 12px', borderRadius: '20px', fontSize: '0.85rem', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '6px' }}>

                <ShieldAlert size={14} /> {currentGangData.risk}

              </div>

            </div>



            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px', marginBottom: '25px' }}>

              <div style={{ backgroundColor: '#1e293b', padding: '15px', borderRadius: '8px', border: '1px solid #334155' }}>

                <div style={{ fontSize: '0.8rem', color: '#94a3b8', marginBottom: '5px' }}>Known Members</div>

                <div style={{ fontSize: '1.4rem', fontWeight: 'bold', color: '#f8fafc' }}>{currentGangData.members}</div>

              </div>

              <div style={{ backgroundColor: '#1e293b', padding: '15px', borderRadius: '8px', border: '1px solid #334155' }}>

                <div style={{ fontSize: '0.8rem', color: '#94a3b8', marginBottom: '5px' }}>Recent Crimes</div>

                <div style={{ fontSize: '1.4rem', fontWeight: 'bold', color: currentGangData.risk.includes('Extreme') || currentGangData.risk.includes('Critical') ? '#ef4444' : '#f59e0b' }}>{currentGangData.crimes}</div>

              </div>

            </div>



            <div>

              <div style={{ fontSize: '0.85rem', color: '#94a3b8', marginBottom: '10px', textTransform: 'uppercase' }}>Operating Areas</div>

              <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>

                {currentGangData.areas.map(area => (

                  <span key={area} style={{ backgroundColor: '#334155', color: '#cbd5e1', padding: '4px 12px', borderRadius: '4px', fontSize: '0.9rem' }}>{area}</span>

                ))}

              </div>

            </div>

          </div>

        </div>

      </div>







    </div>

  );

}

