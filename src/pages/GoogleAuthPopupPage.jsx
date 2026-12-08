import React, { useState } from 'react';
import { useApp } from '../context/AppContext';

export default function GoogleAuthPopupPage() {
  const { signInWithGoogle } = useApp();
  const [step, setStep] = useState('email'); // 'email' | 'password' | 'consent'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleEmailNext = (e) => {
    e.preventDefault();
    setError('');
    if (!email.trim() || !email.includes('@')) {
      setError("Couldn't find your Google Account.");
      return;
    }
    setStep('password');
  };

  const handlePasswordNext = (e) => {
    e.preventDefault();
    setError('');
    if (!password) {
      setError('Wrong password. Try again.');
      return;
    }
    setStep('consent');
  };

  const handleApprove = () => {
    signInWithGoogle(email, email.split('@')[0]);
    if (window.opener && !window.opener.closed) {
      try {
        window.opener.dispatchEvent(new Event('auth-changed'));
      } catch {
        // Ignore cross-window errors
      }
    }
    window.close();
  };

  const handleCancel = () => {
    window.close();
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1.5rem', background: '#f8fafc' }}>
      <div className="card stack" style={{ width: '100%', maxWidth: '420px' }}>
        <div className="stack-sm" style={{ textAlign: 'center' }}>
          <div className="h2">Sign in with Google</div>
          <div className="muted">to continue to INeedToFindSomeoneFor</div>
        </div>

        {step === 'email' && (
          <form className="form" onSubmit={handleEmailNext}>
            <div className="field">
              <label htmlFor="identifierId">Email or phone</label>
              <input
                id="identifierId"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@gmail.com"
              />
            </div>
            {error && <div className="error-text">{error}</div>}
            <div className="cluster" style={{ justifyContent: 'space-between' }}>
              <button type="button" id="cancel" className="btn" onClick={handleCancel}>
                Cancel
              </button>
              <button type="submit" id="identifierNext" className="btn primary">
                Next
              </button>
            </div>
          </form>
        )}

        {step === 'password' && (
          <form className="form" onSubmit={handlePasswordNext}>
            <div className="muted">Account: <strong>{email}</strong></div>
            <div className="field">
              <label>Enter your password</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
            {error && <div className="error-text">{error}</div>}
            <div className="cluster" style={{ justifyContent: 'space-between' }}>
              <button type="button" id="cancel" className="btn" onClick={handleCancel}>
                Cancel
              </button>
              <button type="submit" id="passwordNext" className="btn primary">
                Next
              </button>
            </div>
          </form>
        )}

        {step === 'consent' && (
          <div className="stack">
            <p className="muted" style={{ margin: 0 }}>
              <strong>INeedToFindSomeoneFor</strong> wants to access your basic Google profile (name and email address: <strong>{email}</strong>).
            </p>
            <div className="cluster" style={{ justifyContent: 'space-between' }}>
              <button type="button" id="cancel" className="btn" onClick={handleCancel}>
                Cancel
              </button>
              <button
                type="button"
                id="submit_approve_access"
                className="btn primary"
                onClick={handleApprove}
              >
                Continue
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
