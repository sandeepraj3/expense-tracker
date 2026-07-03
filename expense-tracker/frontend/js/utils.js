// frontend/js/utils.js

const API_URL = 'http://localhost:5000/api';

// Storage utilities
const storage = {
  getToken: () => localStorage.getItem('token'),
  setToken: (token) => localStorage.setItem('token', token),
  removeToken: () => localStorage.removeItem('token'),
  
  getUser: () => {
    const user = localStorage.getItem('user');
    return user ? JSON.parse(user) : null;
  },
  setUser: (user) => localStorage.setItem('user', JSON.stringify(user)),
  removeUser: () => localStorage.removeItem('user'),
  
  getTheme: () => localStorage.getItem('theme') || 'light',
  setTheme: (theme) => localStorage.setItem('theme', theme),
};

// API request helper
async function apiRequest(endpoint, options = {}) {
  const token = storage.getToken();
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  try {
    const response = await fetch(`${API_URL}${endpoint}`, {
      ...options,
      headers,
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'API request failed');
    }

    return data;
  } catch (error) {
    console.error('API Error:', error.message);
    throw error;
  }
}

// Auth API calls
const authAPI = {
  register: (name, email, password, confirmPassword) =>
    apiRequest('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name, email, password, confirmPassword }),
    }),

  login: (email, password) =>
    apiRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),

  getMe: () => apiRequest('/auth/me'),
};

// Expense API calls
const expenseAPI = {
  getExpenses: (filters = {}) => {
    const params = new URLSearchParams();
    if (filters.startDate) params.append('startDate', filters.startDate);
    if (filters.endDate) params.append('endDate', filters.endDate);
    if (filters.category) params.append('category', filters.category);
    if (filters.page) params.append('page', filters.page);
    if (filters.limit) params.append('limit', filters.limit);
    
    return apiRequest(`/expenses?${params.toString()}`);
  },

  getExpense: (id) => apiRequest(`/expenses/${id}`),

  createExpense: (expense) =>
    apiRequest('/expenses', {
      method: 'POST',
      body: JSON.stringify(expense),
    }),

  updateExpense: (id, expense) =>
    apiRequest(`/expenses/${id}`, {
      method: 'PUT',
      body: JSON.stringify(expense),
    }),

  deleteExpense: (id) =>
    apiRequest(`/expenses/${id}`, {
      method: 'DELETE',
    }),

  getStats: () => apiRequest('/expenses/stats/overview'),
};

// Budget API calls
const budgetAPI = {
  getBudgets: () => apiRequest('/budget'),

  createBudget: (budget) =>
    apiRequest('/budget', {
      method: 'POST',
      body: JSON.stringify(budget),
    }),

  updateBudget: (id, budget) =>
    apiRequest(`/budget/${id}`, {
      method: 'PUT',
      body: JSON.stringify(budget),
    }),

  deleteBudget: (id) =>
    apiRequest(`/budget/${id}`, {
      method: 'DELETE',
    }),
};

// Report API calls
const reportAPI = {
  getMonthlyReport: (month) =>
    apiRequest(`/reports/monthly?month=${month}`),

  getYearlyReport: (year) =>
    apiRequest(`/reports/yearly?year=${year}`),
};

// Export API calls
const exportAPI = {
  exportCSV: (filters = {}) => {
    const params = new URLSearchParams();
    if (filters.startDate) params.append('startDate', filters.startDate);
    if (filters.endDate) params.append('endDate', filters.endDate);
    if (filters.category) params.append('category', filters.category);
    
    window.location.href = `${API_URL}/export/csv?${params.toString()}&token=${storage.getToken()}`;
  },
};

// AI API calls
const aiAPI = {
  suggestCategory: (description) =>
    apiRequest('/ai/suggest-category', {
      method: 'POST',
      body: JSON.stringify({ description }),
    }),

  getInsights: () => apiRequest('/ai/insights'),
};

// Date utilities
const dateUtils = {
  today: () => new Date().toISOString().split('T')[0],
  
  formatDate: (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  },

  formatCurrency: (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  },

  getCurrentMonth: () => new Date().toISOString().slice(0, 7),

  getCurrentYear: () => new Date().getFullYear().toString(),
};

// UI utilities
const uiUtils = {
  showError: (element, message) => {
    if (element) {
      element.textContent = message;
      element.classList.add('show');
      setTimeout(() => element.classList.remove('show'), 5000);
    }
  },

  showSuccess: (element, message) => {
    if (element) {
      element.textContent = message;
      element.classList.add('show');
      setTimeout(() => element.classList.remove('show'), 5000);
    }
  },

  clearError: (element) => {
    if (element) {
      element.textContent = '';
      element.classList.remove('show');
    }
  },

  showLoading: (element) => {
    if (element) element.style.display = 'block';
  },

  hideLoading: (element) => {
    if (element) element.style.display = 'none';
  },

  setTheme: (theme) => {
    if (theme === 'dark') {
      document.body.classList.add('dark-mode');
    } else {
      document.body.classList.remove('dark-mode');
    }
    storage.setTheme(theme);
  },
};

// Initialize theme on page load
document.addEventListener('DOMContentLoaded', () => {
  const theme = storage.getTheme();
  if (theme === 'dark') {
    document.body.classList.add('dark-mode');
  }
});