import React, { createContext, useContext, useState } from 'react';

const AuditContext = createContext(null);

export function AuditProvider({ children }) {
  const [targets, setTargets] = useState(['tests/unit/index.html']);
  const [activeStep, setActiveStep] = useState(1);
  const [scanStatus, setScanStatus] = useState('idle'); // 'idle' | 'loading' | 'complete' | 'error'
  const [auditResults, setAuditResults] = useState(null);
  const [scanError, setScanError] = useState(null);

  const addTarget = (newTarget) => {
    if (scanStatus === 'loading') return;import React, { createContext, useContext, useState, useEffect } from 'react';

const AuditContext = createContext(null);
const STORAGE_KEY = 'dfd_wcag_audit_state';

const DEFAULT_STATE = {
  targets: ['tests/unit/index.html'],
  activeStep: 0,
  scanStatus: 'idle', // 'idle' | 'loading' | 'complete' | 'error'
  auditResults: null,
  scanError: null
};

function loadInitialState() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      return { ...DEFAULT_STATE, ...JSON.parse(saved), scanStatus: JSON.parse(saved).scanStatus === 'loading' ? 'idle' : JSON.parse(saved).scanStatus };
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
    setState((prev) => ({ ...prev, activeStep: step }));
  };

  const addTarget = (newTarget) => {
    setState((prev) => {
      if (prev.scanStatus === 'loading') return prev;
      return { ...prev, targets: [...prev.targets, newTarget] };
    });
  };

  const removeTarget = (index) => {
    setState((prev) => {
      if (prev.scanStatus === 'loading') return prev;
      return { ...prev, targets: prev.targets.filter((_, i) => i !== index) };
    });
  };

  const resetAudit = () => {
    localStorage.removeItem(STORAGE_KEY);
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
      activeStep: 1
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
        activeStep: 1
      }));
    } catch (err) {
      setState((prev) => ({
        ...prev,
        scanError: err.message,
        scanStatus: 'error'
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
        addTarget,
        removeTarget,
        setActiveStep,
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
    setTargets((prev) => [...prev, newTarget]);
  };

  const removeTarget = (index) => {
    if (scanStatus === 'loading') return;
    setTargets((prev) => prev.filter((_, i) => i !== index));
  };

  const startScan = async () => {
    if (targets.length === 0 || scanStatus === 'loading') return;
    setScanStatus('loading');
    setScanError(null);

    try {
      const res = await fetch('/api/audit/scan', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        credentials: 'include',
        body: JSON.stringify({ targets })
      });

      if (!res.ok) {
        const errJson = await res.json().catch(() => ({}));
        throw new Error(errJson.error || `Server responded with status ${res.status}`);
      }

      const data = await res.json();
      setAuditResults(data);
      setScanStatus('complete');
      setActiveStep(2);
    } catch (err) {
      setScanError(err.message);
      setScanStatus('error');
    }
  };

  return (
    <AuditContext.Provider
      value={{
        targets,
        addTarget,
        removeTarget,
        activeStep,
        setActiveStep,
        scanStatus,
        auditResults,
        scanError,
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
