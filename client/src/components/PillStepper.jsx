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
    if (stepId === 1 && !state.automatedCompleted) return;
    if (stepId === 2 && (!state.automatedCompleted || !state.hybridUnlocked)) return;
    if (stepId === 3 && (!state.automatedCompleted || !state.hybridComplete)) return;
    if (stepId === 4 && (!state.automatedCompleted || !state.hybridComplete)) return;
    
    dispatch({ type: 'SET_ACTIVE_STEP', payload: stepId });
  };

  return (
    <div className="pill-stepper-container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem 1.5rem', background: 'var(--color-surface-subtle)', borderBottom: '1px solid var(--color-border-subtle)' }}>
      <nav className="pill-stepper" style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }} aria-label="Audit Workflow">
        {STEPS.map((step) => {
          const isActive = state.activeStep === step.id;
          const isCompleted = state.activeStep > step.id;

          let isDisabled = false;
          if (step.id === 1 && !state.automatedCompleted) isDisabled = true;
          if (step.id === 2 && (!state.automatedCompleted || !state.hybridUnlocked)) isDisabled = true;
          if (step.id === 3 && (!state.automatedCompleted || !state.hybridComplete)) isDisabled = true;
          if (step.id === 4 && (!state.automatedCompleted || !state.hybridComplete)) isDisabled = true;

          let backgroundColor = 'var(--color-surface-subtle)';
          let textColor = 'var(--color-text-secondary)';
          let borderColor = 'var(--color-border-subtle)';

          if (isDisabled) {
            backgroundColor = 'var(--color-surface-subtle)';
            textColor = 'var(--color-text-secondary)';
            borderColor = 'transparent';
          } else if (isActive) {
            backgroundColor = 'var(--color-action-primary)';
            textColor = 'var(--color-text-on-primary)';
            borderColor = 'var(--color-action-primary)';
          } else if (isCompleted) {
            backgroundColor = 'var(--color-surface-card)';
            textColor = 'var(--color-text-primary)';
            borderColor = 'var(--color-border-subtle)';
          }

          return (
            <button
              key={step.id}
              onClick={() => !isDisabled && handleStepClick(step.id)}
              disabled={isDisabled}
              aria-current={isActive ? 'step' : undefined}
              style={{
                padding: '0.5rem 1rem',
                borderRadius: '9999px',
                border: `1px solid ${borderColor}`,
                backgroundColor,
                color: textColor,
                fontFamily: 'var(--font-family-body)',
                fontWeight: isActive ? 'var(--font-weight-heading)' : 'var(--font-weight-ui-default)',
                cursor: isDisabled ? 'not-allowed' : 'pointer',
                fontSize: 'var(--font-size-body-sm)',
                opacity: isDisabled ? 0.5 : 1,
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
          borderRadius: '6px',
          border: '1px solid var(--color-border-subtle)',
          backgroundColor: 'var(--color-surface-card)',
          color: 'var(--color-text-primary)',
          fontFamily: 'var(--font-family-body)',
          fontWeight: 'var(--font-weight-ui-default)',
          cursor: 'pointer',
          fontSize: 'var(--font-size-body-sm)'
        }}
      >
        Reset Audit
      </button>
    </div>
  );
}

export default PillStepper;
