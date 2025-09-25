import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Request interceptor
api.interceptors.request.use(
  (config) => {
    // Add auth token if available
    const token = localStorage.getItem('authToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor
api.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('API Error:', error);
    
    if (error.response) {
      // Server responded with error status
      const message = error.response.data?.message || 'An error occurred';
      return Promise.reject(new Error(message));
    } else if (error.request) {
      // Request made but no response received
      return Promise.reject(new Error('Network error. Please check your connection.'));
    } else {
      // Something else happened
      return Promise.reject(new Error('An unexpected error occurred.'));
    }
  }
);

// Backend conversion APIs
export const pdfApi = {
  toText: (file) => {
    const formData = new FormData();
    formData.append('pdf', file);
    return api.post('/pdf/to-text', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      timeout: 60000
    });
  },
  
  merge: (files) => {
    const formData = new FormData();
    files.forEach(file => formData.append('pdfs', file));
    return api.post('/pdf/merge', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      timeout: 120000
    });
  },
  
  split: (file, startPage, endPage) => {
    const formData = new FormData();
    formData.append('pdf', file);
    formData.append('startPage', startPage);
    formData.append('endPage', endPage);
    return api.post('/pdf/split', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      timeout: 60000
    });
  },
  
  compress: (file, quality = 0.8) => {
    const formData = new FormData();
    formData.append('pdf', file);
    formData.append('quality', quality);
    return api.post('/pdf/compress', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      timeout: 60000
    });
  },
  
  generateSample: () => api.get('/pdf/generate-sample', { timeout: 30000 })
};

// Health check
export const healthCheck = () => api.get('/health');

// Utility functions
export const cancelRequest = (source) => {
  source.cancel('Request cancelled by user');
};

export const createCancelToken = () => {
  return axios.CancelToken.source();
};

export default api;