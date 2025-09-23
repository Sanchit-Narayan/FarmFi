import React, { useState } from 'react';
import HomePage from './components/pages/homePage';
import LoginPage from './components/pages/loginPage';
import SignUpPage from './components/pages/signUpPage';
import './App.css';

function App() {
  const [currentPage, setCurrentPage] = useState('home'); // Changed from 'login' to 'home'

  const navigateToPage = (page) => {
    setCurrentPage(page);
    window.history.pushState({}, '', `/${page}`);
  };

  const renderCurrentPage = () => {
    switch(currentPage) {
      case 'home':
        return <HomePage 
          onNavigateToLogin={() => navigateToPage('login')} 
          onNavigateToSignup={() => navigateToPage('signup')} 
        />; // Pass both navigation functions
      case 'login':
        return <LoginPage onNavigateToSignUp={() => navigateToPage('signup')} />;
      case 'signup':
        return <SignUpPage onNavigateToLogin={() => navigateToPage('login')} />;
      default:
        return <HomePage 
          onNavigateToLogin={() => navigateToPage('login')} 
          onNavigateToSignup={() => navigateToPage('signup')} 
        />; // Changed default to home with both navigation functions
    }
  };
  

  return (
    <div className="App">
      
      {renderCurrentPage()}
    </div>
  );
}

export default App;