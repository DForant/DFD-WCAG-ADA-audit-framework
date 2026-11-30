import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import LoginPage from './pages/LoginPage.jsx';

function Dashboard() {
  return (
    <div style={{ padding: '2rem', fontFamily: 'var(--font-family, sans-serif)', color: 'var(--text-color, #f8fafc)', backgroundColor: 'var(--bg-color, #0f172a)', minHeight: '100vh' }}>
      <h1>Dean Forant AI Solutions & Web Services Portal</h1>
      <p>WCAG & ADA Compliance & Audit Framework Dashboard</p>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route
            path="/*"
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            }
          />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
