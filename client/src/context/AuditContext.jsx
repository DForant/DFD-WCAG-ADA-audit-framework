import React, { createContext, useContext, useReducer, useEffect } from 'react';

const STORAGE_KEY = 'dfd_wcag_audit_state_v1';

const initialState = {
  activeStep: 0,
  targets: ['tests/unit/index.html'],
  automatedResults: null,
  hybridChecklist: {},
  manualChecklist: {}
};

function auditReducer(state, action) {
  switch (action.type) {
    case 'SET_ACTIVE_STEP':
      return { ...state, activeStep: action.payload };
    case 'SET_TARGETS':
      return { ...state, targets: action.payload };
    case 'SET_AUTOMATED_RESULTS':
      return { ...state, automatedResults: action.payload };
    case 'SET_HYBRID_CHECKLIST':
      return { ...state, hybridChecklist: action.payload };
    case 'SET_MANUAL_CHECKLIST':
      return { ...state, manualChecklist: action.payload };
    case 'RESET_AUDIT':
      return initialState;
    case 'HYDRATE_STATE':
      return { ...state, ...action.payload };
    default:
      return state;
  }
}

const AuditContext = createContext(null);

export function AuditProvider({ children }) {
  const [state, dispatch] = useReducer(auditReducer, initialState, (init) => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        return { ...init, ...parsed };
      }
    } catch (err) {
      console.warn('[AuditContext] Failed to load state from localStorage:', err);
    }
    return init;
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (err) {
      console.warn('[AuditContext] Failed to save state to localStorage:', err);
    }
  }, [state]);

  const resetAudit = () => {
    const confirmed = window.confirm('Are you sure you want to reset the audit state? This will clear all progress.');
    if (confirmed) {
      try {
        localStorage.removeItem(STORAGE_KEY);
      } catch (err) {}
      dispatch({ type: 'RESET_AUDIT' });
    }
  };

  const value = {
    state,
    dispatch,
    resetAudit
  };

  return <AuditContext.Provider value={value}>{children}</AuditContext.Provider>;
}

export function useAudit() {
  const context = useContext(AuditContext);
  if (!context) {
    throw new Error('useAudit must be used within an AuditProvider');
  }
  return context;
}

export default AuditContext;
