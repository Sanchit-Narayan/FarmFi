import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import InputField from '../global/inputField';
import Header from '../global/header_homepage';
import './loginPage.css';

const LoginPage = () => {
  const navigate = useNavigate();
  const [activeRole, setActiveRole] = useState('Lender');
  const [username, setusername] = useState('');
  const [password, setPassword] = useState('');

  const handleSignUpClick = () => {
    navigate('/signup');
  };

  const handleSubmit = async () => {
    console.log('Login attempt:', { activeRole, username, password });

    try {
      // --- FIX #1: Use relative URL to use the Vite proxy ---
      const response = await axios.post(
        '/api/auth/login', // Removed http://localhost:3001
        {
          username,
          password,
          role: activeRole,
        },
        // --- FIX #2: Add withCredentials to send/receive cookies ---
        {
          withCredentials: true,
        }
      );

      const { user } = response.data;
      alert(`Welcome back, ${user.username}!`);

      if (activeRole === 'Farmer') {
        navigate('/farmer-dashboard');
      } else if (activeRole === 'Lender') {
        navigate('/lender-dashboard');
      } else if (activeRole === 'Admin') {
        navigate('/admin-dashboard');
      }

    } catch (error) {
      console.error('Error during login:', error);
      if (error.response && error.response.data.message) {
        alert(error.response.data.message);
      } else {
        alert('Something went wrong! Please try again later.');
      }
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

          {/* Role Selector */}
          <div className="role-selector">
            {['Farmer', 'Lender', 'Admin'].map((role) => (
              <button
                key={role}
                onClick={() => setActiveRole(role)}
                className={`role-button ${activeRole === role ? 'active' : ''}`}
              >
                {role}
              </button>
            ))}
          </div>

          {/* Login Form */}
          <div className="login-form">
            <InputField
              type="username"
              placeholder="Username"
              value={username}
              onChange={(e) => setusername(e.target.value)}
              required
            />

            <InputField
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />

            <button onClick={handleSubmit} className="login-button">
              Sign In
            </button>
          </div>

          <div className="login-footer">
            <p className="role-indicator">
              Signing in as: <span className="current-role">{activeRole}</span>
            </p>

            <button className="forgot-password">Forgot your password?</button>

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