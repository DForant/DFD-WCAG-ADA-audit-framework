import React, { useState } from 'react';

export function ViolationCard({ violation }) {
  const [copied, setCopied] = useState(false);

  const ruleId = violation.id || violation.ruleId || 'unknown-rule';
  const severity = (violation.impact || violation.severity || 'moderate').toLowerCase();
  const wcagRef = violation.wcagId
    ? `WCAG ${violation.wcagId} (${violation.wcagLevel || 'AA'})`
    : (violation.wcag || 'WCAG 2.1 AA');
  const description = violation.description || violation.plainDescription || 'Accessibility barrier detected.';
  const remediation = violation.remediationSummary || violation.help || 'Review element and apply compliant markup.';
  const nodes = Array.isArray(violation.nodes) ? violation.nodes : [];
  const compliantExample =
    violation.compliantCodeExample ||
    nodes.find((n) => n.fixedSnippet)?.fixedSnippet ||
    '<!-- No compliant example provided -->';

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(compliantExample);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy text: ', err);
    }
  };

  return (
    <div className="violation-card" style={{ border: '1px solid var(--color-border, #e2e8f0)', borderRadius: '8px', padding: '16px', marginBottom: '16px', background: 'var(--color-surface, #ffffff)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px', flexWrap: 'wrap', gap: '8px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span className={`severity-badge severity-${severity}`} style={{ padding: '4px 8px', borderRadius: '4px', fontSize: '12px', fontWeight: 'bold', textTransform: 'uppercase', background: 'var(--color-badge-bg, #edf2f7)', color: 'var(--color-badge-fg, #1a202c)' }}>
            {severity}
          </span>
          <span className="wcag-badge" style={{ fontSize: '14px', fontWeight: '600', color: 'var(--color-text-secondary, #4a5568)' }}>
            {wcagRef}
          </span>
          <code style={{ fontSize: '13px', background: 'var(--color-code-bg, #f7fafc)', padding: '2px 6px', borderRadius: '4px' }}>
            {ruleId}
          </code>
        </div>
      </div>

      <p className="violation-description" style={{ margin: '0 0 12px 0', fontSize: '15px', color: 'var(--color-text-primary, #2d3748)' }}>
        {description}
      </p>

      <div className="remediation-section" style={{ marginBottom: '12px', background: 'var(--color-bg-subtle, #f8fafc)', padding: '12px', borderRadius: '6px' }}>
        <h4 style={{ margin: '0 0 6px 0', fontSize: '14px', color: 'var(--color-text-primary, #1a202c)' }}>Remediation Summary</h4>
        <p style={{ margin: 0, fontSize: '14px', color: 'var(--color-text-secondary, #4a5568)' }}>{remediation}</p>
      </div>

      {nodes.length > 0 && (
        <div className="problematic-nodes" style={{ marginBottom: '12px' }}>
          <h4 style={{ margin: '0 0 6px 0', fontSize: '14px', color: 'var(--color-text-primary, #1a202c)' }}>Offending DOM Element(s)</h4>
          {nodes.slice(0, 3).map((node, idx) => {
            const selector = node.selector || (Array.isArray(node.target) ? node.target.join(' ') : node.target);
            const htmlSnippet = node.originalHtml || node.html;
            return (
              <div key={idx} style={{ marginBottom: '8px' }}>
                {selector && (
                  <div style={{ fontSize: '12px', color: 'var(--color-text-muted, #718096)', marginBottom: '2px' }}>
                    Selector: {selector}
                  </div>
                )}
                <pre style={{ margin: 0, padding: '8px', background: 'var(--color-code-block-bg, #1a202c)', color: '#f7fafc', borderRadius: '4px', overflowX: 'auto', fontSize: '13px' }}>
                  <code>{htmlSnippet || '<!-- Node snippet unavailable -->'}</code>
                </pre>
                {node.failureSummary && (
                  <div style={{ fontSize: '13px', color: 'var(--color-danger, #e53e3e)', marginTop: '4px' }}>
                    <strong>Failure:</strong> {node.failureSummary}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      <div className="compliant-example">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
          <h4 style={{ margin: 0, fontSize: '14px', color: 'var(--color-text-primary, #1a202c)' }}>Compliant Code Example</h4>
          <button
            onClick={handleCopy}
            type="button"
            aria-label={`Copy compliant code example for ${ruleId}`}
            style={{ padding: '4px 10px', fontSize: '12px', borderRadius: '4px', border: '1px solid var(--color-border, #cbd5e0)', background: 'var(--color-button-bg, #ffffff)', cursor: 'pointer' }}
          >
            {copied ? 'Copied!' : 'Copy Snippet'}
          </button>
        </div>
        <pre style={{ margin: 0, padding: '8px', background: 'var(--color-code-block-bg, #1a202c)', color: '#68d391', borderRadius: '4px', overflowX: 'auto', fontSize: '13px' }}>
          <code>{compliantExample}</code>
        </pre>
      </div>
    </div>
  );
}

export default ViolationCard;
