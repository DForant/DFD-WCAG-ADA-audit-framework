import test from 'node:test';
import assert from 'node:assert';
import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { AuditProvider, useAudit } from '../context/AuditContext';
import { PillStepper } from '../components/PillStepper';

function TestConsumer() {
  const { state, dispatch } = useAudit();
  return (
    <div>
      <span data-testid="active-step">{state.activeStep}</span>
      <span data-testid="target-val">{state.targets[0]}</span>
      <button onClick={() => dispatch({ type: 'SET_ACTIVE_STEP', payload: 2 })}>Go Step 3</button>
      <button onClick={() => dispatch({ type: 'SET_TARGETS', payload: ['custom.html'] })}>Set Target</button>
    </div>
  );
}

test('AuditContext and PillStepper render and update state correctly', async () => {
  localStorage.clear();

  render(
    <AuditProvider>
      <TestConsumer />
      <PillStepper />
    </AuditProvider>
  );

  assert.strictEqual(screen.getByTestId('active-step').textContent, '0');

  const hybridButton = screen.getByText('Hybrid Analysis');
  fireEvent.click(hybridButton);

  await waitFor(() => {
    assert.strictEqual(screen.getByTestId('active-step').textContent, '2');
  });
});

test('LocalStorage persistence and hydration works', () => {
  localStorage.clear();
  const savedState = { activeStep: 3, targets: ['persisted.html'], automatedResults: null, hybridChecklist: {}, manualChecklist: {} };
  localStorage.setItem('dfd_wcag_audit_state_v1', JSON.stringify(savedState));

  render(
    <AuditProvider>
      <TestConsumer />
    </AuditProvider>
  );

  assert.strictEqual(screen.getByTestId('active-step').textContent, '3');
  assert.strictEqual(screen.getByTestId('target-val').textContent, 'persisted.html');
});
