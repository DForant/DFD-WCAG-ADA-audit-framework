import React, { useState } from 'react';
import { useAudit } from '../context/AuditContext.jsx';
import { validateTarget } from '../utils/validateTarget.js';
import './TargetSetupStep.css';

export function TargetSetupStep({ onNavigateNext }) {
  const { targets, addTarget, removeTarget, startScan, scanStatus } = useAudit();
  const [inputVal, setInputVal] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const handleAdd = (e) => {
    e.preventDefault();
    setErrorMsg('');
    const validation = validateTarget(inputVal, targets);
    if (!validation.valid) {
      setErrorMsg(validation.error);
      return;
    }
    addTarget(validation.normalized);
    setInputVal('');
  };

  const handleRunScan = async () => {
    if (targets.length === 0) return;
    await startScan();
    if (onNavigateNext) {
      onNavigateNext();
    }
  };

  return (
    <div className="card target-setup-container">
      <h2 className="target-setup-title">Audit Target Setup</h2>
      <p className="target-setup-desc">
        Add URLs or local file paths (e.g., tests/unit/index.html) to scan for WCAG and ADA compliance.
      </p>

      <form onSubmit={handleAdd} className="target-form">
        <label htmlFor="target-input" className="target-label">
          Target URL or File Path
        </label>
        <div className="target-input-row">
          <input
            id="target-input"
            type="text"
            value={inputVal}
            onChange={(e) => setInputVal(e.target.value)}
            placeholder="https://example.com or tests/unit/index.html"
            className="target-input"
          />
          <button type="submit" className="btn-primary">
            Add Target
          </button>
        </div>
        {errorMsg && <div className="target-inline-error">{errorMsg}</div>}
      </form>

      <div className="target-list-section">
        <h3 className="target-list-title">Configured Targets ({targets.length})</h3>
        {targets.length === 0 ? (
          <p className="target-empty-text">No targets added yet. Please add at least one target URL or file.</p>
        ) : (
          <ul className="target-list">
            {targets.map((t, index) => (
              <li key={index} className="target-list-item">
                <span className="target-item-text">{t}</span>
                <button
                  type="button"
                  onClick={() => removeTarget(index)}
                  className="target-remove-btn"
                  aria-label={`Remove target ${t}`}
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
          disabled={targets.length === 0 || scanStatus === 'loading'}
          onClick={handleRunScan}
          className="btn-primary"
        >
          {scanStatus === 'loading' ? 'Running Scan...' : 'Start Automated Scan &rarr;'}
        </button>
      </div>
    </div>
  );
}

export default TargetSetupStep;
