import React, { useState, useEffect } from 'react';
import './ManualTestingStep.css';

const MANUAL_CRITERIA = [
  {
    id: 'keyboard-trap',
    wcag: '2.1.2',
    title: 'No Keyboard Trap',
    description: 'If focus can be moved to a component of the page using a keyboard interface, focus can be moved away from that component using only a keyboard interface.',
    guidance: 'Tab into modals, custom widgets, or embedded components. Verify you can tab freely out of every element without getting stuck.'
  },
  {
    id: 'focus-visible-manual',
    wcag: '2.4.7',
    title: 'Focus Visible (Manual Verification)',
    description: 'Any keyboard operable user interface has a mode of operation where the keyboard focus indicator is visible.',
    guidance: 'Navigate the entire document using the Tab key. Verify that a clear outline or visual focus indicator is present on every interactive element.'
  },
  {
    id: 'resize-text',
    wcag: '1.4.4',
    title: 'Resize Text (200% Zoom & 320px Reflow)',
    description: 'Except for captions and images of text, text can be resized without assistive technology up to 200 percent without loss of content or functionality.',
    guidance: 'Zoom browser view to 200% and down to 320px viewport width. Verify that text does not overlap and no horizontal scrolling is required for primary content.'
  },
  {
    id: 'error-identification',
    wcag: '3.3.1',
    title: 'Error Identification & Recovery',
    description: 'If an input error is automatically detected, the item that is in error is identified and the error is described to the user in text.',
    guidance: 'Submit forms with missing or invalid data fields. Verify that inline error messages appear and are programmatically associated with the erroneous inputs.'
  }
];

export default function ManualTestingStep({ onComplete, onNavigateNext }) {
  const [evaluations, setEvaluations] = useState(() => {
    const saved = localStorage.getItem('dfd_manual_testing_evaluations');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {}
    }
    const initial = {};
    MANUAL_CRITERIA.forEach(c => {
      initial[c.id] = { status: '', notes: '', targetUrl: '' };
    });
    return initial;
  });

  useEffect(() => {
    localStorage.setItem('dfd_manual_testing_evaluations', JSON.stringify(evaluations));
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

  const allEvaluated = MANUAL_CRITERIA.every(c => {
    const item = evaluations[c.id];
    return item && item.status !== '';
  });

  useEffect(() => {
    if (onComplete) {
      onComplete(allEvaluated);
    }
  }, [allEvaluated, onComplete]);

  return (
    <div className="card manual-testing-container">
      <h2 className="manual-testing-title">Manual Testing Checklist</h2>
      <p className="manual-testing-desc">
        Complete structured manual WCAG 2.1 Level A and AA verification checks that require human auditor interaction, keyboard navigation, and zoom evaluation.
      </p>

      <div className="manual-testing-list">
        {MANUAL_CRITERIA.map(criterion => {
          const item = evaluations[criterion.id] || { status: '', notes: '', targetUrl: '' };
          return (
            <div key={criterion.id} className="card manual-testing-item-card">
              <div className="manual-testing-item-header">
                <div>
                  <span className="manual-testing-badge">
                    WCAG {criterion.wcag}
                  </span>
                  <h3 className="manual-testing-item-title">{criterion.title}</h3>
                </div>
                <div className="manual-testing-status-container">
                  <label className="manual-testing-status-label">Status:</label>
                  <select
                    value={item.status}
                    onChange={(e) => handleStatusChange(criterion.id, e.target.value)}
                    className="manual-testing-status-select"
                  >
                    <option value="">-- Select Status --</option>
                    <option value="Pass">Pass</option>
                    <option value="Fail">Fail</option>
                    <option value="Needs Review">Needs Review</option>
                    <option value="N/A">N/A</option>
                  </select>
                </div>
              </div>

              <p className="manual-testing-item-desc">{criterion.description}</p>
              <div className="manual-testing-guidance-box">
                <strong>Testing Guidance:</strong> {criterion.guidance}
              </div>

              <div className="manual-testing-inputs-grid">
                <div>
                  <label className="manual-testing-input-label">Target Element / URL Reference</label>
                  <input
                    type="text"
                    value={item.targetUrl}
                    onChange={(e) => handleTargetUrlChange(criterion.id, e.target.value)}
                    placeholder="e.g., #modal-dialog or checkout form"
                    className="manual-testing-input-field"
                  />
                </div>
                <div>
                  <label className="manual-testing-input-label">Auditor Notes & Observations</label>
                  <input
                    type="text"
                    value={item.notes}
                    onChange={(e) => handleNotesChange(criterion.id, e.target.value)}
                    placeholder="Enter manual testing notes..."
                    className="manual-testing-input-field"
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="manual-testing-footer">
        <div>
          {allEvaluated ? (
            <span className="manual-testing-footer-status-pass">
              All manual testing criteria evaluated successfully.
            </span>
          ) : (
            <span className="manual-testing-footer-status-warn">
              Please assign a status to all manual testing criteria items.
            </span>
          )}
        </div>
        <button
          type="button"
          disabled={!allEvaluated}
          onClick={onNavigateNext}
          className={allEvaluated ? 'btn-primary' : 'btn-secondary manual-testing-btn-disabled'}
        >
          Complete Manual Testing & Proceed to Report Export
        </button>
      </div>
    </div>
  );
}
