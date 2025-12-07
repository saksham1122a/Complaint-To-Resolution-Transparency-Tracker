import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import "../StyleSheets/Navbar.css";

const Navbar = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const handleToggle = () => setMenuOpen(!menuOpen);
  const closeMobileMenu = () => setMenuOpen(false);

  const scrollToSection = (e, sectionId) => {
    e.preventDefault();
    closeMobileMenu();
    
    // If we're not on the home page, navigate there first
    if (location.pathname !== '/') {
      navigate(`/#${sectionId}`, { replace: true });
      // Small delay to ensure the page has loaded
      setTimeout(() => {
        const element = document.getElementById(sectionId);
        if (element) {
          element.scrollIntoView({ behavior: 'smooth' });
        }
      }, 100);
      return;
    }
    
    // If already on home page, just scroll
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <nav className="navbar">
      <Link to="/" className="navbar-logo" onClick={closeMobileMenu}>
        ResolveX
      </Link>
      <div className={`navbar-links${menuOpen ? " active" : ""}`}>
        <Link to="/" className="navbar-link" onClick={closeMobileMenu}>
          Home
        </Link>
        <Link to="/about" className="navbar-link" onClick={closeMobileMenu}>
          About
        </Link>
        <a 
          href="#feedback-section" 
          className="navbar-link" 
          onClick={(e) => scrollToSection(e, 'feedback-section')}
        >
          Complaints
        </a>
        <Link to="/contact" className="navbar-link" onClick={closeMobileMenu}>
          Contact
        </Link>
        {user && (
          <Link to="/submit-complaint" className="navbar-link" onClick={closeMobileMenu}>
            Submit Complaint
          </Link>
        )}
      </div>
      <div className="navbar-actions">
        {user ? (
          <>
            {user.role === 'admin' && (
              <Link to="/admin/dashboard" className="navbar-btn admin" onClick={closeMobileMenu}>
                <span>Admin Dashboard</span>
              </Link>
            )}
            <button className="navbar-btn logout" onClick={logout}>
              <span>Logout</span>
            </button>
          </>
        ) : (
          <>
            <Link to="/login" className="navbar-btn login" onClick={closeMobileMenu}>
              <span>Login</span>
            </Link>
            <Link to="/signup" className="navbar-btn signup" onClick={closeMobileMenu}>
              <span>Signup</span>
            </Link>
          </>
        )}
      </div>
      <div className="navbar-toggle" onClick={handleToggle}>
        <span />
        <span />
        <span />
      </div>
    </nav>
  );
};

export default Navbar;