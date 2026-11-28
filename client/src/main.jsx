import React from 'react';
import ReactDOM from 'react-dom/client';
import './styles/tokens.css';

const App = () => (
  <div style={{ fontFamily: 'var(--font-primary)', background: 'var(--bg-app)', color: 'var(--color-text)', minHeight: '100vh', padding: '2rem' }}>
    <h1>WCAG ADA Audit Dashboard</h1>
    <p>Client initialized with 3-tier design tokens and Inter font family.</p>
  </div>
);

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
