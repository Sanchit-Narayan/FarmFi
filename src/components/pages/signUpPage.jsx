import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import InputField from '../global/inputField';
import Header from '../global/header_homepage';
import './SignUpPage.css';

const SignUpPage = () => {
  const navigate = useNavigate();
  const [activeRole, setActiveRole] = useState('Lender');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const handleSubmit = async () => {
    if (!username || !password || !confirmPassword) {
      alert('Please fill in all fields!');
      return;
    }

    if (password !== confirmPassword) {
      alert('Passwords do not match!');
      return;
    }

    console.log('Sign up attempt:', { activeRole, username, password });

    const apiUrl = 'https://68e65e8e21dd31f22cc54be2.mockapi.io/users';

    try {
      // Check if username already exists
      const { data: existingUsers } = await axios.get(apiUrl);
      const userExists = existingUsers.some((user) => user.username === username);

      if (userExists) {
        alert('Username already exists! Please choose a different one.');
        return;
      }

      // Create a new user
      const { data } = await axios.post(apiUrl, {
        username,
        password,
        role: activeRole,
      });

      console.log('User created successfully:', data);
      alert('Sign up successful! You can now log in.');

      // Redirect to login page after successful signup
      navigate('/login');
    } catch (error) {
      console.error('Error creating user:', error);
      alert('Something went wrong! Please try again later.');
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

          <div className="signup-form">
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

            <InputField
              type="password"
              placeholder="Confirm Password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
            />

            <button onClick={handleSubmit} className="signup-button">
              Sign Up
            </button>
          </div>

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
