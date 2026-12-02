import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import InputField from '../global/inputField';
import Header from '../global/header_homepage';
import { errorMessage } from '../../api/client';
import { homePathFor, useAuth } from '../../auth/authContext';
import './signUpPage.css';

// Admin accounts are created by the seed script, not from this form
const ROLES = ['Farmer', 'Lender'];

const SignUpPage = () => {
  const navigate = useNavigate();
  const { register } = useAuth();
  const [activeRole, setActiveRole] = useState('Farmer');
  const [fullName, setFullName] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e?.preventDefault();

    if (!fullName || !username || !password || !confirmPassword || !email || !phone) {
      setError('Please fill in all fields.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    setError('');
    try {
      // Signing up also logs the user in and creates their profile
      const user = await register({
        fullName: fullName.trim(),
        username: username.trim(),
        password,
        role: activeRole,
        email: email.trim(),
        phone: phone.trim(),
      });
      navigate(homePathFor(user.role), { replace: true });
    } catch (err) {
      setError(errorMessage(err, 'Could not create your account. Please try again.'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleBackToLogin = () => {
    navigate('/login');
  };

  return (
    <div className="app">
      <Header />
      <div className="signup-page">
        <div className="signup-container">
          {/* Logo and Title */}
          <div className="signup-header">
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
          </div>

          {/* Role Selection */}
          <div className="role-selector">
            {ROLES.map((role) => (
              <button
                key={role}
                type="button"
                onClick={() => setActiveRole(role)}
                className={`role-button ${activeRole === role ? 'active' : ''}`}
              >
                {role}
              </button>
            ))}
          </div>

          {/* Signup Form */}
          <form className="signup-form" onSubmit={handleSubmit}>
            <InputField
              type="text"
              placeholder="Full Name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
            />

            <InputField
              type="text"
              placeholder="Username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />

            <InputField
              type="email"
              placeholder="Email Address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />

            <InputField
              type="tel"
              placeholder="Phone Number"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              required
            />

            <InputField
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />

            <InputField
              type="password"
              placeholder="Confirm Password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
            />

            {error && (
              <p role="alert" style={{ color: '#dc2626', fontSize: '0.9rem', margin: 0 }}>
                {error}
              </p>
            )}

            <button type="submit" className="signup-button" disabled={submitting}>
              {submitting ? 'Creating account…' : 'Sign Up'}
            </button>
          </form>

          <div className="signup-footer">
            <p className="role-indicator">
              Signing up as: <span className="current-role">{activeRole}</span>
            </p>

            <p className="login-link">
              Already have an account?{' '}
              <button className="login-back-button" onClick={handleBackToLogin}>
                Sign in
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SignUpPage;