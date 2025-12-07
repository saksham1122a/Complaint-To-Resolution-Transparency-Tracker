import React from 'react';
import { Link } from 'react-router-dom';
import '../StyleSheets/Footer.css';
import { FaFacebook, FaTwitter, FaInstagram, FaYoutube, FaLinkedin } from 'react-icons/fa';

const Footer = () => {
  return (
    <footer className="footer">
      <div className="footer-gradient-bg"></div>

      <div className="footer-container">
        <div className="footer-content">
          {/* Company Info */}
          <div className="footer-section company-info">
            <h3 className="footer-logo">
              Resolve<span>X</span>
            </h3>
            <p className="footer-about">
              Transforming complaint resolution with transparency and efficiency. Our platform ensures every concern is heard, tracked, and resolved.
            </p>

            <div className="footer-social">
              <a href="https://facebook.com" target="_blank" rel="noopener noreferrer" aria-label="Facebook">
                <FaFacebook className="social-icon" />
              </a>
              <a href="https://twitter.com" target="_blank" rel="noopener noreferrer" aria-label="Twitter">
                <FaTwitter className="social-icon" />
              </a>
              <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" aria-label="Instagram">
                <FaInstagram className="social-icon" />
              </a>
              <a href="https://youtube.com" target="_blank" rel="noopener noreferrer" aria-label="YouTube">
                <FaYoutube className="social-icon" />
              </a>
              <a href="https://linkedin.com" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn">
                <FaLinkedin className="social-icon" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div className="footer-section">
            <h4 className="footer-heading">Quick Links</h4>
            <ul className="footer-links">
              <li><Link to="/how-it-works">How It Works</Link></li>
              <li><Link to="/feedback-categories">Complaints</Link></li>
              <li><Link to="/lost-and-found">Lost & Found</Link></li>
            </ul>
          </div>

          {/* Contact Info */}
          <div className="footer-section">
            <h4 className="footer-heading">Contact Us</h4>
            <ul className="footer-contact">
              <li><i className="fas fa-map-marker-alt"></i> Vishal Nagar, Ludhiana</li>
              <li><i className="fas fa-phone"></i> +91 123-456-7890</li>
              <li><i className="fas fa-envelope"></i> support@resolvex.com</li>
            </ul>
          </div>
        </div>

        {/* Footer Bottom */}
        <div className="footer-bottom">
          <p>&copy; {new Date().getFullYear()} ResolveX. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
