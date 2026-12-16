import React, { createContext, useContext, useState, useEffect } from 'react';

const AuditContext = createContext(null);
const STORAGE_KEY = 'dfd_wcag_audit_state';

const DEFAULT_STATE = {
  targets: ['tests/unit/index.html'],
  activeStep: 0,
  scanStatus: 'idle',
  auditResults: null,
  scanError: null,
  automatedCompleted: false,
  hybridUnlocked: false,
  hybridComplete: false,
  manualComplete: false
};

function loadInitialState() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      return {
        ...DEFAULT_STATE,
        ...parsed,
        scanStatus: parsed.scanStatus === 'loading' ? 'idle' : parsed.scanStatus,
        automatedCompleted: parsed.automatedCompleted || (parsed.auditResults != null),
        hybridUnlocked: parsed.hybridUnlocked || false,
        hybridComplete: parsed.hybridComplete || false,
        manualComplete: parsed.manualComplete || false
      };
    }
  } catch {
    // ignore storage errors
  }
  return DEFAULT_STATE;
}

export function AuditProvider({ children }) {
  const [state, setState] = useState(loadInitialState);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage errors
    }
  }, [state]);

  const setActiveStep = (step) => {
    setState((prev) => {
      if (step === 1 && !prev.automatedCompleted && prev.scanStatus !== 'loading' && !prev.targets?.length) return prev;
      if (step === 2 && (!prev.automatedCompleted || !prev.hybridUnlocked)) return prev;
      if (step === 3 && (!prev.automatedCompleted || !prev.hybridComplete)) return prev;
      if (step === 4 && (!prev.automatedCompleted || !prev.manualComplete)) return prev;

      return { ...prev, activeStep: step };
    });
  };

  const addTarget = (newTarget) => {
    setState((prev) => {
      if (prev.scanStatus === 'loading') return prev;
      return { 
        ...prev, 
        targets: [...prev.targets, newTarget],
        automatedCompleted: false,
        hybridUnlocked: false,
        auditResults: null,
        scanStatus: 'idle',
        hybridComplete: false,
        manualComplete: false
      };
    });
  };

  const removeTarget = (index) => {
    setState((prev) => {
      if (prev.scanStatus === 'loading') return prev;
      return { 
        ...prev, 
        targets: prev.targets.filter((_, i) => i !== index),
        automatedCompleted: false,
        hybridUnlocked: false,
        auditResults: null,
        scanStatus: 'idle',
        hybridComplete: false,
        manualComplete: false
      };
    });
  };

  const setAutomatedCompleted = (isComplete) => {
    setState((prev) => ({ ...prev, automatedCompleted: isComplete }));
  };

  const setHybridUnlocked = (isUnlocked) => {
    setState((prev) => ({ ...prev, hybridUnlocked: isUnlocked }));
  };

  const setHybridComplete = (isComplete) => {
    setState((prev) => ({ ...prev, hybridComplete: isComplete }));
  };

  const setManualComplete = (isComplete) => {
    setState((prev) => ({ ...prev, manualComplete: isComplete }));
  };

  const resetAudit = () => {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem('dfd_hybrid_evaluations');
    localStorage.removeItem('dfd_manual_testing_evaluations');
    setState(DEFAULT_STATE);
  };

  const dispatch = (action) => {
    switch (action.type) {
      case 'SET_ACTIVE_STEP':
        setActiveStep(action.payload);
        break;
      case 'RESET_AUDIT':
        resetAudit();
        break;
      case 'SET_AUTOMATED_COMPLETED':
        setAutomatedCompleted(action.payload);
        break;
      case 'SET_HYBRID_UNLOCKED':
        setHybridUnlocked(action.payload);
        break;
      case 'SET_HYBRID_COMPLETE':
        setHybridComplete(action.payload);
        break;
      case 'SET_MANUAL_COMPLETE':
        setManualComplete(action.payload);
        break;
      default:
        break;
    }
  };

  const startScan = async () => {
    if (state.targets.length === 0 || state.scanStatus === 'loading') return;

    setState((prev) => ({
      ...prev,
      activeStep: 1,
      scanStatus: 'loading',
      scanError: null,
      automatedCompleted: false,
      hybridUnlocked: false,
      auditResults: null,
      hybridComplete: false,
      manualComplete: false
    }));

    try {
      const res = await fetch('/api/audit/scan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ targets: state.targets })
      });

      if (!res.ok) {
        const errJson = await res.json().catch(() => ({}));
        throw new Error(errJson.error || `Server responded with status ${res.status}`);
      }

      const data = await res.json();
      setState((prev) => ({
        ...prev,
        auditResults: data,
        scanStatus: 'complete',
        automatedCompleted: true,
        hybridUnlocked: false,
        activeStep: 1
      }));
    } catch (err) {
      setState((prev) => ({
        ...prev,
        scanError: err.message,
        scanStatus: 'error',
        automatedCompleted: false,
        hybridUnlocked: false,
        activeStep: 1
      }));
    }
  };

  return (
    <AuditContext.Provider
      value={{
        state,
        dispatch,
        resetAudit,
        targets: state.targets,
        activeStep: state.activeStep,
        scanStatus: state.scanStatus,
        auditResults: state.auditResults,
        results: state.auditResults,
        scanError: state.scanError,
        automatedCompleted: state.automatedCompleted,
        hybridUnlocked: state.hybridUnlocked,
        hybridComplete: state.hybridComplete,
        manualComplete: state.manualComplete,
        addTarget,
        removeTarget,
        setActiveStep,
        setAutomatedCompleted,
        setHybridUnlocked,
        setHybridComplete,
        setManualComplete,
        startScan
      }}
    >
      {children}
    </AuditContext.Provider>
  );
}

export function useAudit() {
  const context = useContext(AuditContext);
  if (!context) {
    throw new Error('useAudit must be used within an AuditProvider');
  }
  return context;
}
