import React, { useState, useEffect } from 'react';

import { 

  LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer 

} from 'recharts';



export default function TemporalAnalysis() {

  const [data, setData] = useState(null);

  const [loading, setLoading] = useState(true);



  useEffect(() => {

    fetch('/server/api-backend/api/v1/analytics/temporal')

      .then(res => res.json())

      .then(json => {

        setData(json);

        setLoading(false);

      })

      .catch(err => {

        console.error('Failed to fetch temporal data:', err);

        setLoading(false);

      });

  }, []);



  if (loading) return <div style={{ padding: '30px', color: '#38bdf8', height: '100%', backgroundColor: '#0f172a' }}>Loading Temporal Data...</div>;

  if (!data) return <div style={{ padding: '30px', color: '#ef4444', height: '100%', backgroundColor: '#0f172a' }}>Error loading data.</div>;



  const { monthlyData = [], seasonalData = [], eventData = [], calendarData = [] } = data;



  return (

    <div style={{ padding: '30px', color: '#f8fafc', height: '100%', overflowY: 'auto', backgroundColor: '#0f172a' }}>

      <div style={{ marginBottom: '30px' }}>

        <h2 style={{ color: '#38bdf8', margin: '0 0 10px 0', fontSize: '1.8rem', letterSpacing: '1px' }}>Temporal & Seasonal Analysis</h2>

        <p style={{ color: '#94a3b8', margin: 0, fontSize: '1rem', maxWidth: '800px' }}>

          Analyze how crime patterns fluctuate throughout the year, identifying seasonal peaks, event-driven spikes, and historical trends to enable proactive policing.

        </p>

      </div>



      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '30px', marginBottom: '30px' }}>

        

        {/* Monthly Trend Line Chart */}

        <div style={{ backgroundColor: '#1e293b', padding: '20px', borderRadius: '12px', border: '1px solid #334155' }}>

          <h3 style={{ margin: '0 0 20px 0', color: '#cbd5e1', fontSize: '1.1rem' }}>Monthly Crime Trend</h3>

          <div style={{ height: '300px' }}>

            <ResponsiveContainer width="100%" height="100%">

              <LineChart data={monthlyData} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>

                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />

                <XAxis dataKey="name" stroke="#94a3b8" />

                <YAxis stroke="#94a3b8" />

                <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', color: '#f8fafc' }} />

                <Legend />

                <Line type="monotone" dataKey="crimes" stroke="#38bdf8" strokeWidth={3} activeDot={{ r: 8 }} />

              </LineChart>

            </ResponsiveContainer>

          </div>

        </div>



        {/* Seasonal Bar Chart */}

        <div style={{ backgroundColor: '#1e293b', padding: '20px', borderRadius: '12px', border: '1px solid #334155' }}>

          <h3 style={{ margin: '0 0 20px 0', color: '#cbd5e1', fontSize: '1.1rem' }}>Crime by Season</h3>

          <div style={{ height: '300px' }}>

            <ResponsiveContainer width="100%" height="100%">

              <BarChart data={seasonalData} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>

                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />

                <XAxis dataKey="name" stroke="#94a3b8" />

                <YAxis stroke="#94a3b8" />

                <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', color: '#f8fafc' }} cursor={{fill: '#334155'}} />

                <Bar dataKey="count" fill="#8b5cf6" radius={[4, 4, 0, 0]} />

              </BarChart>

            </ResponsiveContainer>

          </div>

        </div>



      </div>



      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '30px' }}>

        

        {/* Event-Based Comparison */}

        <div style={{ backgroundColor: '#1e293b', padding: '20px', borderRadius: '12px', border: '1px solid #334155' }}>

          <h3 style={{ margin: '0 0 20px 0', color: '#cbd5e1', fontSize: '1.1rem' }}>Event-Based Comparison</h3>

          <div style={{ height: '300px' }}>

            <ResponsiveContainer width="100%" height="100%">

              <BarChart data={eventData} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>

                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />

                <XAxis dataKey="name" stroke="#94a3b8" />

                <YAxis stroke="#94a3b8" />

                <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', color: '#f8fafc' }} cursor={{fill: '#334155'}} />

                <Legend />

                <Bar dataKey="before" name="Before" fill="#10b981" radius={[2, 2, 0, 0]} />

                <Bar dataKey="during" name="During" fill="#ef4444" radius={[2, 2, 0, 0]} />

                <Bar dataKey="after" name="After" fill="#f59e0b" radius={[2, 2, 0, 0]} />

              </BarChart>

            </ResponsiveContainer>

          </div>

        </div>



        {/* Calendar Heatmap */}

        <div style={{ backgroundColor: '#1e293b', padding: '20px', borderRadius: '12px', border: '1px solid #334155' }}>

          <h3 style={{ margin: '0 0 20px 0', color: '#cbd5e1', fontSize: '1.1rem' }}>Calendar Heatmap (Weekly Intensity)</h3>

          

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>

              {calendarData.slice(0, 6).map((row, idx) => (

                <div key={idx} style={{ display: 'flex', alignItems: 'center' }}>

                  <div style={{ width: '40px', color: '#94a3b8', fontWeight: 'bold', fontSize: '0.85rem' }}>{row.month}</div>

                  <div style={{ display: 'flex', gap: '6px' }}>

                    {row.weeks.map((color, cIdx) => (

                      <div key={cIdx} style={{ 

                        width: '25px', 

                        height: '25px', 

                        backgroundColor: color, 

                        borderRadius: '4px',

                        boxShadow: 'inset 0 0 0 1px rgba(255,255,255,0.1)'

                      }}></div>

                    ))}

                  </div>

                </div>

              ))}

            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>

              {calendarData.slice(6, 12).map((row, idx) => (

                <div key={idx} style={{ display: 'flex', alignItems: 'center' }}>

                  <div style={{ width: '40px', color: '#94a3b8', fontWeight: 'bold', fontSize: '0.85rem' }}>{row.month}</div>

                  <div style={{ display: 'flex', gap: '6px' }}>

                    {row.weeks.map((color, cIdx) => (

                      <div key={cIdx} style={{ 

                        width: '25px', 

                        height: '25px', 

                        backgroundColor: color, 

                        borderRadius: '4px',

                        boxShadow: 'inset 0 0 0 1px rgba(255,255,255,0.1)'

                      }}></div>

                    ))}

                  </div>

                </div>

              ))}

            </div>

          </div>



          <div style={{ marginTop: '30px', display: 'flex', flexWrap: 'wrap', gap: '15px', fontSize: '0.8rem', color: '#cbd5e1' }}>

            <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>

              <div style={{ width: '12px', height: '12px', backgroundColor: '#1e293b', borderRadius: '2px', border: '1px solid #334155' }}></div> 0 Cases

            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>

              <div style={{ width: '12px', height: '12px', backgroundColor: '#10b981', borderRadius: '2px' }}></div> Low

            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>

              <div style={{ width: '12px', height: '12px', backgroundColor: '#facc15', borderRadius: '2px' }}></div> Medium

            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>

              <div style={{ width: '12px', height: '12px', backgroundColor: '#f97316', borderRadius: '2px' }}></div> High

            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>

              <div style={{ width: '12px', height: '12px', backgroundColor: '#ef4444', borderRadius: '2px' }}></div> Very High

            </div>

          </div>

          

        </div>



      </div>

    </div>

  );

}

