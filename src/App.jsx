import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import HomePage from "./components/pages/homePage";
import LoginPage from "./components/pages/loginPage";
import SignUpPage from "./components/pages/signUpPage";
import FarmerDashboard from "./components/pages/farmerDashboard"; 
import LenderDashboard from "./components/pages/lenderDashboard"; 
import AdminLanding from "./components/pages/Admin_LandingPage";
import "./App.css";

function App() {
  return (
    <div className="App">
      <Router>
        <Routes>
          {/* Home */}
          <Route
            path="/"
            element={
              <HomePage
                onNavigateToLogin={() => (window.location.href = "/login")}
                onNavigateToSignup={() => (window.location.href = "/signup")}
              />
            }
          />

          {/* Auth */}
          <Route
            path="/login"
            element={<LoginPage />}
          />
          <Route
            path="/signup"
            element={<SignUpPage />}
          />

          {/* Extra pages */}
          <Route path="/farmers" element={<FarmerDashboard />} />
          <Route path="/lenders" element={<LenderDashboard />} />
          <Route path="/admin" element={<AdminLanding />} />
        </Routes>
      </Router>
    </div>
  );
}

export default App;
