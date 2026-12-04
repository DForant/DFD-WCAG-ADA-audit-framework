import React from 'react';
import { useAudit } from '../context/AuditContext';

const STEPS = [
  { id: 0, label: 'Target Setup' },
  { id: 1, label: 'Automated Audit' },
  { id: 2, label: 'Hybrid Analysis' },
  { id: 3, label: 'Manual Testing' },
  { id: 4, label: 'Report Export' }
];

export function PillStepper() {
  const { state, dispatch, resetAudit } = useAudit();

  const handleStepClick = (stepId) => {
    dispatch({ type: 'SET_ACTIVE_STEP', payload: stepId });
  };

  return (
    <div className="pill-stepper-container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem', background: 'var(--surface-color, #f8fafc)', borderBottom: '1px solid var(--border-color, #e2e8f0)' }}>
      <nav className="pill-stepper" style={{ display: 'flex', gap: '0.5rem' }} aria-label="Audit Workflow">
        {STEPS.map((step) => {
          const isActive = state.activeStep === step.id;
          const isCompleted = state.activeStep > step.id;

          let backgroundColor = 'var(--pill-inactive-bg, #e2e8f0)';
          let textColor = 'var(--pill-inactive-text, #475569)';
          let borderColor = 'transparent';

          if (isActive) {
            backgroundColor = 'var(--pill-active-bg, #2563eb)';
            textColor = 'var(--pill-active-text, #ffffff)';
          } else if (isCompleted) {
            backgroundColor = 'var(--pill-completed-bg, #dcfce7)';
            textColor = 'var(--pill-completed-text, #166534)';
            borderColor = 'var(--pill-completed-border, #bbf7d0)';
          }

          return (
            <button
              key={step.id}
              onClick={() => handleStepClick(step.id)}
              aria-current={isActive ? 'step' : undefined}
              style={{
                padding: '0.5rem 1rem',
                borderRadius: '9999px',
                border: `1px solid ${borderColor}`,
                backgroundColor,
                color: textColor,
                fontWeight: isActive ? '600' : '500',
                cursor: 'pointer',
                fontSize: '0.875rem',
                transition: 'all 0.2s ease'
              }}
            >
              {step.label}
            </button>
          );
        })}
      </nav>
      <button
        onClick={resetAudit}
        style={{
          padding: '0.5rem 1rem',
          borderRadius: '0.375rem',
          border: '1px solid var(--danger-border, #fca5a5)',
          backgroundColor: 'var(--danger-bg, #fee2e2)',
          color: 'var(--danger-text, #991b1b)',
          fontWeight: '500',
          cursor: 'pointer',
          fontSize: '0.875rem'
        }}
      >
        Reset Audit
      </button>
    </div>
  );
}

export default PillStepper;
