// src/app/(admin)/api/adminConfig.js
import axios from "axios";

const adminApi = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api',
  headers: {
    'Accept': 'application/json',
    'Content-Type': 'application/json',
  },
});

// Request interceptor - tự động thêm token
adminApi.interceptors.request.use(
  (config) => {
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('admin_token');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
        console.log('🔑 Admin token attached to request');
      }
    }
    return config;
  },
  (error) => {
    console.error('❌ Admin API request error:', error);
    return Promise.reject(error);
  }
);

// Response interceptor - xử lý lỗi 401
adminApi.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    console.error('❌ Admin API response error:', error.response?.data || error.message);
    
    if (error.response?.status === 401 && typeof window !== 'undefined') {
      console.log('🗑️ Xóa admin token do lỗi 401');
      localStorage.removeItem('admin_token');
      localStorage.removeItem('admin_user');
      window.location.href = '/admin/login';
    }
    
    return Promise.reject(error);
  }
);

export default adminApi;