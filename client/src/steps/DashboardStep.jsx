import React from 'react';
import { useAudit } from '../context/AuditContext.jsx';

export default function DashboardStep() {
  const { auditResults, targets, resetAudit } = useAudit();

  const resultsList = auditResults?.results || [];
  let totalCritical = 0;
  let totalSerious = 0;
  let totalModerate = 0;
  let totalMinor = 0;
  let totalViolations = 0;

  resultsList.forEach(res => {
    if (res.summary) {
      totalCritical += res.summary.critical || 0;
      totalSerious += res.summary.serious || 0;
      totalModerate += res.summary.moderate || 0;
      totalMinor += res.summary.minor || 0;
      totalViolations += res.summary.total || 0;
    }
  });

  return (
    <div className="dashboard-step max-w-5xl mx-auto p-6 space-y-6">
      <div className="bg-white shadow rounded-lg p-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Audit Executive Dashboard</h2>
        <p className="text-gray-600 mb-6">
          High-level executive summary and compliance status for audited targets: {targets.join(', ')}
        </p>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-8">
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-center">
            <div className="text-3xl font-bold text-red-700">{totalCritical}</div>
            <div className="text-xs font-semibold text-red-600 uppercase mt-1">Critical</div>
          </div>
          <div className="bg-orange-50 border border-orange-200 rounded-lg p-4 text-center">
            <div className="text-3xl font-bold text-orange-700">{totalSerious}</div>
            <div className="text-xs font-semibold text-orange-600 uppercase mt-1">Serious</div>
          </div>
          <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 text-center">
            <div className="text-3xl font-bold text-amber-700">{totalModerate}</div>
            <div className="text-xs font-semibold text-amber-600 uppercase mt-1">Moderate</div>
          </div>
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-center">
            <div className="text-3xl font-bold text-blue-700">{totalMinor}</div>
            <div className="text-xs font-semibold text-blue-600 uppercase mt-1">Minor</div>
          </div>
          <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 text-center">
            <div className="text-3xl font-bold text-gray-900">{totalViolations}</div>
            <div className="text-xs font-semibold text-gray-600 uppercase mt-1">Total Issues</div>
          </div>
        </div>

        <div className="border-t border-gray-200 pt-6 flex justify-between items-center">
          <div className="text-sm text-gray-600">
            WCAG 2.1 Level AA & ADA Compliance Framework - All steps completed successfully.
          </div>
          <button
            type="button"
            onClick={resetAudit}
            className="px-4 py-2 bg-red-600 text-white rounded-md font-medium text-sm hover:bg-red-700 transition-colors"
          >
            Start New Audit
          </button>
        </div>
      </div>
    </div>
  );
}
