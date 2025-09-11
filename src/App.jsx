import React, { useState } from 'react';
import HomePage from './components/pages/homePage';
import LoginPage from './components/pages/loginPage';
import SignUpPage from './components/pages/signUpPage';
import './App.css';

function App() {
  const [currentPage, setCurrentPage] = useState('login');

  const navigateToPage = (page) => {
    setCurrentPage(page);
    window.history.pushState({}, '', `/${page}`);
  };

  const renderCurrentPage = () => {
    switch(currentPage) {
      case 'home':
        return <HomePage />;
      case 'login':
        return <LoginPage onNavigateToSignUp={() => navigateToPage('signup')} />;
      case 'signup':
        return <SignUpPage onNavigateToLogin={() => navigateToPage('login')} />;
      default:
        return <LoginPage onNavigateToSignUp={() => navigateToPage('signup')} />;
    }
  };

  return (
    <div className="App">
      <div className="navigation-buttons">
        <button
          onClick={() => navigateToPage('login')}
          className={`nav-btn ${currentPage === 'login' ? 'active' : ''}`}
        >
          Login
        </button>
        <button
          onClick={() => navigateToPage('signup')}
          className={`nav-btn ${currentPage === 'signup' ? 'active' : ''}`}
        >
          Sign Up
        </button>
      </div>
      
      {renderCurrentPage()}
    </div>
  );
}

export default App