import React, { useState, useEffect } from 'react';

import { User, ShieldAlert, Activity, MapPin, Key, Bike, Clock, Target, AlertTriangle, Search, ActivitySquare } from 'lucide-react';



export default function OffenderProfiling() {

  const [selectedOffender, setSelectedOffender] = useState('');

  const [searchInput, setSearchInput] = useState('');

  

  const [offendersList, setOffendersList] = useState([]);

  const [profilesDB, setProfilesDB] = useState({});

  const [loading, setLoading] = useState(true);



  useEffect(() => {

    fetch('/server/api-backend/api/v1/analytics/offenders')

      .then(res => res.json())

      .then(data => {

        setOffendersList(data.offendersList || []);

        setProfilesDB(data.profilesDB || {});

        setLoading(false);

      })

      .catch(err => {

        console.error('Failed to fetch offender data:', err);

        setLoading(false);

      });

  }, []);



  const handleSearch = (e) => {

    e.preventDefault();

    if (searchInput.trim()) {

      setSelectedOffender(searchInput.trim().toUpperCase());

    }

  };



  const getBehaviorIcon = (label) => {

    if(label === 'Preferred Crime') return <AlertTriangle size={18} color="#ef4444"/>;

    if(label === 'Active Time') return <Clock size={18} color="#38bdf8"/>;

    if(label === 'Target') return <Target size={18} color="#f59e0b"/>;

    if(label === 'Preferred Area') return <MapPin size={18} color="#10b981"/>;

    if(label === 'Entry Method') return <Key size={18} color="#c084fc"/>;

    if(label === 'Escape Method') return <Bike size={18} color="#a3e635"/>;

    if(label === 'Supply Route') return <MapPin size={18} color="#c084fc"/>;

    return <Activity size={18} color="#64748b"/>;

  };



  if (loading) {

    return <div style={{ padding: '30px', color: '#38bdf8', height: '100%', backgroundColor: '#0f172a' }}>Loading Offender Data...</div>;

  }



  // Select profile from DB, or fallback to a placeholder if it doesn't exist

  const profile = profilesDB[selectedOffender] || {

    id: selectedOffender,

    name: 'Unknown / Not Found',

    cases: 0,

    convictions: 0,

    lastCrime: 'N/A',

    status: 'Unknown',

    color: '#64748b',

    behavior: [],

    timeline: [],

    distribution: [],

    modSum: [],

    risk: {

      score: 0,

      level: 'UNKNOWN',

      gangs: []

    }

  };



  return (

    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', backgroundColor: '#0f172a', color: '#f8fafc', overflowY: 'auto' }}>

      

      {/* TOP PANEL: LEADERBOARD & SEARCH */}

      <div style={{ width: '100%', borderBottom: '1px solid #334155', display: 'flex', flexDirection: 'column', backgroundColor: '#1e293b' }}>

        <div style={{ padding: '20px', borderBottom: '1px solid #334155', background: 'linear-gradient(to right, #1e293b, #0f172a)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>

          <div>

            <h2 style={{ margin: 0, fontSize: '1.4rem', color: '#38bdf8', display: 'flex', alignItems: 'center', gap: '10px' }}>

              <ActivitySquare size={24} />

              Repeat Offenders Directory

            </h2>

            <p style={{ margin: '5px 0 0 0', fontSize: '0.85rem', color: '#94a3b8' }}>

              Search for an Offender ID or select from the Leaderboard to view their detailed dossier.

            </p>

          </div>

          

          {/* SEARCH BAR */}

          <form onSubmit={handleSearch} style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>

            <div style={{ position: 'relative' }}>

              <Search size={18} color="#64748b" style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)' }} />

              <input 

                type="text" 

                placeholder="Enter Offender ID (e.g. OFF-1024)..." 

                value={searchInput}

                onChange={(e) => setSearchInput(e.target.value)}

                style={{ 

                  backgroundColor: '#0f172a', 

                  border: '1px solid #334155', 

                  color: '#f8fafc', 

                  padding: '10px 10px 10px 35px', 

                  borderRadius: '6px',

                  width: '300px',

                  outline: 'none'

                }}

              />

            </div>

            <button type="submit" style={{ backgroundColor: '#0284c7', color: 'white', border: 'none', padding: '10px 20px', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' }}>

              Lookup

            </button>

          </form>

        </div>



        <div style={{ padding: '20px', flex: 1, display: 'flex', gap: '30px' }}>

          

          {/* LEADERBOARD */}

          <div style={{ flex: 1 }}>

            <h3 style={{ fontSize: '1rem', color: '#94a3b8', marginBottom: '15px' }}>Leaderboard (Top Active Targets)</h3>

            <div style={{ border: '1px solid #334155', borderRadius: '8px', overflow: 'hidden' }}>

              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem' }}>

                <thead>

                  <tr style={{ backgroundColor: '#0f172a', color: '#94a3b8', textAlign: 'left' }}>

                    <th style={{ padding: '10px', borderBottom: '1px solid #334155' }}>Rank</th>

                    <th style={{ padding: '10px', borderBottom: '1px solid #334155' }}>ID</th>

                    <th style={{ padding: '10px', borderBottom: '1px solid #334155' }}>Offender</th>

                    <th style={{ padding: '10px', borderBottom: '1px solid #334155' }}>Total Cases</th>

                    <th style={{ padding: '10px', borderBottom: '1px solid #334155' }}>Status</th>

                  </tr>

                </thead>

                <tbody>

                  {offendersList.map((off, i) => (

                    <tr 

                      key={off.id} 

                      style={{ 

                        backgroundColor: selectedOffender === off.id ? 'rgba(56, 189, 248, 0.1)' : 'transparent',

                        cursor: 'pointer',

                        borderBottom: i === offendersList.length - 1 ? 'none' : '1px solid #334155',

                        transition: 'background 0.2s'

                      }}

                      onMouseEnter={(e) => { if(selectedOffender !== off.id) e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.02)' }}

                      onMouseLeave={(e) => { if(selectedOffender !== off.id) e.currentTarget.style.backgroundColor = 'transparent' }}

                      onClick={() => setSelectedOffender(off.id)}

                    >

                      <td style={{ padding: '12px 10px', fontWeight: 'bold' }}>{off.rank}</td>

                      <td style={{ padding: '12px 10px', color: '#38bdf8' }}>{off.id}</td>

                      <td style={{ padding: '12px 10px', color: '#f8fafc' }}>{off.name}</td>

                      <td style={{ padding: '12px 10px' }}>{off.cases}</td>

                      <td style={{ padding: '12px 10px', display: 'flex', alignItems: 'center', gap: '8px' }}>

                        <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: off.status === 'Habitual' ? '#ef4444' : off.status === 'Repeat' ? '#f59e0b' : '#10b981' }}></div> {off.status}

                      </td>

                    </tr>

                  ))}

                </tbody>

              </table>

            </div>

          </div>

          

          {/* QUICK DASHBOARD CARD FOR SELECTED OFFENDER */}

          <div style={{ width: '400px' }}>

            <h3 style={{ fontSize: '1rem', color: '#94a3b8', marginBottom: '15px' }}>Selected Target Summary</h3>

            <div style={{ backgroundColor: 'rgba(239, 68, 68, 0.05)', border: `1px solid ${profile.color}`, borderRadius: '8px', padding: '20px' }}>

              <div style={{ display: 'flex', alignItems: 'center', gap: '15px', marginBottom: '20px' }}>

                <div style={{ width: '60px', height: '60px', borderRadius: '50%', backgroundColor: 'rgba(239, 68, 68, 0.2)', display: 'flex', justifyContent: 'center', alignItems: 'center', border: `1px solid ${profile.color}` }}>

                  <User size={30} color={profile.color} />

                </div>

                <div>

                  <div style={{ fontSize: '0.8rem', color: '#94a3b8', letterSpacing: '1px' }}>OFFENDER ID: {profile.id}</div>

                  <div style={{ fontSize: '1.4rem', fontWeight: 'bold', color: '#f8fafc' }}>{profile.name}</div>

                </div>

              </div>

              

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '15px' }}>

                <div style={{ backgroundColor: '#0f172a', padding: '12px', borderRadius: '6px' }}>

                  <div style={{ fontSize: '0.75rem', color: '#64748b' }}>PREVIOUS CASES</div>

                  <div style={{ fontSize: '1.2rem', fontWeight: 'bold', color: '#f8fafc' }}>{profile.cases}</div>

                </div>

                <div style={{ backgroundColor: '#0f172a', padding: '12px', borderRadius: '6px' }}>

                  <div style={{ fontSize: '0.75rem', color: '#64748b' }}>CONVICTIONS</div>

                  <div style={{ fontSize: '1.2rem', fontWeight: 'bold', color: '#f8fafc' }}>{profile.convictions}</div>

                </div>

                <div style={{ backgroundColor: '#0f172a', padding: '12px', borderRadius: '6px' }}>

                  <div style={{ fontSize: '0.75rem', color: '#64748b' }}>LAST CRIME</div>

                  <div style={{ fontSize: '1.1rem', color: '#cbd5e1' }}>{profile.lastCrime}</div>

                </div>

                <div style={{ backgroundColor: '#0f172a', padding: '12px', borderRadius: '6px' }}>

                  <div style={{ fontSize: '0.75rem', color: '#64748b' }}>STATUS</div>

                  <div style={{ fontSize: '1.1rem', color: profile.color, fontWeight: 'bold' }}>{profile.status}</div>

                </div>

              </div>

            </div>

          </div>

        </div>

      </div>



      {/* BOTTOM PANEL: OFFENDER DOSSIER */}

      <div style={{ flex: 1, padding: '30px', backgroundColor: '#0f172a', position: 'relative' }}>

        <div style={{ position: 'absolute', top: 0, right: 0, width: '400px', height: '400px', background: 'radial-gradient(circle, rgba(239, 68, 68, 0.05) 0%, rgba(15,23,42,0) 70%)', pointerEvents: 'none' }}></div>

        

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '30px' }}>

          <div>

            <h1 style={{ fontSize: '2rem', color: '#f8fafc', margin: '0 0 5px 0' }}>OFFENDER DOSSIER</h1>

            <div style={{ color: '#94a3b8', fontSize: '1rem' }}>Detailed analytical dossier and behavioral tracking for <strong style={{color: '#38bdf8'}}>{profile.id}</strong></div>

          </div>

          <div style={{ textAlign: 'right' }}>

            <div style={{ fontSize: '0.8rem', color: '#64748b', letterSpacing: '1px' }}>OVERALL RISK SCORE</div>

            <div style={{ fontSize: '2.5rem', fontWeight: 'bold', color: profile.color, lineHeight: '1' }}>{profile.risk.score} <span style={{ fontSize: '1.2rem', color: '#64748b' }}>/ 100</span></div>

            <div style={{ fontSize: '0.8rem', fontWeight: 'bold', color: profile.color, letterSpacing: '2px', backgroundColor: 'rgba(239, 68, 68, 0.1)', padding: '4px 8px', borderRadius: '4px', marginTop: '5px', display: 'inline-block' }}>██████████ {profile.risk.level}</div>

          </div>

        </div>



        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '30px', marginBottom: '30px' }}>

          {/* Behavioral Analysis */}

          <div style={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '12px', padding: '20px' }}>

            <h3 style={{ fontSize: '1.1rem', color: '#38bdf8', margin: '0 0 20px 0', display: 'flex', alignItems: 'center', gap: '8px' }}>

              <ShieldAlert size={20} />

              Behavioral Analysis (Modus Operandi)

            </h3>

            {profile.behavior.length > 0 ? (

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>

                {profile.behavior.map((b, idx) => (

                  <div key={idx} style={{ backgroundColor: '#0f172a', padding: '12px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.03)' }}>

                    <div style={{ fontSize: '0.7rem', color: '#94a3b8', marginBottom: '6px', display: 'flex', alignItems: 'center', gap: '6px' }}>

                      {getBehaviorIcon(b.label)} {b.label.toUpperCase()}

                    </div>

                    <div style={{ fontSize: '0.95rem', color: '#f8fafc', display: 'flex', alignItems: 'center', gap: '6px' }}>

                      {b.value}

                    </div>

                  </div>

                ))}

              </div>

            ) : (

               <div style={{ color: '#64748b', padding: '20px', textAlign: 'center' }}>No behavioral data recorded for this offender.</div>

            )}

          </div>



          {/* Gangs Associated */}

          <div style={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '12px', padding: '20px' }}>

            <h3 style={{ fontSize: '1.1rem', color: '#ef4444', margin: '0 0 20px 0', display: 'flex', alignItems: 'center', gap: '8px' }}>

              <Activity size={20} />

              Gangs Associated

            </h3>

            

            {profile.risk.gangs && profile.risk.gangs.length > 0 ? (

              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>

                {profile.risk.gangs.map((gang, idx) => (

                  <div key={idx} style={{ backgroundColor: 'rgba(239, 68, 68, 0.1)', padding: '12px', borderRadius: '8px', borderLeft: '4px solid #ef4444', color: '#f8fafc', fontWeight: 'bold' }}>

                    {gang}

                  </div>

                ))}

              </div>

            ) : (

                <div style={{ color: '#64748b', padding: '20px', textAlign: 'center' }}>No gangs associated with this offender.</div>

            )}

          </div>

        </div>



        {/* BOTTOM SECTION */}

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '30px' }}>

          

          {/* Timeline */}

          <div style={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '12px', padding: '20px' }}>

            <h3 style={{ fontSize: '1.1rem', color: '#f8fafc', margin: '0 0 20px 0' }}>Crime Timeline</h3>

            {profile.timeline.length > 0 ? (

                <div style={{ display: 'flex', flexDirection: 'column', gap: '15px', position: 'relative' }}>

                <div style={{ position: 'absolute', left: '19px', top: '10px', bottom: '10px', width: '2px', backgroundColor: '#334155' }}></div>

                {profile.timeline.map((item, idx) => (

                    <div key={idx} style={{ display: 'flex', alignItems: 'flex-start', position: 'relative', zIndex: 1 }}>

                    <div style={{ width: '40px', height: '40px', borderRadius: '50%', backgroundColor: '#0f172a', border: '2px solid #38bdf8', display: 'flex', justifyContent: 'center', alignItems: 'center', fontSize: '0.7rem', color: '#38bdf8', fontWeight: 'bold', marginRight: '15px', flexShrink: 0 }}>

                        {item.year}

                    </div>

                    <div style={{ flex: 1, backgroundColor: 'rgba(56, 189, 248, 0.05)', padding: '10px 15px', borderRadius: '8px', border: '1px solid rgba(56, 189, 248, 0.1)', display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px' }}>

                        {item.events.map((ev, i) => (

                        <React.Fragment key={i}>

                            <span style={{ color: '#e2e8f0', fontSize: '0.9rem', fontWeight: '500' }}>{ev}</span>

                            {i < item.events.length - 1 && <span style={{ color: '#64748b' }}>─</span>}

                        </React.Fragment>

                        ))}

                    </div>

                    </div>

                ))}

                </div>

            ) : (

                <div style={{ color: '#64748b', padding: '20px', textAlign: 'center' }}>No historical timeline available.</div>

            )}

          </div>



          {/* Distribution */}

          <div style={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '12px', padding: '20px' }}>

            <h3 style={{ fontSize: '1.1rem', color: '#f8fafc', margin: '0 0 20px 0' }}>Crime Type Distribution</h3>

            {profile.distribution.length > 0 ? (

                <table style={{ width: '100%', borderCollapse: 'collapse' }}>

                <thead>

                    <tr style={{ borderBottom: '1px solid #334155', color: '#94a3b8', fontSize: '0.8rem', textAlign: 'left' }}>

                    <th style={{ paddingBottom: '10px', fontWeight: 'normal' }}>Crime Type</th>

                    <th style={{ paddingBottom: '10px', fontWeight: 'normal', textAlign: 'right' }}>Count</th>

                    </tr>

                </thead>

                <tbody>

                    {profile.distribution.map((d, idx) => (

                    <tr key={idx} style={{ borderBottom: idx < profile.distribution.length - 1 ? '1px solid rgba(255,255,255,0.05)' : 'none' }}>

                        <td style={{ padding: '12px 0', color: '#cbd5e1', fontSize: '0.9rem' }}>{d.type}</td>

                        <td style={{ padding: '12px 0', textAlign: 'right', color: '#f8fafc', fontWeight: 'bold' }}>{d.count}</td>

                    </tr>

                    ))}

                </tbody>

                </table>

            ) : (

                <div style={{ color: '#64748b', padding: '20px', textAlign: 'center' }}>No crime types logged.</div>

            )}

          </div>



        </div>

      </div>

    </div>

  );

}

