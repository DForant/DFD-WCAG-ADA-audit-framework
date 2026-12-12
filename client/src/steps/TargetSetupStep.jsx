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
    <div className="card" style={{ maxWidth: '800px', margin: '0 auto' }}>
      <h2 style={{ fontSize: 'var(--font-size-h3)', marginBottom: '0.5rem' }}>1. Target Setup</h2>
      <p style={{ color: 'var(--color-text-secondary)', marginBottom: '1.5rem', fontSize: 'var(--font-size-body-sm)' }}>Add URLs or local file paths to audit for WCAG and ADA compliance.</p>

      <form onSubmit={handleAdd} style={{ marginBottom: '1.5rem' }}>
        <div>
          <label htmlFor="target-input" style={{ display: 'block', fontSize: 'var(--font-size-body-sm)', fontWeight: 'var(--font-weight-subheading)', marginBottom: '0.5rem' }}>Target URL or File Path</label>
          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <input
              id="target-input"
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="https://example.com or tests/unit/index.html"
              disabled={scanStatus === 'loading'}
              style={{
                flex: 1,
                padding: '0.75rem',
                borderRadius: '6px',
                border: '1px solid var(--color-border-subtle)',
                backgroundColor: 'var(--color-surface-subtle)',
                color: 'var(--color-text-primary)',
                fontFamily: 'var(--font-family-body)',
                fontSize: 'var(--font-size-body)'
              }}
            />
            <button type="submit" className="btn-secondary" disabled={scanStatus === 'loading'}>
              Add Target
            </button>
          </div>
          {inlineError && (
            <div role="alert" style={{ marginTop: '0.5rem', color: '#dc2626', fontSize: 'var(--font-size-body-sm)' }}>
              {inlineError}
            </div>
          )}
        </div>
      </form>

      <div style={{ marginBottom: '2rem' }}>
        <h3 style={{ fontSize: 'var(--font-size-h4)', marginBottom: '1rem' }}>Configured Targets ({targets.length})</h3>
        {targets.length === 0 ? (
          <p style={{ color: 'var(--color-text-secondary)', fontStyle: 'italic', fontSize: 'var(--font-size-body-sm)' }}>No targets configured yet. Please add at least one target.</p>
        ) : (
          <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {targets.map((t, idx) => (
              <li key={idx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.75rem 1rem', background: 'var(--color-surface-subtle)', borderRadius: '6px', border: '1px solid var(--color-border-subtle)' }}>
                <span style={{ fontFamily: 'var(--font-family-code)', fontSize: 'var(--font-size-body-sm)', color: 'var(--color-text-primary)' }} title={t}>{t}</span>
                <button
                  type="button"
                  aria-label={`Remove ${t}`}
                  onClick={() => removeTarget(idx)}
                  disabled={scanStatus === 'loading'}
                  style={{ background: 'transparent', border: 'none', color: '#dc2626', cursor: 'pointer', fontSize: 'var(--font-size-body-sm)', fontWeight: 'var(--font-weight-ui-default)' }}
                >
                  Remove
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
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
              padding: '0.75rem 1.5rem',
              background: 'var(--color-action-accent)',
              color: '#ffffff',
              border: 'none',
              borderRadius: '6px',
              fontFamily: 'var(--font-family-body)',
              fontWeight: 'var(--font-weight-ui-default)',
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
