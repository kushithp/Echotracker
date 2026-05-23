/**
 * EcoTrack - API Engine
 * Standardized client connection layer.
 * Utilizes relative endpoints to run on any port, in any environment,
 * automatically carrying JWT authorization headers from localStorage.
 */

const API_BASE = '/api';

// Core Fetch Proxy
async function apiRequest(endpoint, options = {}) {
  const token = localStorage.getItem('ecotrack_token');
  
  // Set default JSON Content-Type and authorization headers
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {})
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers
  });

  const responseData = await response.json();

  if (!response.ok) {
    throw new Error(responseData.error || 'Something went wrong. Please try again.');
  }

  return responseData;
}

// Global API Services Object
export const API = {
  // Authentication
  auth: {
    signup: async (name, email, password) => {
      const data = await apiRequest('/auth/signup', {
        method: 'POST',
        body: JSON.stringify({ name, email, password })
      });
      // Store credentials locally
      if (data.token) {
        localStorage.setItem('ecotrack_token', data.token);
        localStorage.setItem('ecotrack_user', JSON.stringify(data.user));
      }
      return data;
    },

    login: async (email, password) => {
      const data = await apiRequest('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password })
      });
      if (data.token) {
        localStorage.setItem('ecotrack_token', data.token);
        localStorage.setItem('ecotrack_user', JSON.stringify(data.user));
      }
      return data;
    },

    logout: () => {
      localStorage.removeItem('ecotrack_token');
      localStorage.removeItem('ecotrack_user');
      window.location.href = '/login';
    },

    getToken: () => localStorage.getItem('ecotrack_token'),
    getUser: () => {
      const u = localStorage.getItem('ecotrack_user');
      return u ? JSON.parse(u) : null;
    },
    isAuthenticated: () => {
      return !!localStorage.getItem('ecotrack_token');
    }
  },

  // Emissions
  emissions: {
    save: async (activityDetails) => {
      return await apiRequest('/emissions/save', {
        method: 'POST',
        body: JSON.stringify(activityDetails)
      });
    },

    getHistory: async () => {
      return await apiRequest('/emissions/history', {
        method: 'GET'
      });
    },

    getSummary: async () => {
      return await apiRequest('/emissions/summary', {
        method: 'GET'
      });
    }
  },

  // User details
  user: {
    getProfile: async () => {
      return await apiRequest('/users/profile', {
        method: 'GET'
      });
    }
  }
};

// Global Toast Notification Helper
export function showToast(message, type = 'success') {
  // Check if active toast already exists
  let container = document.getElementById('toast-box');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toast-box';
    container.className = 'toast';
    document.body.appendChild(container);
  }

  container.textContent = message;
  container.className = `toast show toast-${type}`;

  setTimeout(() => {
    container.classList.remove('show');
  }, 3500);
}
