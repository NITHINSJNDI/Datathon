import React, { useEffect, useRef, useState } from 'react';

import cytoscape from 'cytoscape';

import { Search } from 'lucide-react';



export default function NetworkGraph({ caseId, setCaseId }) {

  const containerRef = useRef(null);

  const cyRef = useRef(null);

  

  const [viewMode, setViewMode] = useState('CRIMINAL');

  const [isEditorOpen, setIsEditorOpen] = useState(false);

  const [currentNodes, setCurrentNodes] = useState([]);

  const [localSearch, setLocalSearch] = useState(caseId || '');

  

  const [graphsData, setGraphsData] = useState(null);

  const [availableCases, setAvailableCases] = useState([]);

  

  // Custom Node Form State

  const [newNodeLabel, setNewNodeLabel] = useState('');

  const [newNodeType, setNewNodeType] = useState('person');

  const [connectToNode, setConnectToNode] = useState('');

  const [edgeLabel, setEdgeLabel] = useState('');



  // Automatically switch view mode based on caseId

  useEffect(() => {

    if (caseId) {

      if (caseId.toUpperCase().includes('FRAUD') || caseId.toUpperCase().includes('FIN') || caseId === 'FIR-2026-999') {

        setViewMode('FINANCIAL');

      } else {

        setViewMode('CRIMINAL');

      }

    }

  }, [caseId]);



  // Fetch graph definitions

  useEffect(() => {

    fetch('/server/api-backend/api/v1/analytics/network')

      .then(res => res.json())

      .then(data => {

        if(data && data.graphs) {

          setGraphsData(data.graphs);

        } else if (data && (data.detail || data.status === "failure")) {

          setGraphsData({});

        }

      })

      .catch(err => console.error('Failed to fetch network graph data', err));

      

    // Fetch all cases for the dropdown

    fetch('/server/api-backend/api/v1/cases')

      .then(res => res.json())

      .then(data => {

        if(data && data.cases) {

          setAvailableCases(data.cases);

        }

      })

      .catch(err => console.error('Failed to fetch cases list', err));

  }, []);



  // 1. Graph Initialization Logic

  useEffect(() => {

    if (!graphsData) return; // Wait for data to load

    

    let elements = [];

    let themeColor = '#ef4444'; // default red



    if (caseId) {

      if (viewMode === 'CRIMINAL') themeColor = '#3b82f6';

      else if (viewMode === 'FINANCIAL') themeColor = '#0ea5e9';



      if (graphsData && graphsData[caseId]) {

        elements = graphsData[caseId];

      }

    }



    // Initialize Cytoscape

    cyRef.current = cytoscape({

      container: containerRef.current,

      elements: elements,

      style: [

        {

          selector: 'node',

          style: {

            'background-color': '#0f172a',

            'border-width': 1.5,

            'border-color': themeColor,

            'label': 'data(label)',

            'color': '#cbd5e1',

            'font-family': 'Inter, system-ui, sans-serif',

            'font-size': '11px',

            'text-valign': 'bottom',

            'text-margin-y': '6px',

            'width': 32,

            'height': 32,

            'text-background-color': '#0f172a',

            'text-background-opacity': 0.8,

            'text-background-padding': '3px',

            'text-background-shape': 'roundrectangle'

          }

        },

        // Dynamic Node Shapes based on type

        {

          selector: 'node[type="person"], node[type="hacker"]',

          style: { 'shape': 'ellipse' }

        },

        {

          selector: 'node[type="location"], node[type="web"]',

          style: { 'shape': 'hexagon' }

        },

        {

          selector: 'node[type="account"], node[type="crypto"], node[type="server"], node[type="vehicle"]',

          style: { 'shape': 'round-rectangle' }

        },

        {

          selector: 'node[type="business"], node[type="botnet"], node[type="custom"]',

          style: { 'shape': 'diamond' }

        },

        {

          selector: 'edge',

          style: {

            'width': 1.5,

            'line-color': '#475569',

            'line-opacity': 0.8,

            'target-arrow-color': '#475569',

            'target-arrow-shape': 'triangle',

            'curve-style': 'bezier',

            'label': 'data(label)',

            'font-size': '9px',

            'color': '#94a3b8',

            'text-rotation': 'autorotate',

            'text-background-color': '#0f172a',

            'text-background-opacity': 0.6,

            'text-background-padding': '2px',

          }

        }

      ]

    });



    const layout = cyRef.current.layout({

      name: 'cose',

      directed: true,

      padding: 50,

      animate: false,

      nodeRepulsion: 4000,

      idealEdgeLength: 100,

      edgeElasticity: 100

    });

    layout.run();

    

    updateNodeList();



    return () => {

      if (layout) layout.stop();

      if (cyRef.current) {

        cyRef.current.stop(true, true);

        cyRef.current.destroy();

      }

    };

  }, [viewMode, caseId, graphsData]); 



  const updateNodeList = () => {

    if (cyRef.current) {

      const nodes = cyRef.current.nodes().map(n => ({

        id: n.id(),

        label: n.data('label')

      }));

      setCurrentNodes(nodes);

    }

  };



  const handleAddNode = (e) => {

    e.preventDefault();

    if (!newNodeLabel.trim() || !cyRef.current) return;



    const newId = `custom-${Date.now()}`;

    const newElements = [

      { data: { id: newId, label: newNodeLabel, type: newNodeType } }

    ];



    if (connectToNode) {

      newElements.push({

        data: { source: newId, target: connectToNode, label: edgeLabel || 'Connected To' }

      });

    }



    cyRef.current.add(newElements);

    

    cyRef.current.layout({

      name: 'cose',

      padding: 70,

      nodeRepulsion: 400000,

      idealEdgeLength: 100,

      animate: true,

      animationDuration: 500

    }).run();



    setNewNodeLabel('');

    setEdgeLabel('');

    updateNodeList();

  };



  return (

    <div style={{ height: '100%', width: '100%', display: 'flex', flexDirection: 'column', backgroundColor: '#0f172a', position: 'relative', overflow: 'hidden' }}>

      <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', width: '600px', height: '600px', background: 'radial-gradient(circle, rgba(30,41,59,0.8) 0%, rgba(15,23,42,0) 70%)', pointerEvents: 'none', zIndex: 0 }}></div>

      

      <div style={{ padding: '20px 25px', borderBottom: '1px solid rgba(255,255,255,0.05)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', zIndex: 2, background: 'rgba(15,23,42,0.6)', backdropFilter: 'blur(12px)' }}>

        

        <div style={{ display: 'flex', alignItems: 'center', gap: '25px' }}>

          <h3 style={{ margin: 0, color: '#f8fafc', fontSize: '1.2rem', letterSpacing: '0.5px' }}>Relationship Topology</h3>

          <form 

            onSubmit={(e) => {

              e.preventDefault();

              if (localSearch.trim() && setCaseId) {

                setCaseId(localSearch.trim());

              }

            }}

            style={{ display: 'flex', alignItems: 'center' }}

          >

            <input 

              type="text"

              placeholder="Enter Case ID (e.g. FIR-2026-3708)"

              value={localSearch}

              onChange={(e) => setLocalSearch(e.target.value)}

              style={{ padding: '8px 12px', borderRadius: '4px 0 0 4px', border: '1px solid #38bdf8', backgroundColor: '#0f172a', color: '#f8fafc', outline: 'none', width: '250px', fontSize: '0.9rem' }}

            />

            <button 

              type="submit"

              style={{ padding: '8px 12px', borderRadius: '0 4px 4px 0', border: '1px solid #38bdf8', borderLeft: 'none', backgroundColor: '#38bdf8', color: '#0f172a', cursor: 'pointer', fontWeight: 'bold' }}

            >

              <Search size={16} />

            </button>

          </form>

        </div>



        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center' }}>

          

          <button 

            onClick={() => setIsEditorOpen(!isEditorOpen)} 

            style={{ padding: '8px 16px', backgroundColor: isEditorOpen ? '#334155' : '#4f46e5', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '8px' }}

          >

            {isEditorOpen ? 'Close Editor' : '+ Add Node'}

          </button>

        </div>

      </div>



      <div style={{ flex: 1, position: 'relative', display: 'flex' }}>

        

        {!graphsData ? (

          <div style={{ flex: 1, display: 'flex', justifyContent: 'center', alignItems: 'center', color: '#38bdf8' }}>Loading Graph Data...</div>

        ) : (

          <div style={{ flex: 1, position: 'relative', zIndex: 1 }}>

            <div ref={containerRef} style={{ width: '100%', height: '100%', position: 'absolute' }} />

          </div>

        )}



        {isEditorOpen && (

          <div style={{ width: '320px', backgroundColor: 'rgba(30, 41, 59, 0.95)', backdropFilter: 'blur(10px)', borderLeft: '1px solid #334155', padding: '25px', display: 'flex', flexDirection: 'column', zIndex: 5, boxShadow: '-5px 0 25px rgba(0,0,0,0.5)' }}>

            <h3 style={{ margin: '0 0 20px 0', color: '#4f46e5', fontSize: '1.2rem', borderBottom: '1px solid #334155', paddingBottom: '10px' }}>Node Editor</h3>

            

            <form onSubmit={handleAddNode} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>

              <div>

                <label style={{ display: 'block', color: '#94a3b8', fontSize: '0.85rem', marginBottom: '5px' }}>Node Label</label>

                <input 

                  type="text" 

                  placeholder="e.g. 👤 John Doe"

                  value={newNodeLabel}

                  onChange={(e) => setNewNodeLabel(e.target.value)}

                  style={{ width: '100%', padding: '10px', backgroundColor: '#0f172a', border: '1px solid #334155', color: '#f8fafc', borderRadius: '4px', outline: 'none' }}

                  required

                />

              </div>



              <div>

                <label style={{ display: 'block', color: '#94a3b8', fontSize: '0.85rem', marginBottom: '5px' }}>Node Type (Shape)</label>

                <select 

                  value={newNodeType}

                  onChange={(e) => setNewNodeType(e.target.value)}

                  style={{ width: '100%', padding: '10px', backgroundColor: '#0f172a', border: '1px solid #334155', color: '#f8fafc', borderRadius: '4px', outline: 'none' }}

                >

                  <option value="person">Circle</option>

                  <option value="location">Hexagon</option>

                  <option value="account">Rectangle</option>

                  <option value="custom">Diamond</option>

                </select>

              </div>



              <div>

                <label style={{ display: 'block', color: '#94a3b8', fontSize: '0.85rem', marginBottom: '5px' }}>Connect To (Optional)</label>

                <select 

                  value={connectToNode}

                  onChange={(e) => setConnectToNode(e.target.value)}

                  style={{ width: '100%', padding: '10px', backgroundColor: '#0f172a', border: '1px solid #334155', color: '#f8fafc', borderRadius: '4px', outline: 'none' }}

                >

                  <option value="">-- No Connection --</option>

                  {currentNodes.map(node => (

                    <option key={node.id} value={node.id}>{node.label}</option>

                  ))}

                </select>

              </div>



              {connectToNode && (

                <div>

                  <label style={{ display: 'block', color: '#94a3b8', fontSize: '0.85rem', marginBottom: '5px' }}>Relationship Label</label>

                  <input 

                    type="text" 

                    placeholder="e.g. Associated With"

                    value={edgeLabel}

                    onChange={(e) => setEdgeLabel(e.target.value)}

                    style={{ width: '100%', padding: '10px', backgroundColor: '#0f172a', border: '1px solid #334155', color: '#f8fafc', borderRadius: '4px', outline: 'none' }}

                  />

                </div>

              )}



              <button type="submit" style={{ marginTop: '10px', padding: '12px', backgroundColor: '#4f46e5', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold', fontSize: '1rem' }}>

                Inject Node

              </button>

            </form>

          </div>

        )}

      </div>

    </div>

  );

}

