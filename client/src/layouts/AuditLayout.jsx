import React from 'react';
import { PillStepper } from '../components/PillStepper';
import { useAudit } from '../context/AuditContext';

export function AuditLayout() {
  const { state } = useAudit();

  const renderStepContent = () => {
    switch (state.activeStep) {
      case 0:
        return (
          <div>
            <h2>Target Setup</h2>
            <p>Configure and review audit targets (URLs or local files).</p>
            <ul>
              {state.targets.map((t, idx) => (
                <li key={idx}><code>{t}</code></li>
              ))}
            </ul>
          </div>
        );
      case 1:
        return (
          <div>
            <h2>Automated Audit</h2>
            <p>Run automated axe-core accessibility scans across targets.</p>
          </div>
        );
      case 2:
        return (
          <div>
            <h2>Hybrid Analysis</h2>
            <p>Evaluate semi-automated rules and structured heuristics.</p>
          </div>
        );
      case 3:
        return (
          <div>
            <h2>Manual Testing</h2>
            <p>Conduct screen reader, keyboard navigation, and manual checklists.</p>
          </div>
        );
      case 4:
        return (
          <div>
            <h2>Report Export</h2>
            <p>Generate and download executive markdown remediation reports.</p>
          </div>
        );
      default:
        return <div>Select a step above.</div>;
    }
  };

  return (
    <div className="audit-layout" style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', background: 'var(--bg-color, #ffffff)' }}>
      <header>
        <PillStepper />
      </header>
      <main style={{ padding: '2rem', flex: 1 }}>
        {renderStepContent()}
      </main>
    </div>
  );
}

export default AuditLayout;
