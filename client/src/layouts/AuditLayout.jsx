import React from 'react';
import { useAudit } from '../context/AuditContext';
import PillStepper from '../components/PillStepper';
import TargetSetupStep from '../steps/TargetSetupStep';
import AutomatedResultsStep from '../steps/AutomatedResultsStep';
import HybridAnalysisStep from '../steps/HybridAnalysisStep';
import RemediationReportStep from '../steps/RemediationReportStep';
import DashboardStep from '../steps/DashboardStep';
import '../App.css';

export default function AuditLayout() {
  const { state, dispatch, setHybridUnlocked, setHybridComplete } = useAudit();

  const handleNavigateNext = () => {
    if (state.activeStep === 1) {
      setHybridUnlocked(true);
    }
    const nextStep = Math.min(state.activeStep + 1, 4);
    dispatch({ type: 'SET_ACTIVE_STEP', payload: nextStep });
  };

  const renderStepContent = () => {
    switch (state.activeStep) {
      case 0:
        return <TargetSetupStep onNavigateNext={handleNavigateNext} />;
      case 1:
        return <AutomatedResultsStep onNavigateNext={handleNavigateNext} />;
      case 2:
        return (
          <HybridAnalysisStep
            scanTarget={state.targets?.[0] || state.results?.[0]?.url || ''}
            onComplete={(isComplete) => setHybridComplete(isComplete)}
            onNavigateNext={handleNavigateNext}
          />
        );
      case 3:
        return <RemediationReportStep onNavigateNext={handleNavigateNext} />;
      case 4:
        return <DashboardStep />;
      default:
        return <TargetSetupStep onNavigateNext={handleNavigateNext} />;
    }
  };

  return (
    <div className="audit-layout">
      <header className="audit-header shadow">
        <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '1rem 1.5rem', display: 'flex', alignItems: 'center', justifyContent: 'between' }}>
          <h1 style={{ fontSize: 'var(--font-size-h4)', fontWeight: 'var(--font-weight-heading)', margin: 0, color: 'var(--color-text-primary)' }}>WCAG / ADA Compliance Audit</h1>
          <span style={{ fontSize: 'var(--font-size-caption)', backgroundColor: 'var(--color-surface-subtle)', color: 'var(--color-text-secondary)', padding: '0.25rem 0.75rem', borderRadius: '9999px', fontWeight: 'var(--font-weight-ui-default)' }}>
            Phase 4 Workflow
          </span>
        </div>
        <PillStepper />
      </header>
      <main style={{ flex: 1, maxWidth: '1280px', width: '100%', margin: '0 auto', padding: '1.5rem' }}>
        {renderStepContent()}
      </main>
    </div>
  );
}
