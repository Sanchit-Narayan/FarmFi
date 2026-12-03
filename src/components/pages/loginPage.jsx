import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import PublicLayout from '../site/PublicLayout';
import LoanTicket from '../site/LoanTicket';
import { Alert } from '../ui';
import { errorMessage } from '../../api/client';
import { homePathFor, useAuth } from '../../auth/authContext';

const LoginPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!username || !password) {
      setError('Enter your username and password.');
      return;
    }
    setSubmitting(true);
    setError('');
    try {
      // The account's role decides where the user goes next
      const user = await login(username.trim(), password);
      navigate(location.state?.from || homePathFor(user.role), { replace: true });
    } catch (err) {
      setError(errorMessage(err, 'Could not sign in. Try again.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <PublicLayout bare>
      <div className="auth">
        <div className="auth-art">
          <div>
            <h2>Welcome back to the field.</h2>
            <p>Check your loans, repayments and wallet in one place.</p>
          </div>
          <LoanTicket />
        </div>

        <div className="auth-form-wrap">
          <form className="auth-form" onSubmit={handleSubmit} noValidate>
            <div>
              <h1>Sign in</h1>
              <p className="muted" style={{ marginTop: 6 }}>Farmers, lenders and reviewers all sign in here.</p>
            </div>

            <label className="field" htmlFor="login-username">
              <span className="field-label">Username</span>
              <input
                id="login-username"
                className="input"
                placeholder="Username"
                autoComplete="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
              />
            </label>

            <label className="field" htmlFor="login-password">
              <span className="field-label">Password</span>
              <input
                id="login-password"
                className="input"
                type="password"
                placeholder="Password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </label>

            {error && <Alert tone="error">{error}</Alert>}

            <button type="submit" className="btn btn-primary btn-lg btn-block" disabled={submitting}>
              {submitting ? 'Signing in…' : 'Sign in'}
            </button>

            <p className="auth-switch">
              New to FarmFi? <Link to="/signup">Create an account</Link>
            </p>

            {/* Seeded demo accounts only exist locally (npm run seed), never on the live site */}
            {import.meta.env.DEV && (
              <div className="demo-hint">
                Trying the demo? Sign in as <code>ravi</code>, <code>priya</code> or <code>admin</code> with
                password <code>demo1234</code>.
              </div>
            )}
          </form>
        </div>
      </div>
    </PublicLayout>
  );
};

export default LoginPage;
