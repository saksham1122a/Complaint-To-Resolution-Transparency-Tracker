import React, { useState } from 'react';
import '../StyleSheets/LostAndFound.css';
import API from '../api/api';

const LostAndFound = () => {
  const [form, setForm] = useState({
    status: 'lost',
    name: '',
    title: '',
    block: '',
    location: '',
    description: ''
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) {
      alert('Please enter a title for the item');
      return;
    }

    try {
      // Prepare the data to send to the backend
      // Map 'lost' to 'unclaimed' and 'found' to 'claimed' for backend compatibility
      const statusMapping = {
        'lost': 'unclaimed',
        'found': 'claimed'
      };

      const itemData = {
        title: form.title,
        itemName: form.title, // Using title as itemName
        category: 'General', // Default category
        location: form.location,
        description: form.description,
        status: statusMapping[form.status] || 'unclaimed', // Map the status
        block: form.block,
        submittedBy: form.name || 'Anonymous', // Use the name from the form
        contactEmail: 'user@example.com', // Replace with actual user email from auth context if available
      };

      // Make the API call
      const response = await API.post('/lost-items', itemData);
      
      console.log('Submission successful:', response.data);
      alert('Item submitted successfully!');
      
      // Reset the form
      setForm({ 
        status: 'lost',
        name: '',
        title: '', 
        block: '', 
        location: '', 
        description: '' 
      });

    } catch (error) {
      console.error('Error submitting item:', error);
      alert(`Failed to submit item: ${error.response?.data?.message || error.message}`);
    }
  };

  return (
    <section id="lost-found" className="lost-found">
      <h2>Lost & Found</h2>
      <div className="lost-found-container">
        <div className="lost-found-form">
          <form id="lost-found-form" onSubmit={handleSubmit} autoComplete="off">
            <h3 style={{ textAlign: 'center', color: 'black' }}>Report Lost or Found Item</h3>

            <div className="form-group">
              <label>Your Name *</label>
              <input
                type="text"
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="Enter your name"
                required
              />
            </div>

            <div className="form-group">
              <label>Item Title *</label>
              <input
                type="text"
                name="title"
                value={form.title}
                onChange={handleChange}
                placeholder="Enter a brief title (e.g., Black Wallet, iPhone)"
                required
              />
            </div>

            <div className="form-group">
              <div className="radio-group">
                <label className="radio-label">
                  <input
                    type="radio"
                    name="status"
                    value="lost"
                    checked={form.status === 'lost'}
                    onChange={handleChange}
                  />
                  Lost an Item
                </label>
                <label className="radio-label">
                  <input
                    type="radio"
                    name="status"
                    value="found"
                    checked={form.status === 'found'}
                    onChange={handleChange}
                  />
                  Found an Item
                </label>
              </div>
            </div>

            <div className="form-group">
              <select
                className="form-control"
                name="block"
                value={form.block}
                onChange={handleChange}
                required
              >
                <option value="">Choose your Block</option>
                <option value="ET">ET</option>
                <option value="MT">MT</option>
                <option value="Pharmacy">Pharmacy</option>
                <option value="HM">HM</option>
              </select>
            </div>

            <div className="form-group">
              <input
                type="text"
                className="form-control"
                name="location"
                placeholder="Location"
                value={form.location}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <textarea
                className="form-control"
                name="description"
                placeholder="Description"
                rows="4"
                value={form.description}
                onChange={handleChange}
                required
              />
            </div>

            <button type="submit" className="submit-btn">
              Submit
            </button>
          </form>
        </div>
      </div>
    </section>
  );
};

export default LostAndFound;