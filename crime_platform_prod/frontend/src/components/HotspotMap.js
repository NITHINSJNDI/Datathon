import React, { useState, useEffect } from 'react';

import { MapContainer, TileLayer, Marker, Popup, Circle, useMap } from 'react-leaflet';

import L from 'leaflet';

import 'leaflet/dist/leaflet.css';



const createPulseIcon = (color) => {

  return L.divIcon({

    className: 'custom-div-icon',

    html: `

      <div style="

        background-color: ${color};

        width: 15px;

        height: 15px;

        border-radius: 50%;

        box-shadow: 0 0 15px ${color};

        animation: pulse-${color.replace('#','')} 1.5s infinite;

      "></div>

      <style>

        @keyframes pulse-${color.replace('#','')} {

          0% { transform: scale(0.95); box-shadow: 0 0 0 0 ${color}B3; }

          70% { transform: scale(1.3); box-shadow: 0 0 0 10px ${color}00; }

          100% { transform: scale(0.95); box-shadow: 0 0 0 0 ${color}00; }

        }

      </style>

    `,

    iconSize: [15, 15],

    iconAnchor: [7.5, 7.5]

  });

};



export default function HotspotMap() {

  const [timeFilter, setTimeFilter] = useState('All Time');

  const [crimeTypeFilter, setCrimeTypeFilter] = useState('All');

  const [moFilter, setMoFilter] = useState('All');

  

  const [isModalOpen, setIsModalOpen] = useState(false);

  const [modalTimeFilter, setModalTimeFilter] = useState('All Time');

  const [modalCrimeTypeFilter, setModalCrimeTypeFilter] = useState('All');

  const [modalMoFilter, setModalMoFilter] = useState('All');

  

  const [data, setData] = useState({ crimes: [], hotspots: [], emergingClusters: [] });

  const [loading, setLoading] = useState(true);



  useEffect(() => {

    fetch('/server/api-backend/api/v1/analytics/hotspots')

      .then(res => res.json())

      .then(json => {

        setData(json);

        setLoading(false);

      })

      .catch(err => {

        console.error('Failed to fetch hotspot map data:', err);

        setLoading(false);

      });

  }, []);



  const isWithinTimeRange = (crimeDateStr, filter) => {

    if (filter === 'All Time') return true;

    if (!crimeDateStr || crimeDateStr === 'Today' || crimeDateStr === 'Recent') return true;

    

    const crimeDate = new Date(crimeDateStr);

    if (isNaN(crimeDate.getTime())) return true;

    

    const today = new Date();

    const diffTime = today.getTime() - crimeDate.getTime();

    const diffDays = diffTime / (1000 * 60 * 60 * 24);

    

    if (filter === 'Last 1 Week') return diffDays <= 7;

    if (filter === '1 Month') return diffDays <= 30;

    if (filter === '3 Months') return diffDays <= 90;

    if (filter === '6 Months') return diffDays <= 180;

    if (filter === '8 Months') return diffDays <= 240;

    

    return true;

  };



  const standardCrimeTypes = ['Cybercrime', 'Financial Fraud', 'Violent Crime', 'Theft / Burglary', 'Theft', 'Assault'];

  const standardMos = ['Phishing / Vishing', 'Night Break-in', 'Vehicle Theft', 'Identity Theft', 'Phishing', 'Break-in', 'Vehicle', 'Theft'];



  const isStandardType = (type) => standardCrimeTypes.some(t => (type || '').toLowerCase().includes(t.toLowerCase()));

  const isStandardMo = (mo) => standardMos.some(m => (mo || '').toLowerCase().includes(m.toLowerCase()));



  const filteredModalCrimes = (data.crimes || []).filter(c => {

    const matchTime = isWithinTimeRange(c.date, modalTimeFilter);

    const matchType = modalCrimeTypeFilter === 'All' ? true : 

                      modalCrimeTypeFilter === 'Other' ? !isStandardType(c.type) :

                      (c.type || '').toLowerCase().includes(modalCrimeTypeFilter.toLowerCase());

    const matchMo = modalMoFilter === 'All' ? true : 

                    modalMoFilter === 'Other' ? !isStandardMo(c.mo) :

                    (c.mo || '').toLowerCase().includes(modalMoFilter.toLowerCase());

    return matchTime && matchType && matchMo;

  });



  const mapFilteredCrimes = (data.crimes || []).filter(c => {

    const matchTime = isWithinTimeRange(c.date, timeFilter);

    const matchType = crimeTypeFilter === 'All' ? true : 

                      crimeTypeFilter === 'Other' ? !isStandardType(c.type) :

                      (c.type || '').toLowerCase().includes(crimeTypeFilter.toLowerCase());

    const matchMo = moFilter === 'All' ? true : 

                    moFilter === 'Other' ? !isStandardMo(c.mo) :

                    (c.mo || '').toLowerCase().includes(moFilter.toLowerCase());

    return matchTime && matchType && matchMo;

  });



  const karnatakaBounds = [

    [11.5, 74.0],

    [18.5, 78.5]

  ];



  if (loading) return <div style={{ padding: '30px', color: '#38bdf8', height: '100%', backgroundColor: '#0f172a' }}>Loading Geospatial Data...</div>;



  return (

    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', position: 'relative' }}>

      

      <div className="filter-panel" style={{ padding: '20px', backgroundColor: '#1e293b', borderBottom: '1px solid #334155', display: 'flex', gap: '20px', alignItems: 'center' }}>

        <div className="filter-group">

          <label style={{ display: 'block', fontSize: '0.75rem', color: '#94a3b8', marginBottom: '5px' }}>Time Range</label>

          <select className="filter-select" style={{ backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px 12px', borderRadius: '4px' }} value={timeFilter} onChange={e => setTimeFilter(e.target.value)}>

            <option>All Time</option>

            <option>Last 1 Week</option>

            <option>1 Month</option>

            <option>3 Months</option>

            <option>6 Months</option>

            <option>8 Months</option>

          </select>

        </div>

        <div className="filter-group">

          <label style={{ display: 'block', fontSize: '0.75rem', color: '#94a3b8', marginBottom: '5px' }}>Crime Type</label>

          <select className="filter-select" style={{ backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px 12px', borderRadius: '4px' }} value={crimeTypeFilter} onChange={e => setCrimeTypeFilter(e.target.value)}>

            <option>All</option>

            <option>Cybercrime</option>

            <option>Financial Fraud</option>

            <option>Violent Crime</option>

            <option>Theft / Burglary</option>

            <option>Theft</option>

            <option>Assault</option>

            <option>Other</option>

          </select>

        </div>

        <div className="filter-group">

          <label style={{ display: 'block', fontSize: '0.75rem', color: '#94a3b8', marginBottom: '5px' }}>Modus Operandi</label>

          <select className="filter-select" style={{ backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px 12px', borderRadius: '4px' }} value={moFilter} onChange={e => setMoFilter(e.target.value)}>

            <option>All</option>

            <option>Phishing / Vishing</option>

            <option>Night Break-in</option>

            <option>Vehicle Theft</option>

            <option>Identity Theft</option>

            <option>Phishing</option>

            <option>Break-in</option>

            <option>Vehicle</option>

            <option>Other</option>

          </select>

        </div>

        

        <button className="details-btn" onClick={() => setIsModalOpen(true)} style={{ backgroundColor: '#0284c7', color: 'white', border: 'none', padding: '8px 16px', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}>

          View Details

        </button>



        <div style={{ marginLeft: 'auto', display: 'flex', gap: '15px' }}>

          <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>

            <div style={{ width: '12px', height: '12px', backgroundColor: '#ef4444', borderRadius: '50%' }}></div>

            <span style={{ fontSize: '0.8rem', color: '#cbd5e1' }}>Crime Incident</span>

          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>

            <div style={{ width: '12px', height: '12px', backgroundColor: '#f59e0b', borderRadius: '50%' }}></div>

            <span style={{ fontSize: '0.8rem', color: '#cbd5e1' }}>Hotspot Zone</span>

          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>

            <div style={{ width: '12px', height: '12px', backgroundColor: '#a855f7', borderRadius: '50%' }}></div>

            <span style={{ fontSize: '0.8rem', color: '#cbd5e1' }}>Emerging Cluster</span>

          </div>

        </div>

      </div>



      <div style={{ flex: 1, position: 'relative' }}>

        <MapContainer 

          center={[15.3173, 75.7139]}

          zoom={7} 

          style={{ height: '100%', width: '100%' }}

          maxBounds={karnatakaBounds}

          maxBoundsViscosity={1.0}

          minZoom={6}

        >

          <TileLayer

            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"

            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'

          />

          

          {/* Orange Shaded Hotspots */}

          {data.hotspots && data.hotspots.map(hotspot => (

            <Circle 

              key={hotspot.id}

              center={[hotspot.lat, hotspot.lng]}

              radius={hotspot.radius}

              pathOptions={{ color: '#f59e0b', fillColor: '#f59e0b', fillOpacity: 0.3, weight: 2 }}

            >

              <Popup><strong>{hotspot.label}</strong></Popup>

            </Circle>

          ))}



          {/* Red Crime Incidents */}

          {mapFilteredCrimes.map((crime, idx) => {

            const jitterLat = crime.lat + (Math.sin(idx) * 0.005);

            const jitterLng = crime.lng + (Math.cos(idx) * 0.005);

            return (

            <Marker 

              key={crime.id} 

              position={[jitterLat, jitterLng]} 

              icon={createPulseIcon('#ef4444')}

            >

              <Popup>

                <strong>Type: {crime.type || 'Unknown'}</strong><br/>

                MO: {crime.mo || 'Unknown'}<br/>

                <em>{crime.date}</em>

              </Popup>

            </Marker>

            );

          })}



          {/* Purple Emerging Clusters */}

          {data.emergingClusters && data.emergingClusters.map(cluster => (

            <Marker 

              key={cluster.id} 

              position={[cluster.lat, cluster.lng]} 

              icon={createPulseIcon('#a855f7')}

            >

              <Popup>

                <strong>{cluster.label}</strong>

              </Popup>

            </Marker>

          ))}

        </MapContainer>





      </div>



      {/* Details Modal with Dossier Cards */}

      {isModalOpen && (

        <div className="modal-overlay" onClick={() => setIsModalOpen(false)} style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', backgroundColor: 'rgba(0,0,0,0.6)', zIndex: 9999, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>

          <div className="modal-content" style={{ width: '90%', maxWidth: '1200px', height: '85vh', backgroundColor: '#0f172a', borderRadius: '8px', display: 'flex', flexDirection: 'column' }} onClick={e => e.stopPropagation()}>

            <div className="modal-header" style={{ backgroundColor: '#1e293b', padding: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', borderTopLeftRadius: '8px', borderTopRightRadius: '8px' }}>

              <div>

                <h3 style={{ margin: '0 0 15px 0', fontSize: '1.5rem', color: '#38bdf8' }}>Crime Intelligence Dossiers</h3>

                

                {/* Independent Filter Dropdowns inside the Modal */}

                <div style={{ display: 'flex', gap: '15px' }}>

                  <div className="filter-group">

                    <select className="filter-select" style={{ backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px 12px', borderRadius: '4px', fontSize: '0.85rem' }} value={modalTimeFilter} onChange={e => setModalTimeFilter(e.target.value)}>

                      <option>All Time</option>

                      <option>Last 1 Week</option>

                      <option>1 Month</option>

                      <option>3 Months</option>

                      <option>6 Months</option>

                      <option>8 Months</option>

                    </select>

                  </div>

                  <div className="filter-group">

                    <select className="filter-select" style={{ backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px 12px', borderRadius: '4px', fontSize: '0.85rem' }} value={modalCrimeTypeFilter} onChange={e => setModalCrimeTypeFilter(e.target.value)}>

                      <option>All</option>

                      <option>Cybercrime</option>

                      <option>Financial Fraud</option>

                      <option>Violent Crime</option>

                      <option>Theft / Burglary</option>

                      <option>Theft</option>

                      <option>Assault</option>

                      <option>Other</option>

                    </select>

                  </div>

                  <div className="filter-group">

                    <select className="filter-select" style={{ backgroundColor: '#0f172a', color: '#f8fafc', border: '1px solid #334155', padding: '6px 12px', borderRadius: '4px', fontSize: '0.85rem' }} value={modalMoFilter} onChange={e => setModalMoFilter(e.target.value)}>

                      <option>All</option>

                      <option>Phishing / Vishing</option>

                      <option>Night Break-in</option>

                      <option>Vehicle Theft</option>

                      <option>Identity Theft</option>

                      <option>Phishing</option>

                      <option>Break-in</option>

                      <option>Vehicle</option>

                      <option>Other</option>

                    </select>

                  </div>

                </div>

              </div>

              <button className="close-btn" onClick={() => setIsModalOpen(false)} style={{ alignSelf: 'flex-start', background: 'none', border: 'none', color: '#f8fafc', fontSize: '1.5rem', cursor: 'pointer' }}>&times;</button>

            </div>

            

            <div className="modal-body" style={{ padding: '30px', overflowY: 'auto', flex: 1 }}>

              {filteredModalCrimes.length === 0 ? (

                <div style={{ textAlign: 'center', color: '#94a3b8', padding: '40px' }}>No crimes match the selected filter.</div>

              ) : (

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '20px' }}>

                  {filteredModalCrimes.map((c, idx) => {

                    const riskScore = 40 + ((idx * 17) % 55); 

                    let color = '#38bdf8'; // Theme blue for standard incidents

                    if (riskScore > 75 || c.type === 'Assault' || c.type === 'Violent Crime') color = '#ef4444'; // Red for high severity



                    let finalScore = (c.type === 'Assault' || c.type === 'Violent Crime') ? Math.max(riskScore, 85) : c.type === 'Cybercrime' ? Math.max(riskScore, 65) : riskScore;

                    if (c.weapon && c.weapon.toLowerCase() !== 'none') {

                        finalScore = Math.min(finalScore + 15, 100);

                    }



                    return (

                      <div 

                        key={c.id} 

                        style={{ 

                          backgroundColor: 'rgba(30, 41, 59, 0.7)', 

                          backdropFilter: 'blur(10px)',

                          padding: '20px', 

                          borderRadius: '12px', 

                          border: `1px solid rgba(255,255,255,0.05)`,

                          boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',

                          display: 'flex',

                          flexDirection: 'column'

                        }}

                      >

                        <div style={{ display: 'flex', alignItems: 'flex-start', marginBottom: '15px' }}>



                          <div style={{ flex: 1 }}>

                            <h3 style={{ margin: '0 0 4px 0', fontSize: '1.1rem', color: '#f8fafc' }}>{c.type ? c.type.toUpperCase() : 'UNKNOWN'} INCIDENT</h3>

                            <span style={{ 

                              display: 'inline-block', padding: '2px 6px', borderRadius: '4px', fontSize: '0.65rem', 

                              fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '0.5px',

                              backgroundColor: 'rgba(15,23,42,0.5)', color: '#cbd5e1', border: '1px solid #334155'

                            }}>

                              Case ID: {c.id} {c.offender_id ? `| Offender ID: ${c.offender_id}` : ''} | {c.date}

                            </span>

                          </div>

                        </div>



                        {/* Risk Meter */}

                        <div style={{ marginBottom: '15px', backgroundColor: 'rgba(15,23,42,0.5)', padding: '10px', borderRadius: '8px' }}>

                          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px', fontSize: '0.75rem' }}>

                            <strong style={{ color: '#94a3b8', letterSpacing: '0.5px' }}>SEVERITY SCORE</strong>

                            <strong style={{ color: color }}>{finalScore}/100</strong>

                          </div>

                          <div style={{ width: '100%', height: '4px', backgroundColor: '#334155', borderRadius: '2px', overflow: 'hidden' }}>

                            <div style={{ 

                              width: `${finalScore}%`, height: '100%', backgroundColor: color, 

                              boxShadow: `0 0 10px ${color}`, borderRadius: '2px'

                            }}></div>

                          </div>

                        </div>

                        

                        <div style={{ flex: 1 }}>

                          <strong style={{ color: '#64748b', fontSize: '0.7rem', letterSpacing: '1px', display: 'block', marginBottom: '8px' }}>DETAILS & MODUS OPERANDI</strong>

                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>

                            <span style={{ 

                                padding: '4px 8px', backgroundColor: '#0f172a', border: '1px solid #334155', 

                                borderRadius: '12px', fontSize: '0.75rem', color: '#94a3b8'

                              }}>

                                📍 {c.location || "Unknown Location"}

                            </span>

                            <span style={{ 

                                padding: '4px 8px', backgroundColor: '#0f172a', border: '1px solid #334155', 

                                borderRadius: '12px', fontSize: '0.75rem', color: '#94a3b8'

                              }}>

                                📝 {c.mo || 'Unknown'}

                            </span>

                          </div>

                        </div>

                      </div>

                    );

                  })}

                </div>

              )}

            </div>

          </div>

        </div>

      )}

    </div>

  );

}

