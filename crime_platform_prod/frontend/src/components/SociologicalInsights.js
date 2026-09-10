import React, { useState, useEffect } from 'react';

import { 

  BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, Legend, ResponsiveContainer, ScatterChart, Scatter, ZAxis

} from 'recharts';



export default function SociologicalInsights() {

  const [data, setData] = useState(null);

  const [loading, setLoading] = useState(true);

  const [selectedCorrelation, setSelectedCorrelation] = useState('Unemployment');

  const [selectedSocio, setSelectedSocio] = useState('Income Level');



  useEffect(() => {

    fetch('/server/api-backend/api/v1/analytics/sociological')

      .then(res => res.json())

      .then(json => {

        setData(json);

        setLoading(false);

      })

      .catch(err => {

        console.error('Failed to fetch sociological data:', err);

        setLoading(false);

      });

  }, []);



  const COLORS = ['#38bdf8', '#f472b6', '#a855f7'];



  // Common Card Style

  const cardStyle = {

    backgroundColor: '#1e293b',

    padding: '20px',

    borderRadius: '12px',

    border: '1px solid #334155'

  };



  if (loading) return <div style={{ padding: '30px', color: '#38bdf8', height: '100%', backgroundColor: '#0f172a' }}>Loading Sociological Data...</div>;

  if (!data || !data.ageData) return <div style={{ padding: '30px', color: '#ef4444', height: '100%', backgroundColor: '#0f172a' }}>Error loading data.</div>;



  const { ageData, genderData, socioEconomicData, correlationData, riskFactors, summaryCards } = data;



  const correlationConfig = {

    'Unemployment': { name: 'Unemployment Rate', xLabel: 'Unemployment Rate (%)', desc: 'Positive slope indicates a strong correlation between rising unemployment and higher crime rates.' },

    'Urbanization': { name: 'Urbanization Index', xLabel: 'Urbanization Index (0-100)', desc: 'Higher urbanization index strongly correlates with increased property crimes.' },

    'Migration': { name: 'Net Migration', xLabel: 'Migration Rate per 1000', desc: 'Moderate correlation observed between rapid migration influx and localized crime spikes.' },

    'Literacy': { name: 'Literacy Rate', xLabel: 'Literacy Rate (%)', desc: 'Negative slope: higher literacy rates correlate with lower overall crime rates.' },

    'Poverty': { name: 'Poverty Rate', xLabel: 'Poverty Rate (%)', desc: 'Strong positive correlation between poverty levels and violent crime incidents.' }

  };



  const currentCorr = correlationConfig[selectedCorrelation];

  const activeCorrData = correlationData ? correlationData[selectedCorrelation] || [] : [];



  const socioConfig = {

    'Income Level': socioEconomicData ? socioEconomicData.income : [],

    'Employment Status': socioEconomicData ? socioEconomicData.employment : [],

    'Education Level': socioEconomicData ? socioEconomicData.education : [],

    'Occupation': socioEconomicData ? socioEconomicData.occupation : []

  };

  const activeSocioData = socioConfig[selectedSocio] || [];



  return (

    <div style={{ padding: '30px', color: '#f8fafc', height: '100%', overflowY: 'auto', backgroundColor: '#0f172a' }}>

      <div style={{ marginBottom: '30px' }}>

        <h2 style={{ color: '#38bdf8', margin: '0 0 10px 0', fontSize: '1.8rem', letterSpacing: '1px' }}>Demographics & Social Risk Factors</h2>

        <p style={{ color: '#94a3b8', margin: 0, fontSize: '1rem', maxWidth: '800px' }}>

          Analyze crime distribution across age, gender, and socio-economic lines. Uncover deep sociological correlations between urban factors and crime rates.

        </p>

      </div>



      {/* Row 1: Summary Cards */}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px', marginBottom: '30px' }}>

        <div style={{ ...cardStyle, textAlign: 'center', borderTop: '4px solid #38bdf8' }}>

          <div style={{ fontSize: '0.85rem', color: '#94a3b8', marginBottom: '10px', textTransform: 'uppercase', letterSpacing: '1px' }}>Top Risk Age Group</div>

          <div style={{ fontSize: '1.8rem', fontWeight: 'bold', color: '#f8fafc' }}>{summaryCards?.topAge || 'N/A'}</div>

        </div>

        <div style={{ ...cardStyle, textAlign: 'center', borderTop: '4px solid #f472b6' }}>

          <div style={{ fontSize: '0.85rem', color: '#94a3b8', marginBottom: '10px', textTransform: 'uppercase', letterSpacing: '1px' }}>Highest Crime Gender</div>

          <div style={{ fontSize: '1.8rem', fontWeight: 'bold', color: '#f8fafc' }}>{summaryCards?.topGender || 'N/A'}</div>

        </div>

        <div style={{ ...cardStyle, textAlign: 'center', borderTop: '4px solid #f59e0b' }}>

          <div style={{ fontSize: '0.85rem', color: '#94a3b8', marginBottom: '10px', textTransform: 'uppercase', letterSpacing: '1px' }}>Highest Risk District</div>

          <div style={{ fontSize: '1.8rem', fontWeight: 'bold', color: '#f8fafc' }}>{summaryCards?.topDistrict || 'N/A'}</div>

        </div>

        <div style={{ ...cardStyle, textAlign: 'center', borderTop: '4px solid #ef4444' }}>

          <div style={{ fontSize: '0.85rem', color: '#94a3b8', marginBottom: '10px', textTransform: 'uppercase', letterSpacing: '1px' }}>Top Risk Factor</div>

          <div style={{ fontSize: '1.8rem', fontWeight: 'bold', color: '#f8fafc' }}>{summaryCards?.topRiskFactor || 'N/A'}</div>

        </div>

        <div style={{ ...cardStyle, textAlign: 'center', borderTop: '4px solid #10b981' }}>

          <div style={{ fontSize: '0.85rem', color: '#94a3b8', marginBottom: '10px', textTransform: 'uppercase', letterSpacing: '1px' }}>Top Correlated Indicator</div>

          <div style={{ fontSize: '1.8rem', fontWeight: 'bold', color: '#f8fafc' }}>{summaryCards?.topCorrelated || 'N/A'}</div>

        </div>

      </div>



      {/* Row 2: Descriptive Analytics */}

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '30px', marginBottom: '30px' }}>

        <div style={cardStyle}>

          <h3 style={{ margin: '0 0 20px 0', color: '#cbd5e1', fontSize: '1.1rem' }}>Crime Cases by Age Group</h3>

          <div style={{ height: '300px' }}>

            <ResponsiveContainer width="100%" height="100%">

              <BarChart data={ageData} margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>

                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />

                <XAxis dataKey="name" stroke="#94a3b8" />

                <YAxis stroke="#94a3b8" />

                <RechartsTooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', color: '#f8fafc' }} cursor={{fill: '#334155'}} />

                <Bar dataKey="cases" fill="#38bdf8" radius={[4, 4, 0, 0]} />

              </BarChart>

            </ResponsiveContainer>

          </div>

        </div>

        <div style={cardStyle}>

          <h3 style={{ margin: '0 0 20px 0', color: '#cbd5e1', fontSize: '1.1rem', textAlign: 'center' }}>Gender Distribution</h3>

          <div style={{ height: '300px' }}>

            <ResponsiveContainer width="100%" height="100%">

              <PieChart>

                <Pie

                  data={genderData}

                  cx="50%"

                  cy="50%"

                  innerRadius={70}

                  outerRadius={100}

                  paddingAngle={5}

                  dataKey="value"

                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}

                >

                  {genderData.map((entry, index) => (

                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />

                  ))}

                </Pie>

                <RechartsTooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', color: '#f8fafc' }} />

              </PieChart>

            </ResponsiveContainer>

          </div>

        </div>

      </div>



      {/* Row 3: Socio-Economic & Risk Factors */}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '30px', marginBottom: '30px' }}>

        <div style={cardStyle}>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>

            <h3 style={{ margin: 0, color: '#cbd5e1', fontSize: '1.1rem' }}>Socio-Economic Background</h3>

            <select 

              value={selectedSocio}

              onChange={(e) => setSelectedSocio(e.target.value)}

              style={{ backgroundColor: '#0f172a', color: '#94a3b8', border: '1px solid #334155', padding: '5px 10px', borderRadius: '4px' }}

            >

              <option value="Income Level">Income Level</option>

              <option value="Employment Status">Employment Status</option>

              <option value="Education Level">Education Level</option>

              <option value="Occupation">Occupation</option>

            </select>

          </div>

          <div style={{ height: '280px' }}>

            <ResponsiveContainer width="100%" height="100%">

              <BarChart data={activeSocioData} layout="vertical" margin={{ top: 5, right: 30, left: 60, bottom: 5 }}>

                <CartesianGrid strokeDasharray="3 3" stroke="#334155" horizontal={false} />

                <XAxis type="number" stroke="#94a3b8" />

                <YAxis dataKey="name" type="category" stroke="#94a3b8" />

                <RechartsTooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', color: '#f8fafc' }} cursor={{fill: '#334155'}} />

                <Bar dataKey="crimes" fill="#8b5cf6" radius={[0, 4, 4, 0]} barSize={40} />

              </BarChart>

            </ResponsiveContainer>

          </div>

        </div>



        <div style={cardStyle}>

          <h3 style={{ margin: '0 0 20px 0', color: '#cbd5e1', fontSize: '1.1rem' }}>Behavioral Risk Ranking</h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', marginTop: '10px' }}>

            {riskFactors.map(factor => (

              <div key={factor.name}>

                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>

                  <span style={{ fontSize: '0.9rem', color: '#f8fafc' }}>{factor.name}</span>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>

                    <span style={{ fontSize: '0.9rem', color: factor.color, fontWeight: 'bold' }}>{factor.percent}%</span>

                    <span style={{ fontSize: '0.7rem', backgroundColor: factor.color + '22', color: factor.color, padding: '2px 8px', borderRadius: '10px', border: `1px solid ${factor.color}` }}>

                      {factor.level} Risk

                    </span>

                  </div>

                </div>

                <div style={{ width: '100%', height: '8px', backgroundColor: '#334155', borderRadius: '4px', overflow: 'hidden' }}>

                  <div style={{ width: `${factor.percent}%`, height: '100%', backgroundColor: factor.color, borderRadius: '4px' }}></div>

                </div>

              </div>

            ))}

          </div>

        </div>

      </div>



      {/* Row 4: Correlation Analysis */}

      <div style={{ marginBottom: '30px' }}>

        <div style={cardStyle}>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>

            <h3 style={{ margin: 0, color: '#cbd5e1', fontSize: '1.1rem' }}>Correlation Analysis</h3>

            <select 

              value={selectedCorrelation}

              onChange={(e) => setSelectedCorrelation(e.target.value)}

              style={{ backgroundColor: '#0f172a', color: '#94a3b8', border: '1px solid #334155', padding: '5px 10px', borderRadius: '4px' }}

            >

              <option value="Unemployment">Unemployment vs Crime</option>

              <option value="Urbanization">Urbanization vs Crime</option>

              <option value="Migration">Migration vs Crime</option>

              <option value="Literacy">Literacy vs Crime</option>

              <option value="Poverty">Poverty vs Crime</option>

            </select>

          </div>

          <div style={{ height: '350px' }}>

            <ResponsiveContainer width="100%" height="100%">

              <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 0 }}>

                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />

                <XAxis type="number" dataKey="x" name={currentCorr.name} stroke="#94a3b8" label={{ value: currentCorr.xLabel, position: 'insideBottom', offset: -10, fill: '#94a3b8' }} />

                <YAxis type="number" dataKey="y" name="Crime Rate (Per 100k)" stroke="#94a3b8" label={{ value: 'Crime Rate', angle: -90, position: 'insideLeft', fill: '#94a3b8' }} />

                <ZAxis range={[60, 60]} />

                <RechartsTooltip cursor={{ strokeDasharray: '3 3' }} contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', color: '#f8fafc' }} />

                <Scatter name="Districts" data={activeCorrData} fill="#10b981" />

              </ScatterChart>

            </ResponsiveContainer>

          </div>

          <p style={{ fontSize: '0.8rem', color: '#94a3b8', marginTop: '15px', textAlign: 'center' }}>

            {currentCorr.desc}

          </p>

        </div>

      </div>



    </div>

  );

}

