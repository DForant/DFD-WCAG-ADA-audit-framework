import React, { useState, useEffect } from 'react';

const HYBRID_CRITERIA = [
  {
    id: 'focus-order',
    wcag: '2.4.3',
    title: 'Focus Order',
    description: 'If a navigational sequence can be navigated sequentially, focusable components receive focus in an order that preserves meaning and operability.',
    guidance: 'Navigate the page using the Tab key. Verify that focus moves logically through headers, navigation links, main content, and interactive controls.'
  },
  {
    id: 'meaningful-sequence',
    wcag: '1.3.2',
    title: 'Meaningful Sequence',
    description: 'When the sequence in which content is presented affects its meaning, a correct reading sequence can be programmatically determined.',
    guidance: 'Turn off CSS/styles or use screen reader reading mode to verify that DOM content flow matches visual reading order.'
  },
  {
    id: 'alt-text-quality',
    wcag: '1.1.1',
    title: 'Alt-Text Quality & Context',
    description: 'Non-text content has text alternatives that convey equivalent information, rather than superficial labels.',
    guidance: 'Inspect images and icons. Ensure alt text describes the function or content accurately rather than just repeating file names or saying \'image\'.' 
  },
  {
    id: 'dynamic-aria-updates',
    wcag: '4.1.2',
    title: 'Dynamic ARIA States & Live Regions',
    description: 'For all user interface components, the name and role can be programmatically determined; states, properties, and values can be set by the user.',
    guidance: 'Interact with modals, accordions, and dynamic notifications. Verify that aria-expanded, aria-hidden, and live region announcements update correctly.'
  }
];

