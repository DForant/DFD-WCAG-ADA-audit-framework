import React, { useState } from 'react';
import { formatFailureSummary } from '../utils/formatFailureSummary.js';
import './ViolationCard.css';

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

  const formattedFailure = formatFailureSummary(primaryNode?.failureSummary);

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
    <div className="violation-card">
      <div className="violation-card__header">
        <div className="violation-card__badges">
          <span className={`violation-card__severity severity-${severity}`}>
            {severity}
          </span>
          <span className="violation-card__wcag">
            {wcagRef}
          </span>
          <code className="violation-card__rule-id">
            {ruleId}
          </code>
        </div>
        <div className="violation-card__meta">
          {violation.targetUrl && (
            <span
              className="violation-card__target-url"
              title={violation.targetUrl}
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

      <p className="violation-card__description">
        {description}
      </p>

      <div className="violation-card__remediation">
        <h4>How to Fix</h4>
        <p>{remediation}</p>
        {formattedFailure && (
          <p className="violation-card__failure-summary">
            <strong>What was found:</strong> {formattedFailure}
          </p>
        )}
      </div>

      {primaryNode && (
        <div className="violation-card__code-grid">
          <div>
            <div className="violation-card__code-header">
              <h4 className="violation-card__code-title-before">Before (Current Code)</h4>
              {primarySelector && (
                <code className="violation-card__selector">{primarySelector}</code>
              )}
            </div>
            <pre className="violation-card__pre-before">
              <code>{primaryHtml || '<!-- Node snippet unavailable -->'}</code>
            </pre>
          </div>

          <div>
            <div className="violation-card__code-header">
              <h4 className="violation-card__code-title-after">After (Compliant Fix)</h4>
              <button
                onClick={handleCopy}
                type="button"
                aria-label={`Copy compliant code example for ${ruleId}`}
                className="violation-card__copy-btn"
              >
                {copied ? 'Copied!' : 'Copy Fix'}
              </button>
            </div>
            <pre className="violation-card__pre-after">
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
            className="violation-card__extra-toggle"
          >
            {showAllNodes ? 'Hide additional affected elements' : `Show ${extraNodes.length} more affected ${extraNodes.length === 1 ? 'element' : 'elements'}`}
          </button>

          {showAllNodes && (
            <div className="violation-card__extra-container">
              {extraNodes.map((node, idx) => {
                const selector = node.selector || (Array.isArray(node.target) ? node.target.join(' ') : node.target);
                return (
                  <div key={idx}>
                    {selector && (
                      <div className="violation-card__extra-selector">
                        Selector: <code>{selector}</code>
                      </div>
                    )}
                    <pre className="violation-card__extra-pre">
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
