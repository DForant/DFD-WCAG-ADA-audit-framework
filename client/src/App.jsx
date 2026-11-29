import React from 'react';
import { AuditProvider } from './context/AuditContext';
import { AuditLayout } from './layouts/AuditLayout';

export function App() {
  return (
    <AuditProvider>
      <AuditLayout />
    </AuditProvider>
  );
}

export default App;
