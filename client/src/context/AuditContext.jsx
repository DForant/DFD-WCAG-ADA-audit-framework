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
  hybridComplete: false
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
        // Ensure automatedCompleted is preserved or derived from auditResults
        automatedCompleted: parsed.automatedCompleted || (parsed.auditResults != null)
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
    // Gate step navigation strictly according to progression rules
    if (step === 1 && (!state.automatedCompleted || !state.targets || state.targets.length === 0)) return;
    if (step === 2 && !state.automatedCompleted) return;
    if (step === 3 && (!state.automatedCompleted || !state.hybridComplete)) return;
    if (step === 4 && (!state.automatedCompleted || !state.hybridComplete)) return;
    
    setState((prev) => ({ ...prev, activeStep: step }));
  };

  const addTarget = (newTarget) => {
    setState((prev) => {
      if (prev.scanStatus === 'loading') return prev;
      return { 
        ...prev, 
        targets: [...prev.targets, newTarget],
        // Reset downstream completion flags when targets change
        automatedCompleted: false,
        auditResults: null,
        scanStatus: 'idle',
        hybridComplete: false
      };
    });
  };

  const removeTarget = (index) => {
    setState((prev) => {
      if (prev.scanStatus === 'loading') return prev;
      return { 
        ...prev, 
        targets: prev.targets.filter((_, i) => i !== index),
        // Reset downstream completion flags when targets change
        automatedCompleted: false,
        auditResults: null,
        scanStatus: 'idle',
        hybridComplete: false
      };
    });
  };

  const setAutomatedCompleted = (isComplete) => {
    setState((prev) => ({ ...prev, automatedCompleted: isComplete }));
  };

  const setHybridComplete = (isComplete) => {
    setState((prev) => ({ ...prev, hybridComplete: isComplete }));
  };

  const resetAudit = () => {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem('dfd_hybrid_evaluations');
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
      case 'SET_HYBRID_COMPLETE':
        setHybridComplete(action.payload);
        break;
      default:
        break;
    }
  };

  const startScan = async () => {
    if (state.targets.length === 0 || state.scanStatus === 'loading') return;

    setState((prev) => ({
      ...prev,
      scanStatus: 'loading',
      scanError: null,
      automatedCompleted: false,
      auditResults: null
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
        activeStep: 1
      }));
    } catch (err) {
      setState((prev) => ({
        ...prev,
        scanError: err.message,
        scanStatus: 'error',
        automatedCompleted: false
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
        hybridComplete: state.hybridComplete,
        addTarget,
        removeTarget,
        setActiveStep,
        setAutomatedCompleted,
        setHybridComplete,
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
