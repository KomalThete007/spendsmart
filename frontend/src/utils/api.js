import axios from 'axios';

const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'https://spendsmart-backend-a0fd.onrender.com/api',
});

// Attach JWT token to every request automatically
api.interceptors.request.use((config) => {
  const stored = localStorage.getItem('spendsmart_user');
  if (stored) {
    const { token } = JSON.parse(stored);
    if (token) config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auth
export const registerUser = (data) => api.post('/auth/register', data);
export const loginUser    = (data) => api.post('/auth/login', data);
export const updateProfile = (data) => api.put('/auth/profile', data);

// Transactions
export const getTransactions    = (params) => api.get('/transactions', { params });
export const createTransaction  = (data)   => api.post('/transactions', data);
export const updateTransaction  = (id, data) => api.put(`/transactions/${id}`, data);
export const deleteTransaction  = (id)     => api.delete(`/transactions/${id}`);

// Budgets
export const getBudgets    = (month) => api.get('/budgets', { params: { month } });
export const upsertBudget  = (data)  => api.post('/budgets', data);
export const deleteBudget  = (id)    => api.delete(`/budgets/${id}`);

// Reports
export const getMonthlySummary = (month) => api.get('/reports/summary', { params: { month } });
export const getTrend          = ()       => api.get('/reports/trend');

export default api;
