import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:3001/api';

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle errors
api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error.response?.data || error);
  }
);

// Auth API
export const authAPI = {
  setToken: (token) => {
    api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
  },
  
  removeToken: () => {
    delete api.defaults.headers.common['Authorization'];
  },

  login: async (email, password) => {
    return api.post('/auth/login', { email, password });
  },

  register: async (userData) => {
    return api.post('/auth/register', userData);
  },

  getProfile: async () => {
    return api.get('/auth/profile');
  },

  updatePassword: async (currentPassword, newPassword) => {
    return api.put('/auth/password', { currentPassword, newPassword });
  },

  logout: async () => {
    return api.post('/auth/logout');
  },
};

// Admin API
export const adminAPI = {
  getDashboard: async () => {
    return api.get('/admin/dashboard');
  },

  getUsers: async (params = {}) => {
    return api.get('/admin/users', { params });
  },

  getUser: async (id) => {
    return api.get(`/admin/users/${id}`);
  },

  createUser: async (userData) => {
    return api.post('/admin/users', userData);
  },

  updateUser: async (id, userData) => {
    return api.put(`/admin/users/${id}`, userData);
  },

  deleteUser: async (id) => {
    return api.delete(`/admin/users/${id}`);
  },

  getStores: async (params = {}) => {
    return api.get('/admin/stores', { params });
  },

  getStore: async (id) => {
    return api.get(`/admin/stores/${id}`);
  },

  createStore: async (storeData) => {
    return api.post('/admin/stores', storeData);
  },

  updateStore: async (id, storeData) => {
    return api.put(`/admin/stores/${id}`, storeData);
  },

  deleteStore: async (id) => {
    return api.delete(`/admin/stores/${id}`);
  },
};

// Store API
export const storeAPI = {
  getStores: async (params = {}) => {
    return api.get('/stores', { params });
  },

  getStore: async (id) => {
    return api.get(`/stores/${id}`);
  },

  getUserStoreRatings: async () => {
    return api.get('/stores/user/ratings');
  },

  submitRating: async (storeId, rating) => {
    return api.post(`/stores/${storeId}/rate`, { rating });
  },

  getUserRating: async (storeId) => {
    return api.get(`/stores/${storeId}/user-rating`);
  },

  removeRating: async (storeId) => {
    return api.delete(`/stores/${storeId}/rate`);
  },
};

// Store Owner API
export const storeOwnerAPI = {
  getDashboard: async () => {
    return api.get('/store-owner/dashboard');
  },

  getMyStores: async () => {
    return api.get('/store-owner/my-stores');
  },

  getStoreDetails: async (storeId) => {
    return api.get(`/store-owner/stores/${storeId}`);
  },

  getStoreRaters: async (storeId, params = {}) => {
    return api.get(`/store-owner/stores/${storeId}/raters`, { params });
  },

  getStoreAnalytics: async (storeId) => {
    return api.get(`/store-owner/stores/${storeId}/analytics`);
  },

  exportStoreData: async (storeId) => {
    return api.get(`/store-owner/stores/${storeId}/export`, {
      responseType: 'blob',
    });
  },
};

// Utility functions
export const downloadFile = (blob, filename) => {
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.URL.revokeObjectURL(url);
};

export default api;
