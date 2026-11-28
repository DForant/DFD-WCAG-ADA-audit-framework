import React from 'react';
import ReactDOM from 'react-dom/client';
import './styles/tokens.css';

const App = () => (
  <div style={{ fontFamily: 'var(--semantic-typography-font-family)', background: 'var(--semantic-color-background)', color: 'var(--semantic-color-text)', minHeight: '100vh', padding: '2rem' }}>
    <h1>DFD WCAG ADA Audit Framework</h1>
    <p>Client application initialized successfully with design tokens and Inter font.</p>
  </div>
);

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
