import React from 'react';
import { PillStepper } from '../components/PillStepper';
import { useAudit } from '../context/AuditContext';
import TargetSetupStep from '../steps/TargetSetupStep';
import AutomatedResultsStep from '../steps/AutomatedResultsStep';

export function AuditLayout() {
  const { state } = useAudit();

  const renderStepContent = () => {
    switch (state.activeStep) {
      case 0:
        return <TargetSetupStep />;
      case 1:
        return <AutomatedResultsStep />;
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
    <div className="audit-layout" style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', background: 'var(--bg-app, #ffffff)', fontFamily: 'var(--font-primary, sans-serif)' }}>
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