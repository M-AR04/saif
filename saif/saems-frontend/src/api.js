import axios from 'axios';

// Automatically detect base URL: use localhost:5000 locally, and relative path /api in production on Vercel
const getBaseURL = () => {
  if (typeof window !== 'undefined') {
    const hostname = window.location.hostname;
    if (hostname === 'localhost' || hostname === '127.0.0.1') {
      return 'http://localhost:5000/api';
    }
  }
  return '/api';
};

// Create an axios instance with the backend base URL
const API = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || getBaseURL()
});

// Automatically attach the JWT token to every request
API.interceptors.request.use((config) => {
  const token = localStorage.getItem('saems_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default API;
