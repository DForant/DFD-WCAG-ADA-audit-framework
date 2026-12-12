import React from 'react';
import { useAudit } from '../context/AuditContext';
import PillStepper from '../components/PillStepper';
import TargetSetupStep from '../steps/TargetSetupStep';
import AutomatedResultsStep from '../steps/AutomatedResultsStep';
import HybridAnalysisStep from '../steps/HybridAnalysisStep';
import RemediationReportStep from '../steps/RemediationReportStep';
import DashboardStep from '../steps/DashboardStep';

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
    <div className="audit-layout min-h-screen bg-gray-100 flex flex-col">
      <header className="audit-header bg-white shadow border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <h1 className="text-xl font-bold text-gray-900">WCAG / ADA Compliance Audit</h1>
          <span className="text-xs bg-blue-100 text-blue-800 px-2.5 py-1 rounded-full font-medium">
            Phase 4 Workflow
          </span>
        </div>
        <PillStepper />
      </header>
      <main className="audit-content flex-1 max-w-7xl w-full mx-auto p-6">
        {renderStepContent()}
      </main>
    </div>
  );
}
