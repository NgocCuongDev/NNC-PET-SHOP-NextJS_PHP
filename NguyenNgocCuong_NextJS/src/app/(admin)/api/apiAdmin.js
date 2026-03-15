// src/app/(admin)/api/apiAdmin.js
import axios from "axios";

// 🎯 TẠO API INSTANCE RIÊNG CHO ADMIN
const adminApi = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api',
});

// Interceptor cho admin - CHỈ DÙNG ADMIN TOKEN
adminApi.interceptors.request.use(
  (config) => {
    console.log(`🔄 Admin API - Making ${config.method?.toUpperCase()} request to: ${config.url}`);
    
    if (typeof window !== 'undefined') {
      // 🎯 QUAN TRỌNG: CHỈ LẤY admin_token, KHÔNG lấy auth_token
      const token = localStorage.getItem('admin_token');
      console.log('🔑 Admin token sẽ gửi:', token);
      
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
        console.log('✅ Admin token attached to request');
      } else {
        console.log('❌ Không tìm thấy admin_token trong localStorage');
      }
    }
    
    return config;
  },
  (error) => {
    console.error('❌ Admin API request error:', error);
    return Promise.reject(error);
  }
);

// Response interceptor cho admin
adminApi.interceptors.response.use(
  (response) => {
    console.log(`✅ Admin API response: ${response.status}`);
    return response;
  },
  (error) => {
    console.error('❌ Admin API response error:', {
      message: error.message,
      status: error.response?.status,
      data: error.response?.data
    });
    
    // 🎯 CHỈ XÓA ADMIN TOKEN KHI CÓ LỖI 401
    if (error.response?.status === 401 && typeof window !== 'undefined') {
      console.log('🗑️ Xóa admin token do lỗi 401');
      localStorage.removeItem('admin_token');
      localStorage.removeItem('admin_user');
      // KHÔNG xóa auth_token (cho user thường)
    }
    
    return Promise.reject(error);
  }
);

// Đăng nhập admin - THÊM CLEAR TOKEN CŨ
export const loginAdmin = async (identifier, password) => {
  try {
    console.log('🔐 Admin attempting login for:', identifier);
    
    // 🎯 XÓA TOKEN CŨ TRƯỚC KHI ĐĂNG NHẬP MỚI
    if (typeof window !== 'undefined') {
      localStorage.removeItem('admin_token');
      localStorage.removeItem('admin_user');
    }
    
    const res = await adminApi.post("login", { 
      identifier, 
      password 
    });
    
    console.log('📨 Login response:', res.data);
    
    // 🎯 KIỂM TRA ROLE ADMIN
    if (res.data.user.roles !== 'admin') {
      throw new Error('Bạn không có quyền truy cập khu vực admin');
    }
    
    console.log('✅ Admin login successful');
    return res.data;
    
  } catch (err) {
    console.error('❌ Admin login failed:', err);
    
    if (err.response?.data) {
      throw err.response.data;
    }
    
    throw err;
  }
};

// Lấy thông tin admin hiện tại - THÊM DEBUG
export const getCurrentAdmin = async () => {
  try {
    console.log("🔍 getCurrentAdmin - Bắt đầu gọi API...");
    
    const token = localStorage.getItem('admin_token');
    console.log("🔑 Token từ localStorage:", token);
    
    const res = await adminApi.get("user/current");
    
    console.log("✅ getCurrentAdmin - Response thành công:", res.data);
    return res.data;
  } catch (err) {
    console.error("❌ getCurrentAdmin - Lỗi chi tiết:", {
      message: err.message,
      status: err.response?.status,
      data: err.response?.data
    });
    
    throw err;
  }
};

// Đăng xuất admin
export const logoutAdmin = async () => {
  try {
    const res = await adminApi.post("logout");
    return res.data;
  } catch (err) {
    console.error("❌ logoutAdmin error:", err.response?.data || err.message);
    throw err;
  }
};

// Các API quản lý user (giữ nguyên)
export const getUsers = async (params = {}) => {
  try {
    const res = await adminApi.get("user", { params });
    return res.data;
  } catch (err) {
    console.error("❌ getUsers error:", err.response?.data || err.message);
    throw err;
  }
};

export const createUser = async (userData) => {
  try {
    const res = await adminApi.post("user", userData);
    return res.data;
  } catch (err) {
    console.error("❌ createUser:", err.response?.data || err.message);
    throw err;
  }
};

export const updateUser = async (id, userData) => {
  try {
    const res = await adminApi.put(`user/${id}`, userData);
    return res.data;
  } catch (err) {
    console.error("❌ Lỗi updateUser:", err.response?.data || err.message);
    throw err;
  }
};

export const deleteUser = async (id) => {
  try {
    const res = await adminApi.delete(`user/${id}`);
    return res.data;
  } catch (err) {
    console.error("❌ Lỗi deleteUser:", err.response?.data || err.message);
    throw err;
  }
};