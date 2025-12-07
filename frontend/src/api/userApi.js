// frontend/src/api/userApi.js
import axios from 'axios';
import { getToken } from './auth';

const API_URL = 'http://localhost:3001/api/v1/users';

export const getUsers = async () => {
  try {
    const token = localStorage.getItem('token') || getToken();
    console.log('Making request to:', API_URL);
    
    const response = await axios.get(API_URL, {
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      }
    });

    console.log('API Response:', response.data);
    
    // Handle the nested users array
    if (response.data?.data?.users && Array.isArray(response.data.data.users)) {
      return response.data.data.users;
    }
    
    // Fallback to other possible structures
    if (Array.isArray(response.data)) {
      return response.data;
    } else if (response.data?.data && Array.isArray(response.data.data)) {
      return response.data.data;
    } else if (response.data?.users) {
      return response.data.users;
    }
    
    console.warn('Unexpected API response structure:', response.data);
    return [];
  } catch (error) {
    console.error('Error in getUsers:', {
      message: error.message,
      status: error.response?.status,
      data: error.response?.data
    });
    return []; // Return empty array on error
  }
};

export const updateUserStatus = async (userId, active) => {
  try {
    const response = await axios.patch(
      `${API_URL}/${userId}`,
      { active },
      {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token') || getToken()}`
        }
      }
    );
    return response.data;
  } catch (error) {
    console.error('Error updating user status:', {
      message: error.message,
      status: error.response?.status,
      data: error.response?.data
    });
    throw error;
  }
};

export const deleteUser = async (userId) => {
  try {
    const response = await axios.delete(`${API_URL}/${userId}`, {
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('token') || getToken()}`
      }
    });
    return response.data;
  } catch (error) {
    console.error('Error deleting user:', {
      message: error.message,
      status: error.response?.status,
      data: error.response?.data
    });
    throw error;
  }
};