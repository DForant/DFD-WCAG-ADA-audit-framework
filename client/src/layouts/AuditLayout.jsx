import React from 'react';
import { useAudit } from '../context/AuditContext';
import PillStepper from '../components/PillStepper';
import TargetSetupStep from '../steps/TargetSetupStep';
import AutomatedResultsStep from '../steps/AutomatedResultsStep';
import HybridAnalysisStep from '../steps/HybridAnalysisStep';
import RemediationReportStep from '../steps/RemediationReportStep';
import DashboardStep from '../steps/DashboardStep';

export default function AuditLayout() {
  const { state, dispatch } = useAudit();

  const handleStepClick = (stepIndex) => {
    dispatch({ type: 'SET_ACTIVE_STEP', payload: stepIndex });
  };

  const handleNavigateNext = () => {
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
            scanTarget={state.scanTarget || state.results?.[0]?.url || ''}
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
      <header className="audit-header">
        <h1>WCAG / ADA Compliance Audit</h1>
        <PillStepper activeStep={state.activeStep} onStepClick={handleStepClick} />
      </header>
      <main className="audit-content">
        {renderStepContent()}
      </main>
    </div>
  );
}
