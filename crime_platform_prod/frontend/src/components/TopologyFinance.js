import React, { useState, useEffect } from 'react';

import NetworkGraph from './NetworkGraph';

import FinancialReport from './FinancialReport';



export default function TopologyFinance({ caseId, setCaseId }) {

  const [isFinancial, setIsFinancial] = useState(false);



  useEffect(() => {

    // Smart detection: default to Financial Report if caseId hints at it, otherwise Network Graph

    if (caseId.toUpperCase().includes('FRAUD') || caseId.toUpperCase().includes('FIN') || caseId === 'FIR-2026-999') {

      setIsFinancial(true);

    } else {

      setIsFinancial(false);

    }

  }, [caseId]);



  return (

    <div style={{ height: '100%', display: 'flex', flexDirection: 'column', backgroundColor: '#0f172a' }}>

      <div style={{ padding: '15px 20px', borderBottom: '1px solid #334155', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>

        <h3 style={{ margin: 0, color: '#e2e8f0' }}>Topology & Finance Context</h3>

      </div>

      

      <div style={{ flex: 1, position: 'relative' }}>

        {isFinancial ? (

          <FinancialReport caseId={caseId} setCaseId={setCaseId} />

        ) : (

          <NetworkGraph caseId={caseId} setCaseId={setCaseId} />

        )}

      </div>

    </div>

  );

}

