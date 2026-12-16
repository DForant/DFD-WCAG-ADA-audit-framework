import React from 'react';
import { useAudit } from '../context/AuditContext';
import './PillStepper.css';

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
    if (stepId === 4 && (!state.automatedCompleted || !state.manualComplete)) return;
    
    dispatch({ type: 'SET_ACTIVE_STEP', payload: stepId });
  };

  return (
    <div className="pill-stepper-container">
      <nav className="pill-stepper" aria-label="Audit Workflow">
        {STEPS.map((step) => {
          const isActive = state.activeStep === step.id;
          const isCompleted = state.activeStep > step.id;

          let isDisabled = false;
          if (step.id === 1 && !state.automatedCompleted) isDisabled = true;
          if (step.id === 2 && (!state.automatedCompleted || !state.hybridUnlocked)) isDisabled = true;
          if (step.id === 3 && (!state.automatedCompleted || !state.hybridComplete)) isDisabled = true;
          if (step.id === 4 && (!state.automatedCompleted || !state.manualComplete)) isDisabled = true;

          let btnClass = 'pill-stepper-btn';
          if (isDisabled) btnClass += ' disabled';
          else if (isActive) btnClass += ' active';
          else if (isCompleted) btnClass += ' completed';

          return (
            <button
              key={step.id}
              onClick={() => !isDisabled && handleStepClick(step.id)}
              disabled={isDisabled}
              aria-current={isActive ? 'step' : undefined}
              className={btnClass}
            >
              {step.label}
            </button>
          );
        })}
      </nav>
      <button
        onClick={resetAudit}
        className="pill-stepper-reset-btn"
      >
        Reset Audit
      </button>
    </div>
  );
}

export default PillStepper;
