import React, { useState, useRef, useEffect } from "react";
import "../css/Home.css";

const Home = ({ onNavigate }) => {
  const [activeNav, setActiveNav] = useState("home");
  const [showLoginDropdown, setShowLoginDropdown] = useState(false);
  const dropdownRef = useRef(null);

  // Dropdown బయట క్లిక్ చేసినప్పుడు close చేయడానికి
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowLoginDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const navItems = [
    { id: "home", label: "home" },
    { id: "about", label: "about" },
    { id: "services", label: "services" },
  ];

  const handleLoginSelection = (role) => {
    setShowLoginDropdown(false);
    // "login" పేజీకి వెళ్తూ, "citizen" లేదా "department" అనే role ని పంపుతుంది
    onNavigate("login", role);
  };

  return (
    <div className="home-wrapper">
      {/* Top Navigation Bar */}
      <nav className="custom-navbar">
        <div className="container-fluid px-4 d-flex align-items-center justify-content-between">
          {/* Navigation Links */}
          <ul className="nav-links-list d-flex align-items-center mb-0 list-unstyled">
            {navItems.map((item) => (
              <li key={item.id} className="nav-item-custom">
                <a
                  href={`#${item.id}`}
                  className={`nav-link-custom ${activeNav === item.id ? "active" : ""}`}
                  onClick={(e) => {
                    e.preventDefault();
                    setActiveNav(item.id);
                  }}
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>

          {/* Right Side Action Buttons (Register & Login) */}
          <div
            className="auth-buttons-wrapper d-flex align-items-center gap-3 position-relative"
            ref={dropdownRef}
          >
            {/* Register Button */}
                <button
                type="button"
                className="pill-btn register-btn"
                onClick={() => onNavigate("register")}
                >
                <i className="fas fa-user-plus me-2"></i>
                <span className="pill-btn-text">Register</span>
                </button>

            {/* Login Button */}
            <button
              type="button"
              className="pill-btn login-btn"
              onClick={() => setShowLoginDropdown((prev) => !prev)}
            >
              <span className="pill-icon-circle">
                <i className="fas fa-sign-in-alt"></i>
              </span>
              <span className="pill-btn-text">Login</span>
            </button>

            {/* Login Dropdown Popover */}
            {showLoginDropdown && (
              <div className="login-popover-card shadow-lg">
                <div className="popover-arrow"></div>

                <div className="d-flex justify-content-between align-items-center mb-3">
                  <h6 className="popover-title mb-0">Login as</h6>
                  <button
                    type="button"
                    className="btn-close-custom"
                    onClick={() => setShowLoginDropdown(false)}
                    aria-label="Close"
                  >
                    <i className="fas fa-times"></i>
                  </button>
                </div>

                <div className="d-flex flex-column gap-2">
                  {/* Citizen Login Option */}
                  <button
                    type="button"
                    className="login-role-card"
                    onClick={() => handleLoginSelection("citizen")}
                  >
                    <div className="role-icon">
                      <i className="fas fa-users"></i>
                    </div>
                    <span className="role-label">Citizen Login</span>
                  </button>

                  {/* Department Login Option */}
                  <button
                    type="button"
                    className="login-role-card"
                    onClick={() => handleLoginSelection("department")}
                  >
                    <div className="role-icon">
                      <i className="fas fa-building"></i>
                    </div>
                    <span className="role-label">Department Login</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </nav>

      {/* Main Content Area (Hero / Body Section) */}
      <main className="home-hero-section">
        <div className="container py-5 text-white">
          {/* ఇక్కడ మీ Home Page Content లేదా Sections యాడ్ చేసుకోవచ్చు */}
        </div>
      </main>
    </div>
  );
};

export default Home;