export default function HybridAnalysisStep({ scanTarget, onComplete, onNavigateNext }) {
  const [evaluations, setEvaluations] = useState(() => {
    const saved = localStorage.getItem('dfd_hybrid_evaluations');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {}
    }
    const initial = {};
    HYBRID_CRITERIA.forEach(c => {
      initial[c.id] = { status: '', notes: '', targetUrl: scanTarget || '' };
    });
    return initial;
  });

  useEffect(() => {
    localStorage.setItem('dfd_hybrid_evaluations', JSON.stringify(evaluations));
  }, [evaluations]);

  const handleStatusChange = (id, status) => {
    setEvaluations(prev => ({
      ...prev,
      [id]: { ...prev[id], status }
    }));
  };

  const handleNotesChange = (id, notes) => {
    setEvaluations(prev => ({
      ...prev,
      [id]: { ...prev[id], notes }
    }));
  };

  const handleTargetUrlChange = (id, targetUrl) => {
    setEvaluations(prev => ({
      ...prev,
      [id]: { ...prev[id], targetUrl }
    }));
  };

  const allEvaluated = HYBRID_CRITERIA.every(c => {
    const item = evaluations[c.id];
    return item && item.status !== '';
  });

  useEffect(() => {
    if (onComplete) {
      onComplete(allEvaluated);
    }
  }, [allEvaluated, onComplete]);

  return (
    <div className="card" style={{ maxWidth: '1000px', margin: '0 auto' }}>
      <h2 style={{ fontSize: 'var(--font-size-h2)', marginBottom: '0.5rem' }}>Hybrid Analysis & Semi-Automated Checklist</h2>
      <p style={{ color: 'var(--color-text-secondary)', marginBottom: '1.5rem', fontSize: 'var(--font-size-body-sm)' }}>
        Evaluate semi-automated WCAG 2.1 AA criteria that require human judgment alongside automated scanning results. Record your findings, assign statuses, and provide notes for remediation.
      </p>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        {HYBRID_CRITERIA.map(criterion => {
          const item = evaluations[criterion.id] || { status: '', notes: '', targetUrl: scanTarget || '' };
          return (
            <div key={criterion.id} className="card" style={{ background: 'var(--color-surface-subtle)' }}>
              <div style={{ display: 'flex', flexDirection: 'column', md: { flexDirection: 'row' }, justifyContent: 'space-between', gap: '1rem', marginBottom: '1rem' }}>
                <div>
                  <span style={{ display: 'inline-block', padding: '0.25rem 0.5rem', borderRadius: '4px', fontSize: 'var(--font-size-caption)', fontWeight: 'var(--font-weight-subheading)', backgroundColor: 'var(--color-surface-card)', color: 'var(--color-action-accent)', marginRight: '0.5rem', border: '1px solid var(--color-border-subtle)' }}>
                    WCAG {criterion.wcag}
                  </span>
                  <h3 style={{ fontSize: 'var(--font-size-h4)', margin: 0, display: 'inline-block' }}>{criterion.title}</h3>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <label style={{ fontSize: 'var(--font-size-caption)', fontWeight: 'var(--font-weight-subheading)', color: 'var(--color-text-secondary)' }}>Status:</label>
                  <select
                    value={item.status}
                    onChange={(e) => handleStatusChange(criterion.id, e.target.value)}
                    style={{ border: '1px solid var(--color-border-subtle)', borderRadius: '6px', padding: '0.5rem', fontSize: 'var(--font-size-body-sm)', background: 'var(--color-surface-card)', color: 'var(--color-text-primary)' }}
                  >
                    <option value="">-- Select Status --</option>
                    <option value="Pass">Pass</option>
                    <option value="Fail">Fail</option>
                    <option value="Needs Review">Needs Review</option>
                    <option value="N/A">N/A</option>
                  </select>
                </div>
              </div>

              <p style={{ fontSize: 'var(--font-size-body-sm)', color: 'var(--color-text-primary)', marginBottom: '0.75rem' }}>{criterion.description}</p>
              <div style={{ backgroundColor: 'var(--color-surface-card)', borderLeft: '4px solid var(--color-action-accent)', padding: '0.75rem', marginBottom: '1rem', fontSize: 'var(--font-size-caption)', color: 'var(--color-text-secondary)', borderRadius: '0 4px 4px 0' }}>
                <strong>Testing Guidance:</strong> {criterion.guidance}
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1rem', marginTop: '0.75rem' }}>
                <div>
                  <label style={{ display: 'block', fontSize: 'var(--font-size-caption)', fontWeight: 'var(--font-weight-subheading)', color: 'var(--color-text-secondary)', marginBottom: '0.25rem' }}>Target URL / Selector Reference</label>
                  <input
                    type="text"
                    value={item.targetUrl}
                    onChange={(e) => handleTargetUrlChange(criterion.id, e.target.value)}
                    placeholder="e.g., https://example.com/checkout"
                    style={{ width: '100%', border: '1px solid var(--color-border-subtle)', borderRadius: '6px', padding: '0.5rem', fontSize: 'var(--font-size-body-sm)', background: 'var(--color-surface-card)', color: 'var(--color-text-primary)' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: 'var(--font-size-caption)', fontWeight: 'var(--font-weight-subheading)', color: 'var(--color-text-secondary)', marginBottom: '0.25rem' }}>Auditor Notes & Observations</label>
                  <input
                    type="text"
                    value={item.notes}
                    onChange={(e) => handleNotesChange(criterion.id, e.target.value)}
                    placeholder="Enter observations or remediation notes..."
                    style={{ width: '100%', border: '1px solid var(--color-border-subtle)', borderRadius: '6px', padding: '0.5rem', fontSize: 'var(--font-size-body-sm)', background: 'var(--color-surface-card)', color: 'var(--color-text-primary)' }}
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div style={{ marginTop: '2rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderTop: '1px solid var(--color-border-subtle)', paddingTop: '1.5rem' }}>
        <div style={{ fontSize: 'var(--font-size-body-sm)' }}>
          {allEvaluated ? (
            <span style={{ color: '#166534', fontWeight: 'var(--font-weight-subheading)' }}>
              ✓ All hybrid heuristic items evaluated. Ready to proceed to manual testing.
            </span>
          ) : (
            <span style={{ color: '#9a3412', fontWeight: 'var(--font-weight-subheading)' }}>
              ⚠ Please assign a status to all hybrid criteria items to enable progression.
            </span>
          )}
        </div>
        <button
          type="button"
          disabled={!allEvaluated}
          onClick={onNavigateNext}
          className={allEvaluated ? 'btn-primary' : 'btn-secondary'}
          style={!allEvaluated ? { opacity: 0.5, cursor: 'not-allowed' } : {}}
        >
          Proceed to Manual Testing
        </button>
      </div>
    </div>
  );
}
