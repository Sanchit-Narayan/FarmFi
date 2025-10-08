import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import InputField from '../global/inputField';
import Header from '../global/header_homepage';
import './loginPage.css';

const LoginPage = () => {
  const navigate = useNavigate();
  const [activeRole, setActiveRole] = useState('Lender');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  const handleSignUpClick = () => {
    navigate('/signup');
  };

  const handleSubmit = async () => {
    console.log('Login attempt:', { activeRole, username, password });

    try {
      const { data: users } = await axios.get(
        'https://68e65e8e21dd31f22cc54be2.mockapi.io/users'
      );

      // Find user by username
      const user = users.find((u) => u.username === username);

      if (!user) {
        alert('No user found with this username!');
        return;
      }

      if (user.password === password && user.role === activeRole) {
        alert(`Welcome back, ${user.username}!`);
        if (activeRole === 'Farmer') {
          navigate('/farmer-dashboard');
        } else if (activeRole === 'Lender') {
          navigate('/lender-dashboard');
        } else if (activeRole === 'Admin') {
          navigate('/admin-dashboard');
        }
      } else {
        alert('Invalid credentials or role!');
      }
    } catch (error) {
      console.error('Error during login:', error);
      alert('Something went wrong! Please try again later.');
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
