import React, { useState, useEffect, useRef } from 'react';

import anime from 'animejs';

import ChatConsole from './components/ChatConsole';

import HotspotMap from './components/HotspotMap';

import TopologyFinance from './components/TopologyFinance';

import DataEntry from './components/DataEntry';

import Login from './components/Login';

import SociologicalInsights from './components/SociologicalInsights';

import OffenderProfiling from './components/OffenderProfiling';

import EmergingTrends from './components/EmergingTrends';

import InvestigatorSupport from './components/InvestigatorSupport';

import AuditLogs from './components/AuditLogs';

import TemporalAnalysis from './components/TemporalAnalysis';

import SupervisorDashboard from './components/SupervisorDashboard';

import CaseDetails from './components/CaseDetails';

import './App.css'; // Assume basic CSS exists



export default function App() {

  const [jwtToken, setJwtToken] = useState(sessionStorage.getItem('jwt_token') || null);

  const [activeTab, setActiveTab] = useState('CHATBOT');

  const [globalCaseId, setGlobalCaseId] = useState('');

  const [searchInput, setSearchInput] = useState('');



  const appRef = useRef(null);

  const sidebarRef = useRef(null);

  const headerRef = useRef(null);

  const contentRef = useRef(null);

  const logoRef = useRef(null);



  useEffect(() => {

    anime.timeline({ easing: 'easeOutExpo' })

      .add({ targets: appRef.current, opacity: [0, 1], duration: 1000 })

      .add({ targets: headerRef.current, translateY: [-50, 0], opacity: [0, 1], duration: 800 }, '-=500')

      .add({ targets: sidebarRef.current, translateX: [-100, 0], opacity: [0, 1], duration: 800 }, '-=600')

      .add({ targets: contentRef.current, scale: [0.95, 1], opacity: [0, 1], duration: 800 }, '-=600');



    anime({

      targets: logoRef.current,

      scale: [1, 1.05],

      opacity: [0.8, 1],

      direction: 'alternate',

      loop: true,

      easing: 'easeInOutSine',

      duration: 2000

    });

  }, []);



  const handleTabChange = (tabName) => {

    if (tabName === activeTab) return;

    anime({

      targets: contentRef.current,

      opacity: [0.2, 1],

      translateX: [20, 0],

      duration: 400,

      easing: 'easeOutQuad'

    });

    setActiveTab(tabName);

  };



  // Authentication temporarily disabled

  // if (!jwtToken) {

  //   return <Login onLoginSuccess={(token) => setJwtToken(token)} />;

  // }



  const handleGlobalSearch = (e) => {

    e.preventDefault();

    if(searchInput.trim()) {

      setGlobalCaseId(searchInput.trim());

    }

  };



  const renderActiveView = () => {

    switch(activeTab) {

      case 'CHATBOT': return <ChatConsole />;

      case 'GEO': return <HotspotMap />;

      case 'TEMPORAL': return <TemporalAnalysis />;

      case 'EMERGING': return <EmergingTrends />;

      case 'TOPOLOGY_FINANCE': return <TopologyFinance caseId={globalCaseId} setCaseId={setGlobalCaseId} />;

      case 'SOCIOLOGY': return <SociologicalInsights />;

      case 'OFFENDER': return <OffenderProfiling />;

      case 'INVESTIGATOR': return <InvestigatorSupport caseId={globalCaseId} setCaseId={setGlobalCaseId} />;

      case 'DATA_ENTRY': return <DataEntry setGlobalCaseId={setGlobalCaseId} />;

      case 'GOVERNANCE': return <AuditLogs />;

      case 'SUPERVISOR': return <SupervisorDashboard globalCaseId={globalCaseId} setGlobalCaseId={setGlobalCaseId} />;

      case 'CASE_DETAILS': return <CaseDetails />;

      default: return <ChatConsole />;

    }

  };



  const navBtnStyle = (tabName) => ({

    padding: '10px 15px',

    background: activeTab === tabName ? 'rgba(0, 243, 255, 0.15)' : 'transparent',

    color: activeTab === tabName ? '#00f3ff' : '#94a3b8',

    border: '1px solid transparent',

    borderLeft: activeTab === tabName ? '3px solid #00f3ff' : '3px solid transparent',

    borderRadius: '2px',

    cursor: 'pointer',

    fontSize: '0.85rem',

    textAlign: 'left',

    transition: 'all 0.2s ease'

  });



  return (

    <div ref={appRef} style={{ display: 'flex', flexDirection: 'column', height: '100vh', backgroundColor: '#050b14', color: '#00f3ff', opacity: 1 }}>

      <div className="scanlines"></div>

      

      {/* GOVT TOP HEADER */}

      <header ref={headerRef} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 20px', backgroundColor: '#020617', borderBottom: '2px solid #0284c7', zIndex: 10 }}>

        <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>

          <img 

            ref={logoRef}

            src="/logo.png" 

            alt="State Emblem" 

            style={{ width: '45px', height: '45px', objectFit: 'contain', filter: 'drop-shadow(0 0 5px #00f3ff)' }}

            onError={(e) => { e.target.style.display = 'none'; }}

          />

          <div>

            <h1 style={{ margin: 0, fontSize: '1.2rem', color: '#f8fafc', letterSpacing: '2px', textTransform: 'uppercase' }}>Department of State Police</h1>

            <p style={{ margin: '2px 0 0 0', fontSize: '0.75rem', color: '#00f3ff', letterSpacing: '1px' }}>Official Crime Analytics & Intelligence Platform</p>

          </div>

        </div>

        <div style={{ padding: '5px 15px', backgroundColor: 'rgba(239, 68, 68, 0.1)', border: '1px solid #ef4444', borderRadius: '4px', color: '#ef4444', fontSize: '0.8rem', fontWeight: 'bold', letterSpacing: '1px' }}>

          AUTHORIZED PERSONNEL ONLY

        </div>

      </header>



      <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>

        {/* LEFT SIDEBAR (Menu) */}

        <aside ref={sidebarRef} className="glow-container" style={{ width: '320px', minWidth: '320px', display: 'flex', flexDirection: 'column', backgroundColor: '#030712', borderRight: '1px solid rgba(0, 243, 255, 0.2)', zIndex: 5 }}>

          

          {/* Vertical Menu */}

          <nav style={{ display: 'flex', flexDirection: 'column', padding: '15px', gap: '5px', overflowY: 'auto' }}>

            <div style={{ fontSize: '0.7rem', color: '#64748b', marginBottom: '10px', fontWeight: 'bold', letterSpacing: '1px' }}>SYSTEM MODULES</div>

            <button onClick={() => handleTabChange('CHATBOT')} style={navBtnStyle('CHATBOT')}>AI Intelligence Agent</button>

            <button onClick={() => handleTabChange('GEO')} style={navBtnStyle('GEO')}>Spatial Hotspots</button>

            <button onClick={() => handleTabChange('TEMPORAL')} style={navBtnStyle('TEMPORAL')}>Temporal Analysis</button>

            <button onClick={() => handleTabChange('EMERGING')} style={navBtnStyle('EMERGING')}>Emerging Trends</button>

            <button onClick={() => handleTabChange('TOPOLOGY_FINANCE')} style={navBtnStyle('TOPOLOGY_FINANCE')}>Topology & Finance</button>

            <button onClick={() => handleTabChange('SOCIOLOGY')} style={navBtnStyle('SOCIOLOGY')}>Sociology Insights</button>

            <button onClick={() => handleTabChange('OFFENDER')} style={navBtnStyle('OFFENDER')}>Offender Profiling</button>

            <button onClick={() => handleTabChange('INVESTIGATOR')} style={navBtnStyle('INVESTIGATOR')}>Case Support</button>

            <button onClick={() => handleTabChange('DATA_ENTRY')} style={navBtnStyle('DATA_ENTRY')}>Data Entry</button>

            <button onClick={() => handleTabChange('GOVERNANCE')} style={navBtnStyle('GOVERNANCE')}>Audit Logs</button>

            <button onClick={() => handleTabChange('SUPERVISOR')} style={navBtnStyle('SUPERVISOR')}>Supervisor Dashboard</button>

            <button onClick={() => handleTabChange('CASE_DETAILS')} style={navBtnStyle('CASE_DETAILS')}>Case Details</button>

          </nav>

        </aside>



        {/* MAIN DATA VIEW */}

        <main ref={contentRef} style={{ flex: 1, display: 'flex', flexDirection: 'column', position: 'relative', overflow: 'hidden', backgroundColor: '#050b14', padding: '20px' }}>

          <section className="glow-container" style={{ flex: 1, backgroundColor: '#030712', overflow: 'hidden' }}>

            {renderActiveView()}

          </section>

        </main>

      </div>

    </div>

  );

}

