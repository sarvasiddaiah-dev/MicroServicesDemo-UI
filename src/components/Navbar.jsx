import { useState, useRef, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import useAuth from "../context/useAuth";
import "../css/Navbar.css";
import "../css/tmsPortal.css";
export default function Navbar() {
  const { user, isLoggedIn, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = () => {
    setMenuOpen(false);
    logout();
    navigate("/");
  };

  if (!isLoggedIn) return null;

  return (
    <nav className="navbar">
      <div className="navbar-brand">
        <Link to="/dashboard">Portal</Link>
      </div>

      <div className="navbar-links">
        <Link to="/dashboard" className="nav-link">
          Dashboard
        </Link>

        <div className="nav-user-menu" ref={dropdownRef}>
          <button
            type="button"
            className="nav-user-btn"
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            {user?.fullName ||
              user?.userName ||
              user?.mobileNumber ||
              "Account"}{" "}
            ▾
          </button>

          {menuOpen && (
            <div className="nav-dropdown">
              <Link
                to="/profile-update"
                className="nav-dropdown-item"
                onClick={() => setMenuOpen(false)}
              >
                Profile Update
              </Link>
              <Link
                to="/change-password"
                className="nav-dropdown-item"
                onClick={() => setMenuOpen(false)}
              >
                Change Password
              </Link>
              <hr className="nav-dropdown-divider" />
              <button
                type="button"
                className="nav-dropdown-item logout-item"
                onClick={handleLogout}
              >
                Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}
