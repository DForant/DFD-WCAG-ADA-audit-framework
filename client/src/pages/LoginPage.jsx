import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function LoginPage() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    const result = await login(username, password);
    setSubmitting(false);
    if (result.success) {
      navigate('/');
    } else {
      setError(result.error || 'Invalid credentials');
    }
  };

  return (
    <div style={{
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      minHeight: '100vh',
      backgroundColor: 'var(--color-bg, #0f172a)',
      color: 'var(--color-text, #f8fafc)',
      padding: 'var(--spacing-md, 1rem)'
    }}>
      <div style={{
        width: '100%',
        maxWidth: '400px',
        backgroundColor: 'var(--color-surface, #1e293b)',
        borderRadius: 'var(--radius-lg, 8px)',
        padding: 'var(--spacing-xl, 2rem)',
        boxShadow: 'var(--shadow-lg, 0 10px 15px -3px rgba(0, 0, 0, 0.1))',
        border: '1px solid var(--color-border, #334155)'
      }}>
        <h1 style={{ fontSize: '1.5rem', marginBottom: '1.5rem', fontWeight: '700', textAlign: 'center' }}>
          Admin Sign In
        </h1>

        {error && (
          <div style={{
            backgroundColor: 'var(--color-error-bg, #fee2e2)',
            color: 'var(--color-error-text, #b91c1c)',
            padding: '0.75rem',
            borderRadius: 'var(--radius-md, 4px)',
            marginBottom: '1rem',
            fontSize: '0.875rem'
          }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div>
            <label htmlFor="username" style={{ display: 'block', fontSize: '0.875rem', marginBottom: '0.5rem', fontWeight: '500' }}>
              Username
            </label>
            <input
              id="username"
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
              style={{
                width: '100%',
                padding: '0.75rem',
                borderRadius: 'var(--radius-md, 4px)',
                border: '1px solid var(--color-border, #475569)',
                backgroundColor: 'var(--color-input-bg, #0f172a)',
                color: 'var(--color-text, #f8fafc)',
                fontSize: '1rem'
              }}
            />
          </div>

          <div>
            <label htmlFor="password" style={{ display: 'block', fontSize: '0.875rem', marginBottom: '0.5rem', fontWeight: '500' }}>
              Password
            </label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              style={{
                width: '100%',
                padding: '0.75rem',
                borderRadius: 'var(--radius-md, 4px)',
                border: '1px solid var(--color-border, #475569)',
                backgroundColor: 'var(--color-input-bg, #0f172a)',
                color: 'var(--color-text, #f8fafc)',
                fontSize: '1rem'
              }}
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            style={{
              marginTop: '1rem',
              padding: '0.75rem',
              borderRadius: 'var(--radius-md, 4px)',
              backgroundColor: 'var(--color-primary, #3b82f6)',
              color: 'var(--color-primary-text, #ffffff)',
              fontWeight: '600',
              border: 'none',
              cursor: 'pointer',
              transition: 'background-color 0.2s'
            }}
          >
            {submitting ? 'Signing in...' : 'Sign In'}
          </button>
        </form>
      </div>
    </div>
  );
}
