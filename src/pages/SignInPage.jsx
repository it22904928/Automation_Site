import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';

export default function SignInPage() {
  const { signIn } = useApp();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    const result = signIn(email, password);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    navigate('/');
  };

  return (
    <div className="card auth-card stack">
      <div>
        <h1 className="h2">Sign in</h1>
        <p className="muted" style={{ margin: '0.25rem 0 0' }}>
          Welcome back to INeedToFindSomeoneFor.
        </p>
      </div>

      <form className="form" onSubmit={handleSubmit}>
        <div className="field">
          <label htmlFor="email">Email</label>
          <input
            id="email"
            name="email"
            type="email"
            required
            autoComplete="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>

        <div className="field">
          <label htmlFor="password">Password</label>
          <input
            id="password"
            name="password"
            type="password"
            required
            autoComplete="current-password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>

        {error && <div className="error-text">{error}</div>}

        <button type="submit" className="btn primary">
          Sign in
        </button>
      </form>

      <div className="divider">or</div>

      <div className="cluster-between">
        <span className="muted">New to the platform?</span>
        <Link to="/register" className="btn sm">
          Create account
        </Link>
      </div>
    </div>
  );
}
