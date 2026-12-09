import React, { useState, useEffect } from 'react';
import HybridAnalysisStep from './HybridAnalysisStep.jsx';

export default function AuditLayout() {
  const [activeStep, setActiveStep] = useState(1);
  const [scanCompleted, setScanCompleted] = useState(() => {
    return localStorage.getItem('dfd_scan_completed') === 'true';
  });
  const [hybridComplete, setHybridComplete] = useState(false);
  const [scanTarget, setScanTarget] = useState(() => {
    return localStorage.getItem('dfd_scan_target') || '';
  });

  useEffect(() => {
    localStorage.setItem('dfd_scan_completed', scanCompleted ? 'true' : 'false');
  }, [scanCompleted]);

  useEffect(() => {
    if (scanTarget) {
      localStorage.setItem('dfd_scan_target', scanTarget);
    }
  }, [scanTarget]);

  const handleCompleteScan = (target) => {
    setScanCompleted(true);
    if (target) setScanTarget(target);
  };

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col">
      <header className="bg-white shadow border-b border-gray-200 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <h1 className="text-xl font-bold text-gray-900">WCAG / ADA Audit Framework</h1>
          <span className="text-xs bg-blue-100 text-blue-800 px-2.5 py-1 rounded-full font-medium">
            Phase 4 Workflow
          </span>
        </div>
      </header>

      <nav className="bg-white border-b border-gray-200 px-6 py-3">
        <div className="max-w-7xl mx-auto flex items-center space-x-4 overflow-x-auto">
          <button
            onClick={() => setActiveStep(1)}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              activeStep === 1
                ? 'bg-blue-600 text-white'
                : 'text-gray-700 hover:bg-gray-100'
            }`}
          >
            Pill 1: Automated Scan
          </button>
          <button
            onClick={() => setActiveStep(2)}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              activeStep === 2
                ? 'bg-blue-600 text-white'
                : 'text-gray-700 hover:bg-gray-100'
            }`}
          >
            Pill 2: Normalization & Risk
          </button>
          <button
            onClick={() => scanCompleted && setActiveStep(3)}
            disabled={!scanCompleted}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              !scanCompleted
                ? 'opacity-50 cursor-not-allowed text-gray-400 bg-gray-50'
                : activeStep === 3
                ? 'bg-blue-600 text-white'
                : 'text-gray-700 hover:bg-gray-100'
            }`}
            title={!scanCompleted ? 'Complete an automated scan first to unlock Hybrid Analysis' : ''}
          >
            Pill 3: Hybrid Analysis
          </button>
          <button
            onClick={() => scanCompleted && hybridComplete && setActiveStep(4)}
            disabled={!scanCompleted || !hybridComplete}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              !scanCompleted || !hybridComplete
                ? 'opacity-50 cursor-not-allowed text-gray-400 bg-gray-50'
                : activeStep === 4
                ? 'bg-blue-600 text-white'
                : 'text-gray-700 hover:bg-gray-100'
            }`}
            title={!hybridComplete ? 'Complete hybrid analysis checklist items first' : ''}
          >
            Pill 4: Manual Testing
          </button>
          <button
            onClick={() => scanCompleted && setActiveStep(5)}
            disabled={!scanCompleted}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              !scanCompleted
                ? 'opacity-50 cursor-not-allowed text-gray-400 bg-gray-50'
                : activeStep === 5
                ? 'bg-blue-600 text-white'
                : 'text-gray-700 hover:bg-gray-100'
            }`}
          >
            Pill 5: Reporting
          </button>
        </div>
      </nav>

      <main className="flex-1 max-w-7xl w-full mx-auto p-6">
        {activeStep === 1 && (
          <div className="bg-white rounded-lg shadow p-6 text-center">
            <h2 className="text-xl font-semibold mb-4">Automated Scanner Workspace</h2>
            <p className="text-gray-600 mb-6">Execute automated axe-core accessibility scans against your target URLs.</p>
            <button
              onClick={() => handleCompleteScan('https://deanforantdesigns.com')}
              className="px-6 py-2.5 bg-blue-600 text-white rounded-md font-medium hover:bg-blue-700"
            >
              Simulate Successful Scan & Unlock Pill 3
            </button>
          </div>
        )}

        {activeStep === 2 && (
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-xl font-semibold mb-4">Normalization & Legal Risk Scorecard</h2>
            <p className="text-gray-600">Results normalized against WCAG 2.1 Level AA and ADA regulatory frameworks.</p>
          </div>
        )}

        {activeStep === 3 && (
          <HybridAnalysisStep
            scanTarget={scanTarget}
            onComplete={(isComplete) => setHybridComplete(isComplete)}
            onNavigateNext={() => setActiveStep(4)}
          />
        )}

        {activeStep === 4 && (
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-xl font-semibold mb-4">Manual Testing Workspace</h2>
            <p className="text-gray-600">Conduct manual screen reader and keyboard traversal audits.</p>
          </div>
        )}

        {activeStep === 5 && (
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-xl font-semibold mb-4">Reporting & Remediation Export</h2>
            <p className="text-gray-600">Compile Markdown remediation reports and export executive deliverables.</p>
          </div>
        )}
      </main>
    </div>
  );
}
