import React, { createContext, useContext, useState } from 'react';

const AuditContext = createContext(null);

export function AuditProvider({ children }) {
  const [targets, setTargets] = useState(['tests/unit/index.html']);
  const [activeStep, setActiveStep] = useState(1);
  const [scanStatus, setScanStatus] = useState('idle'); // 'idle' | 'loading' | 'complete' | 'error'
  const [auditResults, setAuditResults] = useState(null);
  const [scanError, setScanError] = useState(null);

  const addTarget = (newTarget) => {
    if (scanStatus === 'loading') return;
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
