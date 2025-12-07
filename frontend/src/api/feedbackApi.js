// feedbackApi.js
import axios from 'axios';
import { getToken } from './auth';

// Updated to use singular 'feedback' to match backend route
const API_URL = 'http://localhost:3001/api/v1/feedback';

export const getFeedbacks = async (status = '') => {
  try {
    // Using axios params option for better URL parameter handling
    const response = await axios.get(API_URL, {
      params: status ? { status } : {},
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('token') || getToken()}`
      }
    });
    
    // Safely handle the response data
    const feedbacks = Array.isArray(response.data?.data) 
      ? response.data.data.map(feedback => ({
          ...feedback,
          // Handle attachments safely
          images: Array.isArray(feedback.attachments) 
            ? feedback.attachments.map(att => 
                att && att.startsWith('http') 
                  ? att 
                  : `${process.env.REACT_APP_API_URL || 'http://localhost:3001'}/uploads/${att}`
              )
            : []
        }))
      : [];
    
    return feedbacks;
  } catch (error) {
    console.error('Error fetching feedbacks:', {
      message: error.message,
      status: error.response?.status,
      data: error.response?.data
    });
    throw error;
  }
};

export const deleteFeedback = async (id) => {
  try {
    // Removed duplicate '/feedbacks' from URL
    const response = await axios.delete(`${API_URL}/${id}`, {
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('token') || getToken()}`
      }
    });
    return response.data;
  } catch (error) {
    console.error('Error deleting feedback:', {
      message: error.message,
      status: error.response?.status,
      data: error.response?.data
    });
    throw error;
  }
};

export const updateFeedbackStatus = async (id, data) => {
  try {
    // Removed duplicate '/feedbacks' from URL
    const response = await axios.patch(
      `${API_URL}/${id}`,
      data,
      {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token') || getToken()}`
        }
      }
    );
    return response.data;
  } catch (error) {
    console.error('Error updating feedback status:', {
      message: error.message,
      status: error.response?.status,
      data: error.response?.data
    });
    throw error;
  }
};