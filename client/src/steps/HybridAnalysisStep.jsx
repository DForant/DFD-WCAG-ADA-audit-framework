import React, { useState, useEffect } from 'react';

const HYBRID_CRITERIA = [
  {
    id: 'focus-order',
    wcag: '2.4.3',
    title: 'Focus Order',
    description: 'If a navigational sequence can be navigated sequentially, focusable components receive focus in an order that preserves meaning and operability.',
    guidance: 'Navigate the page using the Tab key. Verify that focus moves logically through headers, navigation links, main content, and interactive controls.'
  },
  {
    id: 'meaningful-sequence',
    wcag: '1.3.2',
    title: 'Meaningful Sequence',
    description: 'When the sequence in which content is presented affects its meaning, a correct reading sequence can be programmatically determined.',
    guidance: 'Turn off CSS/styles or use screen reader reading mode to verify that DOM content flow matches visual reading order.'
  },
  {
    id: 'alt-text-quality',
    wcag: '1.1.1',
    title: 'Alt-Text Quality & Context',
    description: 'Non-text content has text alternatives that convey equivalent information, rather than superficial labels.',
    guidance: 'Inspect images and icons. Ensure alt text describes the function or content accurately rather than just repeating file names or saying \'image\'.' 
  },
  {
    id: 'dynamic-aria-updates',
    wcag: '4.1.2',
    title: 'Dynamic ARIA States & Live Regions',
    description: 'For all user interface components, the name and role can be programmatically determined; states, properties, and values can be set by the user.',
    guidance: 'Interact with modals, accordions, and dynamic notifications. Verify that aria-expanded, aria-hidden, and live region announcements update correctly.'
  }
];

export default function HybridAnalysisStep({ scanTarget, onComplete, onNavigateNext }) {
  const [evaluations, setEvaluations] = useState(() => {
    const saved = localStorage.getItem('dfd_hybrid_evaluations');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {}
    }
    const initial = {};
    HYBRID_CRITERIA.forEach(c => {
      initial[c.id] = { status: '', notes: '', targetUrl: scanTarget || '' };
    });
    return initial;
  });

  useEffect(() => {
    localStorage.setItem('dfd_hybrid_evaluations', JSON.stringify(evaluations));
  }, [evaluations]);

  const handleStatusChange = (id, status) => {
    setEvaluations(prev => ({
      ...prev,
      [id]: { ...prev[id], status }
    }));
  };

  const handleNotesChange = (id, notes) => {
    setEvaluations(prev => ({
      ...prev,
      [id]: { ...prev[id], notes }
    }));
  };

  const handleTargetUrlChange = (id, targetUrl) => {
    setEvaluations(prev => ({
      ...prev,
      [id]: { ...prev[id], targetUrl }
    }));
  };

  const allEvaluated = HYBRID_CRITERIA.every(c => {
    const item = evaluations[c.id];
    return item && item.status !== '';
  });

  useEffect(() => {
    if (onComplete) {
      onComplete(allEvaluated);
    }
  }, [allEvaluated, onComplete]);

  return (
    <div className="hybrid-analysis-container space-y-6 max-w-5xl mx-auto p-6">
      <div className="bg-white shadow rounded-lg p-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Hybrid Analysis & Semi-Automated Checklist</h2>
        <p className="text-gray-600 mb-6">
          Evaluate semi-automated WCAG 2.1 AA criteria that require human judgment alongside automated scanning results. Record your findings, assign statuses, and provide notes for remediation.
        </p>

        <div className="space-y-6">
          {HYBRID_CRITERIA.map(criterion => {
            const item = evaluations[criterion.id] || { status: '', notes: '', targetUrl: scanTarget || '' };
            return (
              <div key={criterion.id} className="border border-gray-200 rounded-lg p-5 bg-gray-50">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-3">
                  <div>
                    <span className="inline-block px-2.5 py-0.5 rounded text-xs font-semibold bg-blue-100 text-blue-800 mr-2">
                      WCAG {criterion.wcag}
                    </span>
                    <h3 className="text-lg font-semibold text-gray-900 inline-block">{criterion.title}</h3>
                  </div>
                  <div className="flex items-center gap-2">
                    <label className="text-xs font-medium text-gray-500">Status:</label>
                    <select
                      value={item.status}
                      onChange={(e) => handleStatusChange(criterion.id, e.target.value)}
                      className="border border-gray-300 rounded-md px-3 py-1.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="">-- Select Status --</option>
                      <option value="Pass">Pass</option>
                      <option value="Fail">Fail</option>
                      <option value="Needs Review">Needs Review</option>
                      <option value="N/A">N/A</option>
                    </select>
                  </div>
                </div>

                <p className="text-sm text-gray-700 mb-2">{criterion.description}</p>
                <div className="bg-blue-50 border-l-4 border-blue-400 p-3 mb-4 text-xs text-blue-900">
                  <strong>Testing Guidance:</strong> {criterion.guidance}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-3">
                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">Target URL / Selector Reference</label>
                    <input
                      type="text"
                      value={item.targetUrl}
                      onChange={(e) => handleTargetUrlChange(criterion.id, e.target.value)}
                      placeholder="e.g., https://example.com/checkout"
                      className="w-full border border-gray-300 rounded-md px-3 py-1.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">Auditor Notes & Observations</label>
                    <input
                      type="text"
                      value={item.notes}
                      onChange={(e) => handleNotesChange(criterion.id, e.target.value)}
                      placeholder="Enter observations or remediation notes..."
                      className="w-full border border-gray-300 rounded-md px-3 py-1.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-8 flex items-center justify-between border-t border-gray-200 pt-6">
          <div className="text-sm">
            {allEvaluated ? (
              <span className="text-green-600 font-medium">
                ✓ All hybrid heuristic items evaluated. Ready to proceed to manual testing.
              </span>
            ) : (
              <span className="text-amber-600 font-medium">
                ⚠ Please assign a status to all hybrid criteria items to enable progression.
              </span>
            )}
          </div>
          <button
            type="button"
            disabled={!allEvaluated}
            onClick={onNavigateNext}
            className={`px-6 py-2.5 rounded-md text-white font-medium shadow transition-colors ${
              allEvaluated
                ? 'bg-blue-600 hover:bg-blue-700 cursor-pointer'
                : 'bg-gray-300 cursor-not-allowed'
            }`}
          >
            Proceed to Manual Testing
          </button>
        </div>
      </div>
    </div>
  );
}
