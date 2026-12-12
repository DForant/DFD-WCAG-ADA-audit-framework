import React, { useState } from 'react';
import { useAudit } from '../context/AuditContext.jsx';
import ViolationCard from '../components/ViolationCard.jsx';
import './AutomatedResultsStep.css';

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
      <div role="status" aria-live="polite" className="card automated-spinner-container">
        <h3 className="automated-spinner-title">Running Automated Accessibility Audit...</h3>
        <p className="automated-spinner-subtitle">
          Auditing target(s): {targets.join(', ')}
        </p>
        <div className="spinner automated-spinner" />
      </div>
    );
  }

  if (scanStatus === 'error') {
    return (
      <div role="alert" className="card automated-error-card">
        <h3 className="automated-error-title">Scan Execution Error</h3>
        <p className="automated-error-text">{scanError || 'Failed to execute automated scan.'}</p>
        <div className="automated-error-actions">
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
      <div className="card automated-empty-card">
        <h3 className="automated-empty-title">No Automated Scan Results Yet</h3>
        <p className="automated-empty-text">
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

      <div className="automated-summary-grid">
        <div className="card automated-summary-card">
          <div className="automated-summary-val-critical">{totalCritical}</div>
          <div className="automated-summary-label">Critical</div>
        </div>
        <div className="card automated-summary-card">
          <div className="automated-summary-val-serious">{totalSerious}</div>
          <div className="automated-summary-label">Serious</div>
        </div>
        <div className="card automated-summary-card">
          <div className="automated-summary-val-moderate">{totalModerate}</div>
          <div className="automated-summary-label">Moderate</div>
        </div>
        <div className="card automated-summary-card">
          <div className="automated-summary-val-minor">{totalMinor}</div>
          <div className="automated-summary-label">Minor</div>
        </div>
        <div className="card automated-summary-card">
          <div className="automated-summary-val-total">{totalIssues}</div>
          <div className="automated-summary-label">Total Issues</div>
        </div>
      </div>

      <div className="automated-filters-container">
        <div>
          <label htmlFor="severity-filter" className="automated-filter-label">Filter Severity:</label>
          <select
            id="severity-filter"
            value={selectedSeverity}
            onChange={(e) => setSelectedSeverity(e.target.value)}
            className="automated-filter-select"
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
            <label htmlFor="target-filter" className="automated-filter-label">Filter Target URL:</label>
            <select
              id="target-filter"
              value={selectedTargetUrl}
              onChange={(e) => setSelectedTargetUrl(e.target.value)}
              className="automated-filter-select"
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
        <div className="card automated-error-notice">
          <h4 className="automated-error-notice-title">Target Execution Notice</h4>
          <ul className="automated-error-notice-list">
            {resultsList.filter((r) => r.status === 'error').map((errRes, i) => (
              <li key={i} className="automated-error-notice-item">
                <strong>{errRes.target}:</strong> {errRes.error}
              </li>
            ))}
          </ul>
        </div>
      )}

      <div>
        {filteredViolations.length === 0 ? (
          <div className="card automated-empty-filter-card">
            <p className="automated-empty-filter-text">No accessibility violations match your filters.</p>
          </div>
        ) : (
          filteredViolations.map((v, index) => (
            <ViolationCard key={`${v.id}-${index}`} violation={v} />
          ))
        )}
      </div>

      <div className="automated-footer-container">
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
