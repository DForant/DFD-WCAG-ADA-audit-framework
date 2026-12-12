import React, { useState } from 'react';
import { useAudit } from '../context/AuditContext.jsx';
import ViolationCard from '../components/ViolationCard.jsx';

export function AutomatedResultsStep({ onNavigateNext }) {
  const {
    targets,
    scanStatus,
    auditResults,
    scanError,
    startScan,
    setActiveStep,
    setHybridUnlocked
  } = useAudit();

  const [selectedSeverity, setSelectedSeverity] = useState('all');
  const [selectedTargetUrl, setSelectedTargetUrl] = useState('all');

  if (scanStatus === 'loading') {
    return (
      <div role="status" aria-live="polite" className="card" style={{ textAlign: 'center', padding: '3rem' }}>
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        <h3 style={{ fontFamily: 'var(--font-family-heading)', fontSize: 'var(--font-size-h3)', marginBottom: '0.5rem' }}>Running Automated Accessibility Audit...</h3>
        <p style={{ color: 'var(--color-text-secondary)', fontSize: 'var(--font-size-body-sm)' }}>
          Auditing target(s): {targets.join(', ')}
        </p>
        <div className="spinner" style={{ margin: '2rem auto', width: '40px', height: '40px', border: '4px solid var(--color-border-subtle)', borderTop: '4px solid var(--color-action-primary)', borderRadius: '50%', animation: 'spin 1s linear infinite' }} />
      </div>
    );
  }

  if (scanStatus === 'error') {
    return (
      <div role="alert" className="card" style={{ borderColor: '#fca5a5', background: 'var(--color-surface-subtle)' }}>
        <h3 style={{ color: '#991b1b', fontSize: 'var(--font-size-h3)' }}>Scan Execution Error</h3>
        <p style={{ color: 'var(--color-text-primary)', fontSize: 'var(--font-size-body-sm)' }}>{scanError || 'Failed to execute automated scan.'}</p>
        <div style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem' }}>
          <button onClick={startScan} className="btn-primary">
            Retry Scan
          </button>
          <button onClick={() => setActiveStep(0)} className="btn-secondary">
            Back to Target Setup
          </button>
        </div>
      </div>
    );
  }

  if (!auditResults) {
    return (
      <div className="card" style={{ textAlign: 'center', maxWidth: '600px', margin: '2rem auto' }}>
        <h3 style={{ fontSize: 'var(--font-size-h3)', marginBottom: '0.5rem' }}>No Automated Scan Results Yet</h3>
        <p style={{ color: 'var(--color-text-secondary)', marginBottom: '1.5rem', fontSize: 'var(--font-size-body-sm)' }}>
          Configure your audit targets and start a scan to view automated WCAG/ADA violations.
        </p>
        <button
          onClick={() => setActiveStep(0)}
          className="btn-primary"
        >
          Go to Target Setup
        </button>
      </div>
    );
  }

  const resultsList = auditResults?.results || [];

  let totalCritical = 0;
  let totalSerious = 0;
  let totalModerate = 0;
  let totalMinor = 0;
  const allViolations = [];

  resultsList.forEach((res) => {
    if (res.summary) {
      totalCritical += res.summary.critical || 0;
      totalSerious += res.summary.serious || 0;
      totalModerate += res.summary.moderate || 0;
      totalMinor += res.summary.minor || 0;
    }
    if (Array.isArray(res.violations)) {
      res.violations.forEach((v) => {
        allViolations.push({
          ...v,
          targetUrl: res.target || res.url || 'Unknown Target'
        });
      });
    }
  });

  const totalIssues = totalCritical + totalSerious + totalModerate + totalMinor;
  const severityWeight = { critical: 4, serious: 3, moderate: 2, minor: 1 };

  const filteredViolations = allViolations
    .filter((v) => {
      const sev = (v.impact || v.severity || 'moderate').toLowerCase();
      if (selectedSeverity !== 'all' && sev !== selectedSeverity) return false;
      if (selectedTargetUrl !== 'all' && v.targetUrl !== selectedTargetUrl) return false;
      return true;
    })
    .sort((a, b) => {
      const sa = (a.impact || a.severity || 'moderate').toLowerCase();
      const sb = (b.impact || b.severity || 'moderate').toLowerCase();
      return (severityWeight[sb] || 0) - (severityWeight[sa] || 0);
    });

  const targetUrls = Array.from(new Set(resultsList.map((r) => r.target || r.url).filter(Boolean)));

  const handleProceedToHybrid = () => {
    setHybridUnlocked(true);
    if (onNavigateNext) {
      onNavigateNext();
    } else {
      setActiveStep(2);
    }
  };

  return (
    <div className="card" style={{ maxWidth: '1000px', margin: '0 auto' }}>
      <h2 style={{ fontSize: 'var(--font-size-h2)', marginBottom: '0.5rem' }}>Automated Execution & Results</h2>
      <p style={{ color: 'var(--color-text-secondary)', marginBottom: '1.5rem', fontSize: 'var(--font-size-body-sm)' }}>
        Review accessibility violations detected across audited targets categorized by severity and WCAG standards.
      </p>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
        <div className="card" style={{ textAlign: 'center', padding: '1rem' }}>
          <div style={{ fontSize: 'var(--font-size-h3)', fontWeight: 'var(--font-weight-heading)', color: '#dc2626' }}>{totalCritical}</div>
          <div style={{ fontSize: 'var(--font-size-caption)', color: 'var(--color-text-secondary)', fontWeight: 'var(--font-weight-subheading)' }}>Critical</div>
        </div>
        <div className="card" style={{ textAlign: 'center', padding: '1rem' }}>
          <div style={{ fontSize: 'var(--font-size-h3)', fontWeight: 'var(--font-weight-heading)', color: '#d97706' }}>{totalSerious}</div>
          <div style={{ fontSize: 'var(--font-size-caption)', color: 'var(--color-text-secondary)', fontWeight: 'var(--font-weight-subheading)' }}>Serious</div>
        </div>
        <div className="card" style={{ textAlign: 'center', padding: '1rem' }}>
          <div style={{ fontSize: 'var(--font-size-h3)', fontWeight: 'var(--font-weight-heading)', color: '#ca8a04' }}>{totalModerate}</div>
          <div style={{ fontSize: 'var(--font-size-caption)', color: 'var(--color-text-secondary)', fontWeight: 'var(--font-weight-subheading)' }}>Moderate</div>
        </div>
        <div className="card" style={{ textAlign: 'center', padding: '1rem' }}>
          <div style={{ fontSize: 'var(--font-size-h3)', fontWeight: 'var(--font-weight-heading)', color: 'var(--color-action-accent)' }}>{totalMinor}</div>
          <div style={{ fontSize: 'var(--font-size-caption)', color: 'var(--color-text-secondary)', fontWeight: 'var(--font-weight-subheading)' }}>Minor</div>
        </div>
        <div className="card" style={{ textAlign: 'center', padding: '1rem' }}>
          <div style={{ fontSize: 'var(--font-size-h3)', fontWeight: 'var(--font-weight-heading)', color: 'var(--color-text-primary)' }}>{totalIssues}</div>
          <div style={{ fontSize: 'var(--font-size-caption)', color: 'var(--color-text-secondary)', fontWeight: 'var(--font-weight-subheading)' }}>Total Issues</div>
        </div>
      </div>

      <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
        <div>
          <label htmlFor="severity-filter" style={{ display: 'block', fontSize: 'var(--font-size-caption)', fontWeight: 'var(--font-weight-subheading)', marginBottom: '0.25rem' }}>Filter Severity:</label>
          <select
            id="severity-filter"
            value={selectedSeverity}
            onChange={(e) => setSelectedSeverity(e.target.value)}
            style={{ padding: '0.5rem', borderRadius: '6px', border: '1px solid var(--color-border-subtle)', background: 'var(--color-surface-subtle)', color: 'var(--color-text-primary)' }}
          >
            <option value="all">All Severities</option>
            <option value="critical">Critical</option>
            <option value="serious">Serious</option>
            <option value="moderate">Moderate</option>
            <option value="minor">Minor</option>
          </select>
        </div>

        {targetUrls.length > 1 && (
          <div>
            <label htmlFor="target-filter" style={{ display: 'block', fontSize: 'var(--font-size-caption)', fontWeight: 'var(--font-weight-subheading)', marginBottom: '0.25rem' }}>Filter Target URL:</label>
            <select
              id="target-filter"
              value={selectedTargetUrl}
              onChange={(e) => setSelectedTargetUrl(e.target.value)}
              style={{ padding: '0.5rem', borderRadius: '6px', border: '1px solid var(--color-border-subtle)', background: 'var(--color-surface-subtle)', color: 'var(--color-text-primary)' }}
            >
              <option value="all">All Target URLs</option>
              {targetUrls.map((url) => (
                <option key={url} value={url}>{url}</option>
              ))}
            </select>
          </div>
        )}
      </div>

      {resultsList.some((r) => r.status === 'error') && (
        <div className="card" style={{ marginBottom: '1.5rem', background: 'var(--color-surface-subtle)' }}>
          <h4 style={{ margin: '0 0 0.5rem 0', color: '#c05621' }}>Target Execution Notice</h4>
          <ul style={{ margin: 0, paddingLeft: '1.25rem' }}>
            {resultsList.filter((r) => r.status === 'error').map((errRes, i) => (
              <li key={i} style={{ fontSize: 'var(--font-size-body-sm)', color: 'var(--color-text-secondary)' }}>
                <strong>{errRes.target}:</strong> {errRes.error}
              </li>
            ))}
          </ul>
        </div>
      )}

      <div>
        {filteredViolations.length === 0 ? (
          <div className="card" style={{ textAlign: 'center' }}>
            <p style={{ margin: 0, color: 'var(--color-text-secondary)', fontSize: 'var(--font-size-body-sm)' }}>No accessibility violations match your filters.</p>
          </div>
        ) : (
          filteredViolations.map((v, index) => (
            <ViolationCard key={`${v.id}-${index}`} violation={v} />
          ))
        )}
      </div>

      <div style={{ marginTop: '2rem', display: 'flex', justifyContent: 'flex-end' }}>
        <button
          onClick={handleProceedToHybrid}
          className="btn-primary"
        >
          Proceed to Hybrid Analysis &rarr;
        </button>
      </div>
    </div>
  );
}

export default AutomatedResultsStep;
