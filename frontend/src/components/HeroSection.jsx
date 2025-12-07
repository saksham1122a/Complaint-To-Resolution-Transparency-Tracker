import React from 'react';
import { Link } from 'react-router-dom';
import heroImage from './new.png';
import '../StyleSheets/HeroSection.css';

const HeroSection = () => {
  const scrollToHowItWorks = (e) => {
    e.preventDefault();
    const element = document.getElementById('how-it-works');
    if (element) element.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section className="hero-container">
      {/* Animated Gradient Background */}
      <div className="animated-bg">
        <div className="blob blob1"></div>
        <div className="blob blob2"></div>
        <div className="blob blob3"></div>
      </div>

      <div className="hero-content">
        <h1 className="hero-title hover-glow">
          Resolve Complaints <br />
          with <span className="highlight">Ease & Transparency</span>
        </h1>

        <p className="hero-subtitle fade-in-delay">
          Our platform empowers you to track, manage, and resolve complaints efficiently.
          Experience a seamless process with complete transparency at every step.
        </p>

        <div className="hero-buttons">
          <Link to="/signup" className="btn primary-btn glow-btn">
            Get Started
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              style={{ marginLeft: '8px' }}
            >
              <path
                d="M5 12H19M19 12L12 5M19 12L12 19"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </Link>
          <button className="btn secondary-btn" onClick={scrollToHowItWorks}>
            How It Works
          </button>
        </div>
      </div>

      <div className="hero-image slide-float">
        <img
          src={heroImage}
          alt="Complaint Resolution Dashboard"
          className="main-image"
        />
      </div>
    </section>
  );
};

export default HeroSection;
