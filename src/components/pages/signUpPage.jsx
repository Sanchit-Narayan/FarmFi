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
  
  // --- FIX #3: Add states for required fields ---
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');

  const handleSubmit = async () => {
    // Add email and phone to the check
    if (!username || !password || !confirmPassword || !email || !phone) {
      alert('Please fill in all fields!');
      return;
    }

    if (password !== confirmPassword) {
      alert('Passwords do not match!');
      return;
    }

    console.log('Sign up attempt:', { activeRole, username, email, phone });

    try {
      const response = await axios.post(
        // --- FIX #1: Use relative URL for proxy ---
        '/api/auth/signup', 
        {
          username,
          password,
          role: activeRole,
          // --- FIX #3: Send the required fields ---
          email,
          phone,
        },
        // --- FIX #2: Add withCredentials to allow session creation ---
        {
          withCredentials: true,
        }
      );

      console.log('User created successfully:', response.data);
      alert('Signup successful! You can now log in.');
      navigate('/login');

    } catch (error) {
      console.error('Signup Error:', error);
      if (error.response && error.response.data.message) {
        alert(error.response.data.message);
      } else {
        alert('Something went wrong! Please try again later.');
      }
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

          {/* Signup Form */}
          <div className="signup-form">
            <InputField
              type="text"
              placeholder="Username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
            
            {/* --- FIX #3: Add Email and Phone fields --- */}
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
            {/* --- End of new fields --- */}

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