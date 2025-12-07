// In Contact.jsx
import React, { useState } from 'react';
import '../StyleSheets/Contact.css';

const Contact = () => {
  const [form, setForm] = useState({
    name: '',
    password: '',
    block: '',
    description: ''
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    console.log('Contact form submitted:', form);
    alert('Your message has been submitted.');
    setForm({ name: '', password: '', block: '', description: '' });
  };

  return (
    <section className="contact-section">
      <div className="contact-container">
        <div className="contact-header">
          <h2>Contact Us</h2>
          <p>We would love to hear from you. Please fill out the form below.</p>
        </div>

        <div className="contact-content">
          <form className="complaint-form" onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="name">Name</label>
              <input
                id="name"
                name="name"
                type="text"
                placeholder="Enter your name"
                value={form.name}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="password">Password</label>
              <input
                id="password"
                name="password"
                type="password"
                placeholder="Enter your password"
                value={form.password}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="block">Block</label>
              <select
                id="block"
                name="block"
                value={form.block}
                onChange={handleChange}
                required
              >
                <option value="">Select Block</option>
                <option value="ET">ET</option>
                <option value="MT">MT</option>
                <option value="Pharma">Pharma</option>
                <option value="HM">HM</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="description">Description</label>
              <textarea
                id="description"
                name="description"
                rows="5"
                placeholder="Write your message..."
                value={form.description}
                onChange={handleChange}
                required
              />
            </div>

            <button type="submit" className="submit-btn">
              <span>Submit</span>
            </button>
          </form>
        </div>
      </div>
    </section>
  );
};

export default Contact;