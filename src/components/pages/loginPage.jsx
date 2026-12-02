import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import InputField from '../global/inputField';
import Header from '../global/header_homepage';
import { errorMessage } from '../../api/client';
import { homePathFor, useAuth } from '../../auth/authContext';
import './loginPage.css';

const LoginPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSignUpClick = () => {
    navigate('/signup');
  };

  const handleSubmit = async (e) => {
    e?.preventDefault();
    if (!username || !password) {
      setError('Please enter your username and password.');
      return;
    }

    setSubmitting(true);
    setError('');
    try {
      // The account's role decides where the user goes next
      const user = await login(username.trim(), password);
      const from = location.state?.from;
      navigate(from || homePathFor(user.role), { replace: true });
    } catch (err) {
      setError(errorMessage(err, 'Could not sign in. Please try again.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="app">
      <Header />

      <div className="login-page1">
        <div className="login-container">
          {/* Logo and Title */}
          <div className="login-header">
            <div className="logo-section">
              <div className="logo">
                <svg className="logo-icon" fill="currentColor" viewBox="0 0 20 20">
                  <path
                    fillRule="evenodd"
                    d="M3 3a1 1 0 000 2v8a2 2 0 002 2h2.586l-1.293 1.293a1 1 0 101.414 1.414L10 15.414l2.293 2.293a1 1 0 001.414-1.414L12.414 15H15a2 2 0 002-2V5a1 1 0 100-2H3zm11.707 4.707a1 1 0 00-1.414-1.414L10 9.586 8.707 8.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                    clipRule="evenodd"
                  />
                </svg>
              </div>
              <h1 className="brand-title">FarmFi</h1>
            </div>
            <p className="login-subtitle">Sign in to your account</p>
          </div>

          {/* Login Form */}
          <form className="login-form" onSubmit={handleSubmit}>
            <InputField
              type="text"
              placeholder="Username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />

            <InputField
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />

            {error && (
              <p role="alert" style={{ color: '#dc2626', fontSize: '0.9rem', margin: 0 }}>
                {error}
              </p>
            )}

            <button type="submit" className="login-button" disabled={submitting}>
              {submitting ? 'Signing in…' : 'Sign In'}
            </button>
          </form>

          <div className="login-footer">
            <p className="signup-link">
              Don’t have an account?{' '}
              <button className="signup-button" onClick={handleSignUpClick}>
                Sign up
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;