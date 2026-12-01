import React, { useState, useEffect } from 'react';
import { useAudit } from '../context/AuditContext.jsx';
import ViolationCard from '../components/ViolationCard.jsx';

export function AutomatedResultsStep() {
  const { auditState, setAuditState, goToStep } = useAudit();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [scanResults, setScanResults] = useState(auditState.scanResults || null);
  const [selectedSeverity, setSelectedSeverity] = useState('all');
  const [selectedTargetUrl, setSelectedTargetUrl] = useState('all');

  const targets = auditState.targets || [];

  useEffect(() => {
    if (scanResults) return;
    if (targets.length === 0) {
      setError('No scan targets provided. Please return to target setup.');
      return;
    }

    const executeScan = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch('/api/audit/scan', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ targets })
        });

        if (!res.ok) {
          const errData = await res.json().catch(() => ({}));
          throw new Error(errData.error || `Server responded with status ${res.status}`);
        }

        const data = await res.json();
        setScanResults(data);
        setAuditState((prev) => ({ ...prev, scanResults: data }));
      } catch (err) {
        setError(err.message || 'Failed to execute automated scan.');
      } finally {
        setLoading(false);
      }
    };

    executeScan();
  }, [targets, scanResults, setAuditState]);

  const handleRetry = () => {
    setScanResults(null);
  };

  if (loading) {
    return (
      <div role="status" aria-live="polite" className="automated-results-loading" style={{ padding: '32px', textAlign: 'center' }}>
        <h3>Running Automated Accessibility Audit...</h3>
        <p style={{ color: 'var(--color-text-secondary, #4a5568)' }}>
          Auditing target(s): {targets.join(', ')}
        </p>
        <div className="spinner" style={{ margin: '16px auto', width: '32px', height: '32px', border: '4px solid var(--color-border, #e2e8f0)', borderTop: '4px solid var(--color-primary, #3182ce)', borderRadius: '50%', animation: 'spin 1s linear infinite' }} />
      </div>
    );
  }

  if (error) {
    return (
      <div className="automated-results-error" style={{ padding: '24px', background: 'var(--color-danger-bg, #fff5f5)', border: '1px solid var(--color-danger, #feb2b2)', borderRadius: '8px', color: 'var(--color-danger-text, #c53030)' }}>
        <h3>Scan Execution Error</h3>
        <p>{error}</p>
        <div style={{ display: 'flex', gap: '12px', marginTop: '16px' }}>
          <button onClick={handleRetry} style={{ padding: '8px 16px', background: 'var(--color-primary, #3182ce)', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
            Retry Scan
          </button>
          <button onClick={() => goToStep(1)} style={{ padding: '8px 16px', background: 'transparent', border: '1px solid var(--color-border, #cbd5e0)', borderRadius: '4px', cursor: 'pointer' }}>
            Back to Target Setup
          </button>
        </div>
      </div>
    );
  }

  const resultsList = scanResults?.results || [];

  // Aggregate summaries and flatten violations
  let totalCritical = 0;
  let totalSerious = 0;
  let totalModerate = 0;
  let totalMinor = 0;
  let allViolations = [];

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

  // Severity ranking for sorting
  const severityWeight = { critical: 4, serious: 3, moderate: 2, minor: 1 };
  
  const filteredViolations = allViolations.filter((v) => {
    const sev = (v.impact || v.severity || 'moderate').toLowerCase();
    if (selectedSeverity !== 'all' && sev !== selectedSeverity) return false;
    if (selectedTargetUrl !== 'all' && v.targetUrl !== selectedTargetUrl) return false;
    return true;
  }).sort((a, b) => {
    const sa = (a.impact || a.severity || 'moderate').toLowerCase();
    const sb = (b.impact || b.severity || 'moderate').toLowerCase();
    return (severityWeight[sb] || 0) - (severityWeight[sa] || 0);
  });

  const targetUrls = Array.from(new Set(resultsList.map(r => r.target || r.url).filter(Boolean)));

  return (
    <div className="automated-results-step" style={{ padding: '24px', maxWidth: '1000px', margin: '0 auto' }}>
      <h2>Automated Execution & Results</h2>
      <p style={{ color: 'var(--color-text-secondary, #4a5568)', marginBottom: '24px' }}>
        Review accessibility violations detected across audited targets categorized by severity and WCAG standards.
      </p>

      {/* Summary Scorecard Bar */}
      <div className="summary-scorecard" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '16px', marginBottom: '24px' }}>
        <div style={{ padding: '16px', background: 'var(--color-surface, #fff)', border: '1px solid var(--color-border, #e2e8f0)', borderRadius: '8px', textAlign: 'center' }}>
          <div style={{ fontSize: '24px', fontWeight: 'bold', color: 'var(--color-critical, #e53e3e)' }}>{totalCritical}</div>
          <div style={{ fontSize: '13px', color: 'var(--color-text-secondary, #718096)' }}>Critical</div>
        </div>
        <div style={{ padding: '16px', background: 'var(--color-surface, #fff)', border: '1px solid var(--color-border, #e2e8f0)', borderRadius: '8px', textAlign: 'center' }}>
          <div style={{ fontSize: '24px', fontWeight: 'bold', color: 'var(--color-serious, #dd6b20)' }}>{totalSerious}</div>
          <div style={{ fontSize: '13px', color: 'var(--color-text-secondary, #718096)' }}>Serious</div>
        </div>
        <div style={{ padding: '16px', background: 'var(--color-surface, #fff)', border: '1px solid var(--color-border, #e2e8f0)', borderRadius: '8px', textAlign: 'center' }}>
          <div style={{ fontSize: '24px', fontWeight: 'bold', color: 'var(--color-moderate, #d69e2e)' }}>{totalModerate}</div>
          <div style={{ fontSize: '13px', color: 'var(--color-text-secondary, #718096)' }}>Moderate</div>
        </div>
        <div style={{ padding: '16px', background: 'var(--color-surface, #fff)', border: '1px solid var(--color-border, #e2e8f0)', borderRadius: '8px', textAlign: 'center' }}>
          <div style={{ fontSize: '24px', fontWeight: 'bold', color: 'var(--color-minor, #3182ce)' }}>{totalMinor}</div>
          <div style={{ fontSize: '13px', color: 'var(--color-text-secondary, #718096)' }}>Minor</div>
        </div>
        <div style={{ padding: '16px', background: 'var(--color-surface, #fff)', border: '1px solid var(--color-border, #e2e8f0)', borderRadius: '8px', textAlign: 'center' }}>
          <div style={{ fontSize: '24px', fontWeight: 'bold', color: 'var(--color-text-primary, #1a202c)' }}>{totalIssues}</div>
          <div style={{ fontSize: '13px', color: 'var(--color-text-secondary, #718096)' }}>Total Issues</div>
        </div>
      </div>

      {/* Filters */}
      <div className="filters-bar" style={{ display: 'flex', gap: '16px', marginBottom: '24px', flexWrap: 'wrap' }}>
        <div>
          <label htmlFor="severity-filter" style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '4px' }}>Filter Severity:</label>
          <select
            id="severity-filter"
            value={selectedSeverity}
            onChange={(e) => setSelectedSeverity(e.target.value)}
            style={{ padding: '8px', borderRadius: '4px', border: '1px solid var(--color-border, #cbd5e0)' }}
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
            <label htmlFor="target-filter" style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '4px' }}>Filter Target URL:</label>
            <select
              id="target-filter"
              value={selectedTargetUrl}
              onChange={(e) => setSelectedTargetUrl(e.target.value)}
              style={{ padding: '8px', borderRadius: '4px', border: '1px solid var(--color-border, #cbd5e0)' }}
            >
              <option value="all">All Target URLs</option>
              {targetUrls.map(url => (
                <option key={url} value={url}>{url}</option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Target Result Error Banners for partial failures */}
      {resultsList.some(r => r.status === 'error') && (
        <div style={{ marginBottom: '24px', padding: '16px', background: 'var(--color-warning-bg, #fffaf0)', border: '1px solid var(--color-warning, #fbd38d)', borderRadius: '8px' }}>
          <h4 style={{ margin: '0 0 8px 0', color: 'var(--color-warning-text, #c05621)' }}>Target Execution Notice</h4>
          <ul style={{ margin: 0, paddingLeft: '20px' }}>
            {resultsList.filter(r => r.status === 'error').map((errRes, i) => (
              <li key={i} style={{ fontSize: '14px', color: 'var(--color-text-secondary, #4a5568)' }}>
                <strong>{errRes.target}:</strong> {errRes.error}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Violations List */}
      <div className="violations-container">
        {filteredViolations.length === 0 ? (
          <div style={{ padding: '32px', textAlign: 'center', background: 'var(--color-surface, #fff)', border: '1px solid var(--color-border, #e2e8f0)', borderRadius: '8px' }}>
            <p style={{ margin: 0, color: 'var(--color-text-secondary, #718096)' }}>No accessibility violations match your filters.</p>
          </div>
        ) : (
          filteredViolations.map((v, index) => (
            <ViolationCard key={`${v.id}-${index}`} violation={v} />
          ))
        )}
      </div>

      {/* Proceed CTA */}
      <div style={{ marginTop: '32px', display: 'flex', justifyContent: 'flex-end' }}>
        <button
          onClick={() => goToStep(3)}
          style={{ padding: '12px 24px', background: 'var(--color-primary, #3182ce)', color: '#fff', border: 'none', borderRadius: '6px', fontSize: '16px', fontWeight: '600', cursor: 'pointer' }}
        >
          Proceed to Hybrid Analysis &rarr;
        </button>
      </div>
    </div>
  );
}

export default AutomatedResultsStep;
