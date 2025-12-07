import React from 'react';
import { Link } from 'react-router-dom';
import '../StyleSheets/HowItWorks.css';

const HowItWorks = ({ refProp }) => {
  const steps = [
    {
      number: '01',
      title: 'Select a Category',
      description: 'Choose from our list of feedback categories to get started with your complaint or feedback.',
      icon: 'fa-folder-open'
    },
    {
      number: '02',
      title: 'Submit Your Feedback',
      description: 'Fill out the simple form with details about your complaint or feedback.',
      icon: 'fa-pen-to-square'
    },
    {
      number: '03',
      title: 'Track Progress',
      description: 'Monitor the status of your complaint in real-time with our tracking system.',
      icon: 'fa-chart-line'
    },
    {
      number: '04',
      title: 'Resolution',
      description: 'Receive updates and final resolution for your complaint through the platform.',
      icon: 'fa-check-circle'
    }
  ];

  return (
    <section id="how-it-works" className="how-it-works" ref={refProp}>
      <div className="container">
        <div className="section-header">
          <h2>How It Works</h2>
          <p>Our simple 4-step process makes it easy to submit and track your complaints</p>
        </div>
        
        <div className="steps-container">
          {steps.map((step, index) => (
            <div key={index} className="step-card">
              <div className="step-number">{step.number}</div>
              <div className="step-icon">
                <i className={`fas ${step.icon}`}></i>
              </div>
              <h3>{step.title}</h3>
              <p>{step.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default HowItWorks;