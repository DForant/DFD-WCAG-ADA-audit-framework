import React, { useState } from 'react';

function formatHtml(snippet) {
  if (!snippet) return '';
  const lines = snippet.replace(/\r\n/g, '\n').split('\n');
  const nonEmpty = lines.slice(1).filter((l) => l.trim().length > 0);
  const minIndent = nonEmpty.length
    ? Math.min(...nonEmpty.map((l) => l.match(/^\s*/)[0].length))
    : 0;
  return lines
    .map((line, i) => (i === 0 ? line.trim() : line.slice(minIndent)))
    .join('\n')
    .trim();
}

export function ViolationCard({ violation }) {
  const [copied, setCopied] = useState(false);
  const [showAllNodes, setShowAllNodes] = useState(false);

  const ruleId = violation.id || violation.ruleId || 'unknown-rule';
  const severity = (violation.impact || violation.severity || 'moderate').toLowerCase();
  const wcagRef = violation.wcagId
    ? `WCAG ${violation.wcagId} (${violation.wcagLevel || 'AA'})`
    : (violation.wcag || 'WCAG 2.1 AA');
  const description = violation.description || violation.plainDescription || 'Accessibility barrier detected.';
  const remediation = violation.remediationSummary || violation.help || 'Review element and apply compliant markup.';
  const nodes = Array.isArray(violation.nodes) ? violation.nodes : [];

  const primaryNode = nodes[0] || null;
  const extraNodes = nodes.slice(1);

  const primaryHtml = formatHtml(primaryNode?.originalHtml || primaryNode?.html);
  const primarySelector = primaryNode?.selector || (Array.isArray(primaryNode?.target) ? primaryNode.target.join(' ') : primaryNode?.target);
  const compliantExample = formatHtml(
    violation.compliantCodeExample ||
    primaryNode?.fixedSnippet ||
    nodes.find((n) => n.fixedSnippet)?.fixedSnippet ||
    '<!-- No compliant example provided -->'
  );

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
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap', fontSize: '12px', color: 'var(--color-text-muted, #718096)' }}>
          {violation.targetUrl && (
            <span
              className="target-url-badge"
              title={violation.targetUrl}
              style={{
                background: 'var(--color-bg-subtle, #f1f5f9)',
                color: 'var(--color-text-secondary, #334155)',
                border: '1px solid var(--color-border, #e2e8f0)',
                padding: '2px 8px',
                borderRadius: '4px',
                fontFamily: 'monospace',
                maxWidth: '320px',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap'
              }}
            >
              {violation.targetUrl}
            </span>
          )}
          {nodes.length > 0 && (
            <span>
              {nodes.length} affected {nodes.length === 1 ? 'element' : 'elements'}
            </span>
          )}
        </div>
      </div>

      <p className="violation-description" style={{ margin: '0 0 12px 0', fontSize: '15px', color: 'var(--color-text-primary, #2d3748)' }}>
        {description}
      </p>

      <div className="remediation-section" style={{ marginBottom: '14px', background: 'var(--color-bg-subtle, #f8fafc)', padding: '12px', borderRadius: '6px' }}>
        <h4 style={{ margin: '0 0 4px 0', fontSize: '14px', color: 'var(--color-text-primary, #1a202c)' }}>How to Fix</h4>
        <p style={{ margin: 0, fontSize: '14px', color: 'var(--color-text-secondary, #4a5568)' }}>{remediation}</p>
        {primaryNode?.failureSummary && (
          <p style={{ margin: '8px 0 0 0', fontSize: '13px', color: 'var(--color-danger, #c53030)' }}>
            <strong>Detected Issue:</strong> {primaryNode.failureSummary.replace(/^Fix all of the following:\s*/i, '')}
          </p>
        )}
      </div>

      {primaryNode && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '12px', marginBottom: '12px' }}>
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
              <h4 style={{ margin: 0, fontSize: '13px', color: 'var(--color-danger, #c53030)' }}>Before (Current Code)</h4>
              {primarySelector && (
                <code style={{ fontSize: '11px', color: 'var(--color-text-muted, #718096)' }}>{primarySelector}</code>
              )}
            </div>
            <pre style={{ margin: 0, padding: '10px', background: 'var(--color-code-block-bg, #1a202c)', color: '#feb2b2', borderRadius: '6px', overflowX: 'auto', fontSize: '12.5px', lineHeight: '1.5' }}>
              <code>{primaryHtml || '<!-- Node snippet unavailable -->'}</code>
            </pre>
          </div>

          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
              <h4 style={{ margin: 0, fontSize: '13px', color: 'var(--color-success, #2f855a)' }}>After (Compliant Fix)</h4>
              <button
                onClick={handleCopy}
                type="button"
                aria-label={`Copy compliant code example for ${ruleId}`}
                style={{ padding: '2px 8px', fontSize: '12px', borderRadius: '4px', border: '1px solid var(--color-border, #cbd5e0)', background: 'var(--color-button-bg, #ffffff)', cursor: 'pointer' }}
              >
                {copied ? 'Copied!' : 'Copy Fix'}
              </button>
            </div>
            <pre style={{ margin: 0, padding: '10px', background: 'var(--color-code-block-bg, #1a202c)', color: '#68d391', borderRadius: '6px', overflowX: 'auto', fontSize: '12.5px', lineHeight: '1.5' }}>
              <code>{compliantExample}</code>
            </pre>
          </div>
        </div>
      )}

      {extraNodes.length > 0 && (
        <div>
          <button
            type="button"
            onClick={() => setShowAllNodes((prev) => !prev)}
            style={{ background: 'none', border: 'none', padding: 0, color: 'var(--color-primary, #2563eb)', fontSize: '13px', fontWeight: '500', cursor: 'pointer' }}
          >
            {showAllNodes ? 'Hide additional affected elements' : `Show ${extraNodes.length} more affected ${extraNodes.length === 1 ? 'element' : 'elements'}`}
          </button>

          {showAllNodes && (
            <div style={{ marginTop: '10px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {extraNodes.map((node, idx) => {
                const selector = node.selector || (Array.isArray(node.target) ? node.target.join(' ') : node.target);
                return (
                  <div key={idx}>
                    {selector && (
                      <div style={{ fontSize: '12px', color: 'var(--color-text-muted, #718096)', marginBottom: '2px' }}>
                        Selector: <code>{selector}</code>
                      </div>
                    )}
                    <pre style={{ margin: 0, padding: '8px', background: 'var(--color-code-block-bg, #1a202c)', color: '#f7fafc', borderRadius: '4px', overflowX: 'auto', fontSize: '12.5px' }}>
                      <code>{formatHtml(node.originalHtml || node.html) || '<!-- Node snippet unavailable -->'}</code>
                    </pre>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default ViolationCard;
