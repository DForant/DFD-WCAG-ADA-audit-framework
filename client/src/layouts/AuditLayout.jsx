import React from 'react';
import { useAudit } from '../context/AuditContext';
import PillStepper from '../components/PillStepper';
import TargetSetupStep from '../steps/TargetSetupStep';
import AutomatedResultsStep from '../steps/AutomatedResultsStep';
import HybridAnalysisStep from '../steps/HybridAnalysisStep';
import ManualTestingStep from '../steps/ManualTestingStep';
import RemediationReportStep from '../steps/RemediationReportStep';
import DashboardStep from '../steps/DashboardStep';
import './AuditLayout.css';

export default function AuditLayout() {
  const { state, dispatch, setHybridUnlocked, setHybridComplete, setManualComplete } = useAudit();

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
        return (
          <ManualTestingStep
            onComplete={(isComplete) => setManualComplete(isComplete)}
            onNavigateNext={handleNavigateNext}
          />
        );
      case 4:
        return <RemediationReportStep onNavigateNext={handleNavigateNext} />;
      case 5:
        return <DashboardStep />;
      default:
        return <TargetSetupStep onNavigateNext={handleNavigateNext} />;
    }
  };

  return (
    <div className="audit-layout">
      <header className="audit-header shadow">
        <div className="audit-header__inner">
          <h1 className="audit-header__title">WCAG / ADA Compliance Audit</h1>
          <span className="audit-header__badge">
            Phase 5 Workflow
          </span>
        </div>
        <PillStepper />
      </header>
      <main className="audit-main">
        {renderStepContent()}
      </main>
    </div>
  );
}
