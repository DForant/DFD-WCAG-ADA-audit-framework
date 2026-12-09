import React from 'react';
import PillStepper from '../components/PillStepper.jsx';
import TargetSetupStep from '../steps/TargetSetupStep.jsx';
import AutomatedResultsStep from '../steps/AutomatedResultsStep.jsx';
import HybridAnalysisStep from '../steps/HybridAnalysisStep.jsx';
import { useAudit } from '../context/AuditContext.jsx';

export default function AuditLayout() {
  const { state, setStep } = useAudit();

  const handleNavigateNext = () => {
    const nextStep = Math.min((state.activeStep || 0) + 1, 4);
    setStep(nextStep);
  };

  const renderStepContent = () => {
    switch (state.activeStep) {
      case 0:
        return <TargetSetupStep onNext={handleNavigateNext} />;
      case 1:
        return <AutomatedResultsStep onNext={handleNavigateNext} />;
      case 2:
        return <HybridAnalysisStep scanTarget={state.scanTarget} onNavigateNext={handleNavigateNext} />;
      case 3:
        return (
          <div className="p-6 bg-white rounded-lg shadow">
            <h2 className="text-xl font-bold mb-4">Manual Testing</h2>
            <p className="text-gray-600">Evaluate assistive technology accessibility and keyboard interaction flows.</p>
            <div className="mt-6 flex justify-between">
              <button
                onClick={() => setStep(2)}
                className="px-4 py-2 border rounded-md text-gray-700 hover:bg-gray-50"
              >
                Back to Hybrid Analysis
              </button>
              <button
                onClick={handleNavigateNext}
                className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700"
              >
                Proceed to Reporting
              </button>
            </div>
          </div>
        );
      case 4:
        return (
          <div className="p-6 bg-white rounded-lg shadow">
            <h2 className="text-xl font-bold mb-4">Reporting & Export</h2>
            <p className="text-gray-600">Compile compliance findings and export official remediation documentation.</p>
            <div className="mt-6 flex justify-between">
              <button
                onClick={() => setStep(3)}
                className="px-4 py-2 border rounded-md text-gray-700 hover:bg-gray-50"
              >
                Back to Manual Testing
              </button>
            </div>
          </div>
        );
      default:
        return <TargetSetupStep onNext={handleNavigateNext} />;
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <header className="mb-8">
        <h1 className="text-3xl font-extrabold text-gray-900">WCAG / ADA Compliance Audit</h1>
        <p className="text-gray-500 mt-1">Execute automated scans, semi-automated heuristics, and manual accessibility testing.</p>
      </header>
      <div className="mb-8">
        <PillStepper />
      </div>
      <main>{renderStepContent()}</main>
    </div>
  );
}
