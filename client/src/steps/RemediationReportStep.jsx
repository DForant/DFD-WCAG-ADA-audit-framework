import React, { useState } from 'react';
import { useAudit } from '../context/AuditContext.jsx';

export default function RemediationReportStep({ onNavigateNext }) {
  const { auditResults, targets } = useAudit();
  const [copied, setCopied] = useState(false);

  const resultsList = auditResults?.results || [];
  let allViolations = [];
  resultsList.forEach(res => {
    if (Array.isArray(res.violations)) {
      allViolations.push(...res.violations);
    }
  });

  const matrixRows = allViolations.length === 0
    ? '| NONE | -- | -- | automated | No accessibility violations detected. |\n'
    : allViolations.map(v => '| **' + (v.impact || 'moderate').toUpperCase() + '** | `' + (v.id || 'unknown') + '` | ' + (v.wcag || 'WCAG 2.1 AA') + ' | automated | ' + (v.description || 'N/A').replace(/\|/g, '\\|') + ' |').join('\n');

  const markdownReport = `# WCAG / ADA Remediation Report\n\n**Target URL:** ` + (targets?.[0] || 'Unknown Target') + `  \n**Audit Timestamp:** ` + new Date().toISOString() + `  \n**Test Method:** automated  \n\n## 1. Executive Scorecard & Legal Risk Summary\nTotal Issues Detected: ` + allViolations.length + `\n\n## 2. Prioritized Issue Matrix\n| Severity | Rule ID | WCAG Ref | Test Method | Description |\n| :--- | :--- | :--- | :--- | :--- |\n` + matrixRows + '\n';

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(markdownReport);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy report:', err);
    }
  };

  return (
    <div className="remediation-report-step max-w-5xl mx-auto p-6 space-y-6">
      <div className="bg-white shadow rounded-lg p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-1">Remediation Report & Export</h2>
            <p className="text-gray-600">Review the generated Markdown remediation report and export or copy the findings.</p>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleCopy}
              className="px-4 py-2 border border-gray-300 rounded-md bg-white text-gray-700 hover:bg-gray-50 font-medium text-sm transition-colors"
            >
              {copied ? 'Copied to Clipboard!' : 'Copy Markdown Report'}
            </button>
          </div>
        </div>

        <div className="bg-gray-900 text-gray-100 p-4 rounded-lg font-mono text-xs overflow-x-auto max-h-96 shadow-inner">
          <pre><code>{markdownReport}</code></pre>
        </div>

        <div className="mt-8 flex justify-end">
          <button
            type="button"
            onClick={onNavigateNext}
            className="px-6 py-2.5 bg-blue-600 text-white rounded-md font-medium hover:bg-blue-700 transition-colors shadow"
          >
            Proceed to Dashboard &rarr;
          </button>
        </div>
      </div>
    </div>
  );
}
