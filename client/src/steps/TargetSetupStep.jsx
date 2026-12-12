import React, { useState } from 'react';
import { useAudit } from '../context/AuditContext.jsx';
import { validateTarget } from '../utils/validateTarget.js';
import './TargetSetupStep.css';

export default function TargetSetupStep() {
  const { targets, addTarget, removeTarget, startScan, scanStatus, automatedCompleted, setActiveStep } = useAudit();
  const [inputValue, setInputValue] = useState('');
  const [inlineError, setInlineError] = useState('');

  const handleAdd = (e) => {
    e.preventDefault();
    setInlineError('');
    const res = validateTarget(inputValue, targets);
    if (!res.valid) {
      setInlineError(res.error);
      return;
    }
    addTarget(res.normalized);
    setInputValue('');
  };

  const handleStartScan = async () => {
    if (targets.length === 0 || scanStatus === 'loading') return;
    setActiveStep(1);
    await startScan();
  };

  return (
    <div className="card target-setup-container">
      <h2 className="target-setup-title">1. Target Setup</h2>
      <p className="target-setup-desc">Add URLs or local file paths to audit for WCAG and ADA compliance.</p>

      <form onSubmit={handleAdd} className="target-form">
        <div>
          <label htmlFor="target-input" className="target-label">Target URL or File Path</label>
          <div className="target-input-row">
            <input
              id="target-input"
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="https://example.com or tests/unit/index.html"
              disabled={scanStatus === 'loading'}
              className="target-input"
            />
            <button type="submit" className="btn-secondary" disabled={scanStatus === 'loading'}>
              Add Target
            </button>
          </div>
          {inlineError && (
            <div role="alert" className="target-inline-error">
              {inlineError}
            </div>
          )}
        </div>
      </form>

      <div className="target-list-section">
        <h3 className="target-list-title">Configured Targets ({targets.length})</h3>
        {targets.length === 0 ? (
          <p className="target-empty-text">No targets configured yet. Please add at least one target.</p>
        ) : (
          <ul className="target-list">
            {targets.map((t, idx) => (
              <li key={idx} className="target-list-item">
                <span className="target-item-text" title={t}>{t}</span>
                <button
                  type="button"
                  aria-label={`Remove ${t}`}
                  onClick={() => removeTarget(idx)}
                  disabled={scanStatus === 'loading'}
                  className="target-remove-btn"
                >
                  Remove
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="target-actions-row">
        <button
          type="button"
          className="btn-primary"
          onClick={handleStartScan}
          disabled={targets.length === 0 || scanStatus === 'loading'}
        >
          {scanStatus === 'loading' ? 'Running Scan...' : 'Start Audit'}
        </button>

        {automatedCompleted && scanStatus !== 'loading' && (
          <button
            type="button"
            onClick={() => setActiveStep(1)}
            className="target-view-results-btn"
          >
            View Automated Results &rarr;
          </button>
        )}
      </div>
    </div>
  );
}
