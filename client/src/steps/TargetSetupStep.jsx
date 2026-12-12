import React, { useState } from 'react';
import { useAudit } from '../context/AuditContext.jsx';
import { validateTarget } from '../utils/validateTarget.js';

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
    <div className="step-container">
      <h2>1. Target Setup</h2>
      <p>Add URLs or local file paths to audit for WCAG and ADA compliance.</p>

      <form onSubmit={handleAdd} className="target-form">
        <div className="form-group">
          <label htmlFor="target-input">Target URL or File Path</label>
          <div className="input-action-row">
            <input
              id="target-input"
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="https://example.com or tests/unit/index.html"
              disabled={scanStatus === 'loading'}
            />
            <button type="submit" className="btn-secondary" disabled={scanStatus === 'loading'}>
              Add Target
            </button>
          </div>
          {inlineError && (
            <div role="alert" className="error-message">
              {inlineError}
            </div>
          )}
        </div>
      </form>

      <div className="targets-list-section">
        <h3>Configured Targets ({targets.length})</h3>
        {targets.length === 0 ? (
          <p className="empty-notice">No targets configured yet. Please add at least one target.</p>
        ) : (
          <ul className="targets-list">
            {targets.map((t, idx) => (
              <li key={idx} className="target-item">
                <span className="target-url" title={t}>{t}</span>
                <button
                  type="button"
                  className="btn-danger-outline"
                  aria-label={`Remove ${t}`}
                  onClick={() => removeTarget(idx)}
                  disabled={scanStatus === 'loading'}
                >
                  Remove
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="step-actions" style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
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
            style={{
              padding: '0.625rem 1.25rem',
              background: '#10b981',
              color: '#fff',
              border: 'none',
              borderRadius: '0.375rem',
              fontWeight: '600',
              cursor: 'pointer'
            }}
          >
            View Automated Results &rarr;
          </button>
        )}
      </div>
    </div>
  );
}
