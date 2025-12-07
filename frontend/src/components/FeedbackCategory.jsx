import React, { useState, useRef } from 'react';
import '../StyleSheets/FeedbackCategory.css';
import API from '../api/api';

// Sample faculty list - replace with your actual faculty data
const facultyList = [
  'Dr. John Doe',
  'Dr. Jane Smith',
  'Prof. Robert Johnson',
  'Dr. Emily Davis'
];

const FeedbackCategory = () => {
  // State for modal and form data
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    priority: 'Medium',
    teacher: '',
    department: '',
    attachment: null
  });
  const [filePreview, setFilePreview] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [feedbackHistory, setFeedbackHistory] = useState([]);
  const fileInputRef = useRef(null);

  // Open modal with selected category
  const openModal = (category) => {
    setSelectedCategory(category);
    setFormData({
      title: '',
      description: '',
      priority: 'Medium',
      teacher: '',
      department: '',
      attachment: null
    });
    setFilePreview('');
    setSubmitted(false);
    
    // Scroll to form section
    setTimeout(() => {
      const formSection = document.querySelector('.feedback-form-section');
      if (formSection) {
        formSection.scrollIntoView({ behavior: 'smooth' });
      }
    }, 100);
  };

  // Close modal
  const closeModal = () => {
    setIsModalOpen(false);
  };

  // Handle input changes
  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  // Handle file selection
  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Check file size (5MB max)
    if (file.size > 5 * 1024 * 1024) {
      alert('File size should be less than 5MB');
      return;
    }

    // Create preview for images
    if (file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFilePreview(reader.result);
      };
      reader.readAsDataURL(file);
    } else {
      setFilePreview('file');
    }
    
    setFormData(prev => ({ ...prev, attachment: file }));
  };

  // Remove attached file
  const removeFile = () => {
    setFilePreview('');
    setFormData(prev => ({ ...prev, attachment: null }));
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Basic validation
    if (!formData.title.trim() || !formData.description.trim() || !formData.department) {
      alert('Please fill in all required fields');
      return;
    }

    const formDataToSend = new FormData();
    formDataToSend.append('category', selectedCategory);
    formDataToSend.append('title', formData.title);
    formDataToSend.append('description', formData.description);
    formDataToSend.append('priority', String(formData.priority || 'medium').toLowerCase());
    formDataToSend.append('department', formData.department);
    
    if (formData.teacher) {
      formDataToSend.append('teacher', formData.teacher);
    }
    if (formData.attachment) {
      formDataToSend.append('attachment', formData.attachment);
    }

    try {
      const response = await API.post('/feedback', formDataToSend, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      console.log('Response:', response.data);

      setSubmitted(true);
      setTimeout(() => {
        setIsModalOpen(false);
        setSubmitted(false);
        // Reset form
        setFormData({
          title: '',
          description: '',
          priority: 'Medium',
          teacher: '',
          department: '',
          attachment: null
        });
        setFilePreview('');
        setSelectedCategory('');
      }, 2000);
    } catch (err) {
      console.error('Error details:', {
        message: err.message,
        response: err.response?.data,
        status: err.response?.status
      });
      alert(`Failed to submit feedback: ${err.response?.data?.message || err.message}`);
    }
  };

  // Fetch user's feedback history
  const fetchFeedbackHistory = async () => {
    try {
      // First check if user is authenticated
      const token = localStorage.getItem('token');
      if (!token) {
        alert('Please log in to view your feedback history');
        return;
      }

      // Try to fetch feedback using the feedback API
      // Using the correct endpoint that matches the backend route
      const response = await API.get('/feedback/user/me', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      console.log('Feedback history response:', response.data);

      // Handle different response formats
      if (response.data) {
        if (response.data.success && Array.isArray(response.data.data)) {
          // Format: { success: true, data: [...] }
          setFeedbackHistory(response.data.data);
        } else if (Array.isArray(response.data)) {
          // Format: [...]
          setFeedbackHistory(response.data);
        } else if (response.data.feedbacks) {
          // Format: { feedbacks: [...] }
          setFeedbackHistory(response.data.feedbacks);
        } else {
          console.warn('Unexpected response format:', response.data);
          setFeedbackHistory([]);
        }
      } else {
        setFeedbackHistory([]);
      }
      
      setShowHistory(!showHistory);
    } catch (error) {
      console.error('Error fetching feedback history:', {
        message: error.message,
        response: error.response?.data,
        status: error.response?.status
      });
      
      // More specific error messages
      if (error.response) {
        if (error.response.status === 401) {
          alert('Session expired. Please log in again.');
        } else if (error.response.status === 403) {
          alert('You do not have permission to view this content.');
        } else if (error.response.status === 404) {
          // If 404, it means no feedback found - set empty array
          setFeedbackHistory([]);
          setShowHistory(!showHistory);
          return;
        } else {
          alert(`Failed to load feedback history: ${error.response.data?.message || 'Please try again later.'}`);
        }
      } else if (error.request) {
        alert('Unable to connect to the server. Please check your internet connection.');
      } else {
        alert('An unexpected error occurred. Please try again.');
      }
      
      // In case of error, ensure we don't show the panel with no data
      setFeedbackHistory([]);
    }
  };

  return (
    <>
      {/* Feedback History Button */}
      <button 
        onClick={fetchFeedbackHistory}
        style={{
          position: 'fixed',
          top: '100px',
          right: '20px',
          zIndex: 1000,
          background: '#3b82f6',
          color: 'white',
          border: 'none',
          borderRadius: '50%',
          width: '50px',
          height: '50px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: 'pointer',
          boxShadow: '0 4px 8px rgba(0,0,0,0.2)',
          transition: 'all 0.3s ease'
        }}
        onMouseEnter={(e) => e.target.style.transform = 'scale(1.1)'}
        onMouseLeave={(e) => e.target.style.transform = 'scale(1)'}
        title="View Feedback History"
      >
        <i className="fas fa-history" style={{ fontSize: '1.5rem' }}></i>
      </button>

      {/* Feedback History Panel */}
      {showHistory && (
        <div style={{
          position: 'fixed',
          top: '160px',
          right: '20px',
          width: '300px',
          maxHeight: '60vh',
          overflowY: 'auto',
          background: 'white',
          borderRadius: '10px',
          boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
          zIndex: 999,
          padding: '15px',
          display: 'flex',
          flexDirection: 'column'
        }}>
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '15px',
            paddingBottom: '10px',
            borderBottom: '1px solid #eee'
          }}>
            <h3 style={{ margin: 0, fontSize: '1.1rem', color: '#333' }}>Your Feedback</h3>
            <button 
              onClick={() => setShowHistory(false)}
              style={{
                background: 'none',
                border: 'none',
                color: '#666',
                cursor: 'pointer',
                fontSize: '1.2rem'
              }}
            >
              ×
            </button>
          </div>
          
          {feedbackHistory.length > 0 ? (
            <div style={{ overflowY: 'auto' }}>
              {feedbackHistory.map((item, index) => (
                <div 
                  key={index} 
                  style={{
                    padding: '10px',
                    marginBottom: '10px',
                    background: '#f8f9fa',
                    borderRadius: '6px',
                    borderLeft: `4px solid ${
                      item.status === 'resolved' ? '#10b981' : 
                      item.status === 'in-progress' ? '#3b82f6' : 
                      item.status === 'rejected' ? '#ef4444' : '#f59e0b'
                    }`
                  }}
                >
                  <div style={{ 
                    fontWeight: '500', 
                    marginBottom: '5px',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center'
                  }}>
                    <span>{item.title}</span>
                    <span style={{
                      fontSize: '0.8rem',
                      background: 'rgba(0,0,0,0.05)',
                      padding: '2px 8px',
                      borderRadius: '10px'
                    }}>
                      {item.category}
                    </span>
                  </div>
                  <div style={{ 
                    fontSize: '0.85rem', 
                    color: '#666',
                    marginBottom: '5px',
                    display: 'flex',
                    justifyContent: 'space-between'
                  }}>
                    <span>Status: <span style={{
                      color: 
                        item.status === 'resolved' ? '#10b981' : 
                        item.status === 'in-progress' ? '#3b82f6' : 
                        item.status === 'rejected' ? '#ef4444' : '#f59e0b',
                      fontWeight: '500'
                    }}>
                      {item.status.charAt(0).toUpperCase() + item.status.slice(1).replace('-', ' ')}
                    </span></span>
                    <span style={{ fontSize: '0.75rem' }}>
                      {new Date(item.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div style={{ 
              padding: '20px 0', 
              textAlign: 'center',
              color: '#666',
              fontSize: '0.9rem'
            }}>
              No feedback history found
            </div>
          )}
        </div>
      )}

      <section id="feedback" className="categories" style={{ padding: '7rem 5%' }}>
        <h2>Feedback Categories</h2>
        <div className="card-container">
          <div className="card" id="electricity-card" onClick={() => openModal('Electricity')}>
            <i className="fas fa-bolt fa-3x"></i>
            <h3>Electricity</h3>
            <p>Power supply, electrical maintenance, and related issues</p>
            <button className="card-btn">Give Feedback</button>
          </div>
          <div className="card" id="infrastructure-card" onClick={() => openModal('Infrastructure')}>
            <i className="fas fa-building fa-3x"></i>
            <h3>Infrastructure</h3>
            <p>Campus facilities, classrooms, and maintenance</p>
            <button className="card-btn">Give Feedback</button>
          </div>
          <div className="card" id="transportation-card" onClick={() => openModal('Transportation')}>
            <i className="fas fa-bus fa-3x"></i>
            <h3>Transportation</h3>
            <p>Bus services, parking, and transportation facilities</p>
            <button className="card-btn">Give Feedback</button>
          </div>
          <div className="card" id="laboratories-card" onClick={() => openModal('Laboratories')}>
            <i className="fas fa-flask fa-3x"></i>
            <h3>Laboratories</h3>
            <p>Lab equipment, resources, and technical support</p>
            <button className="card-btn">Give Feedback</button>
          </div>
          <div className="card" id="food-card" onClick={() => openModal('Food Services')}>
            <i className="fas fa-utensils fa-3x"></i>
            <h3>Food Services</h3>
            <p>Cafeteria quality, menu variety, and hygiene</p>
            <button className="card-btn">Give Feedback</button>
          </div>
          <div className="card" id="others-card" onClick={() => openModal('Other Services')}>
            <i className="fas fa-cogs fa-3x"></i>
            <h3>Other Services</h3>
            <p>Additional facilities and support services</p>
            <button className="card-btn">Give Feedback</button>
          </div>
        </div>
      </section>

      {/* Feedback Form Section */}
      <section className="feedback-form-section" style={{ padding: '0 5% 5rem', display: selectedCategory ? 'block' : 'none' }}>
        <div className="feedback-form-container">
          <h2 style={{ textAlign: 'center', marginBottom: '2rem' }}>Feedback - {selectedCategory}</h2>
          
          {!submitted ? (
            <form id="feedback-form" onSubmit={handleSubmit} autoComplete="off" style={{ maxWidth: '800px', margin: '0 auto' }}>
              <div className="form-group">
                <label htmlFor="feedback-category">Category</label>
                <input 
                  type="text" 
                  id="feedback-category" 
                  name="category" 
                  value={selectedCategory}
                  readOnly
                  className="form-control"
                />
              </div>
                
              <div className="form-group">
                <label htmlFor="feedback-title">
                  Feedback Title <span className="required">*</span>
                </label>
                <input
                  type="text"
                  id="feedback-title"
                  name="title"
                  value={formData.title}
                  onChange={handleInputChange}
                  maxLength={60}
                  placeholder="Short summary (required)"
                  className="form-control"
                  required
                />
              </div>
                
              <div className="form-group">
                <label htmlFor="feedback-desc">
                  Detailed Description <span className="required">*</span>
                </label>
                <textarea
                  id="feedback-desc"
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  rows={4}
                  maxLength={400}
                  placeholder="Describe your issue or experience (required)"
                  className="form-control"
                  required
                />
              </div>
                
              {/* Department Selection */}
              <div className="form-group">
                <label htmlFor="feedback-department">
                  Department <span className="required">*</span>
                </label>
                <select
                  id="feedback-department"
                  name="department"
                  value={formData.department}
                  onChange={handleInputChange}
                  className="form-control"
                  required
                >
                  <option value="">-- Select Department --</option>
                  <option value="ET">ET</option>
                  <option value="MT">MT</option>
                  <option value="Pharmacy">Pharmacy</option>
                  <option value="HM">HM</option>
                </select>
              </div>
                
              {/* Faculty Selection (only shown for Faculty category) */}
              {selectedCategory === 'Faculty' && (
                <div className="form-group">
                  <label htmlFor="feedback-teacher">
                    Select Faculty <span className="required">*</span>
                  </label>
                  <select
                    id="feedback-teacher"
                    name="teacher"
                    value={formData.teacher}
                    onChange={handleInputChange}
                    className="form-control"
                    required
                  >
                    <option value="">-- Select Faculty --</option>
                    {facultyList.map((faculty, index) => (
                      <option key={index} value={faculty}>
                        {faculty}
                      </option>
                    ))}
                  </select>
                </div>
              )}
                
              <div className="form-group" style={{ marginBottom: '20px' }}>
                <label htmlFor="feedback-attachment" style={{ display: 'block', marginBottom: '8px', fontWeight: '500' }}>
                  Attachment
                </label>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                  <div>
                    <input
                      type="file"
                      id="feedback-attachment"
                      name="attachment"
                      onChange={handleFileChange}
                      accept=".jpg,.jpeg,.png,.pdf"
                      ref={fileInputRef}
                      className="visually-hidden"
                    />
                    <label 
                      htmlFor="feedback-attachment" 
                      style={{
                        display: 'inline-flex',
                        padding: '8px 16px',
                        backgroundColor: '#FFD700',
                        color: '#000',
                        borderRadius: '20px',
                        cursor: 'pointer',
                        border: 'none',
                        fontWeight: '500',
                        fontSize: '14px',
                        alignItems: 'center',
                        gap: '8px',
                        boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
                      }}
                    >
                      <i className="fas fa-paperclip"></i>
                      Attach File (.jpg, .png, .pdf, max 5MB)
                    </label>
                    {filePreview && (
                      <div style={{ marginTop: '8px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <i className="fas fa-file" style={{ color: '#666' }}></i>
                        <span style={{ fontSize: '14px' }}>{formData.attachment?.name}</span>
                        <button 
                          type="button" 
                          onClick={removeFile}
                          style={{
                            background: 'transparent',
                            border: 'none',
                            color: '#666',
                            cursor: 'pointer',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '4px',
                            fontSize: '14px',
                            padding: '4px 8px',
                            borderRadius: '4px'
                          }}
                        >
                          <i className="fas fa-times"></i> Remove
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
                
              <div style={{ display: 'flex', gap: '12px', marginTop: '20px' }}>
                <button 
                  type="submit" 
                  style={{
                    padding: '8px 20px',
                    backgroundColor: '#1a73e8',
                    color: 'white',
                    border: 'none',
                    borderRadius: '20px',
                    cursor: 'pointer',
                    fontWeight: '500',
                    fontSize: '14px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    boxShadow: '0 1px 3px rgba(0,0,0,0.2)'
                  }}
                >
                  <i className="fas fa-paper-plane"></i> Submit Feedback
                </button>
                <button 
                  type="button" 
                  onClick={() => {
                    setSelectedCategory('');
                    setFormData({
                      title: '',
                      description: '',
                      priority: 'Medium',
                      teacher: '',
                      department: '',
                      attachment: null
                    });
                    setFilePreview('');
                  }} 
                  style={{
                    padding: '8px 20px',
                    backgroundColor: '#f1f3f4',
                    color: '#3c4043',
                    border: '1px solid #dadce0',
                    borderRadius: '20px',
                    cursor: 'pointer',
                    fontWeight: '500',
                    fontSize: '14px',
                    boxShadow: '0 1px 1px rgba(0,0,0,0.1)'
                  }}
                >
                  Cancel
                </button>
              </div>
            </form>
          ) : (
            <div className="success-message" style={{ textAlign: 'center', padding: '2rem' }}>
              <i className="fas fa-check-circle" style={{ fontSize: '4rem', color: '#4CAF50', marginBottom: '1rem' }}></i>
              <h3>Thank You!</h3>
              <p>Your feedback has been submitted successfully.</p>
            </div>
          )}
        </div>
      </section>
    </>
  );
};

export default FeedbackCategory;