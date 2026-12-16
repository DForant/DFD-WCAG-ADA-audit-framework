import React, { useState, useEffect } from 'react';
import './HybridAnalysisStep.css';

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
    <div className="card hybrid-container">
      <h2 className="hybrid-header-title">Hybrid Analysis & Semi-Automated Checklist</h2>
      <p className="hybrid-header-desc">
        Evaluate semi-automated WCAG 2.1 AA criteria that require human judgment alongside automated scanning results. Record your findings, assign statuses, and provide notes for remediation.
      </p>

      <div className="hybrid-list">
        {HYBRID_CRITERIA.map(criterion => {
          const item = evaluations[criterion.id] || { status: '', notes: '', targetUrl: scanTarget || '' };
          return (
            <div key={criterion.id} className="card hybrid-item-card">
              <div className="hybrid-item-header">
                <div>
                  <span className="hybrid-badge">
                    WCAG {criterion.wcag}
                  </span>
                  <h3 className="hybrid-item-title">{criterion.title}</h3>
                </div>
                <div className="hybrid-status-container">
                  <label className="hybrid-status-label">Status:</label>
                  <select
                    value={item.status}
                    onChange={(e) => handleStatusChange(criterion.id, e.target.value)}
                    className="hybrid-status-select"
                  >
                    <option value="">-- Select Status --</option>
                    <option value="Pass">Pass</option>
                    <option value="Fail">Fail</option>
                    <option value="Needs Review">Needs Review</option>
                    <option value="N/A">N/A</option>
                  </select>
                </div>
              </div>

              <p className="hybrid-item-desc">{criterion.description}</p>
              <div className="hybrid-guidance-box">
                <strong>Testing Guidance:</strong> {criterion.guidance}
              </div>

              <div className="hybrid-inputs-grid">
                <div>
                  <label className="hybrid-input-label">Target URL / Selector Reference</label>
                  <input
                    type="text"
                    value={item.targetUrl}
                    onChange={(e) => handleTargetUrlChange(criterion.id, e.target.value)}
                    placeholder="e.g., https://example.com/checkout"
                    className="hybrid-input-field"
                  />
                </div>
                <div>
                  <label className="hybrid-input-label">Auditor Notes & Observations</label>
                  <input
                    type="text"
                    value={item.notes}
                    onChange={(e) => handleNotesChange(criterion.id, e.target.value)}
                    placeholder="Enter observations or remediation notes..."
                    className="hybrid-input-field"
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="hybrid-footer">
        <div>
          {allEvaluated ? (
            <span className="hybrid-footer-status-pass">
              ✓ All hybrid heuristic items evaluated. Ready to proceed to manual testing.
            </span>
          ) : (
            <span className="hybrid-footer-status-warn">
              ⚠ Please assign a status to all hybrid criteria items to enable progression.
            </span>
          )}
        </div>
        <button
          type="button"
          disabled={!allEvaluated}
          onClick={onNavigateNext}
          className={allEvaluated ? 'btn-primary' : 'btn-secondary hybrid-btn-disabled'}
        >
          Proceed to Manual Testing
        </button>
      </div>
    </div>
  );
}
