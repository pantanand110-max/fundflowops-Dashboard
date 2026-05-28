import React, { useState } from 'react';

interface LoginPageProps {
  onLoginSuccess: (role: string, email: string) => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({ onLoginSuccess }) => {
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('manager');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    onLoginSuccess(role, email);
  };

  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: '80vh',
      padding: '1rem'
    }}>
      <div className="glass-panel" style={{ width: '400px', padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        <div style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
          <div className="brand-logo" style={{ margin: '0 auto 0.75rem auto' }}>FF</div>
          <h2 style={{ fontSize: '1.25rem', color: 'var(--text-primary)' }}>FundFlowOps Command Center</h2>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Secure Operations & Risk Management Portal</span>
        </div>

        <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
            <label htmlFor="login-email" style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 500 }}>
              Corporate Email Address
            </label>
            <input
              id="login-email"
              type="email"
              placeholder="e.g. analyst@fundflowops.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              style={{
                background: 'rgba(8, 12, 20, 0.7)',
                border: '1px solid rgba(255, 255, 255, 0.08)',
                borderRadius: '6px',
                color: 'var(--text-primary)',
                padding: '0.6rem 0.8rem',
                fontSize: '0.85rem',
                outline: 'none',
                width: '100%'
              }}
            />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
            <label htmlFor="login-role" style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 500 }}>
              Access Authorization Role
            </label>
            <select
              id="login-role"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="sleek-select"
              style={{ padding: '0.6rem 0.8rem', fontSize: '0.85rem' }}
            >
              <option value="manager">Manager / Risk Officer</option>
              <option value="analyst">Research Operations Analyst</option>
            </select>
          </div>

          <button type="submit" className="action-btn" style={{ width: '100%', marginTop: '0.5rem' }}>
            Enter FundFlowOps
          </button>
        </form>
      </div>
    </div>
  );
};

export default LoginPage;
