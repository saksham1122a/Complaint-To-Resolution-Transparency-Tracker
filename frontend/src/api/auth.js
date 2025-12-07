// frontend/src/api/auth.js
// Store token in localStorage
export const setToken = (token) => {
  if (token) {
    localStorage.setItem('token', token);
  } else {
    localStorage.removeItem('token');
  }
};

// Get token from localStorage
export const getToken = () => {
  return localStorage.getItem('token');
};

// Remove token (for logout)
export const removeToken = () => {
  localStorage.removeItem('token');
};