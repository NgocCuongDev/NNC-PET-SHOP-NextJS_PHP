// src/app/(admin)/context/AdminAuthContext.js
"use client";

import { createContext, useState, useContext, useEffect } from 'react';
import { getCurrentAdmin } from '../api/apiAdmin';

const AdminAuthContext = createContext(undefined);

export const AdminAuthProvider = ({ children }) => {
  const [admin, setAdmin] = useState(null);
  const [loading, setLoading] = useState(true);
  const [initialized, setInitialized] = useState(false);

  useEffect(() => {
    const checkAdminAuth = async () => {
      console.log("🔄 Bắt đầu kiểm tra admin auth...");
      
      if (typeof window === 'undefined') {
        setLoading(false);
        setInitialized(true);
        return;
      }

      const adminToken = localStorage.getItem('admin_token');
      const savedAdmin = localStorage.getItem('admin_user');

      console.log("🔍 Token từ localStorage:", adminToken ? 'CÓ' : 'KHÔNG');
      console.log("🔍 Saved admin từ localStorage:", savedAdmin ? 'CÓ' : 'KHÔNG');

      if (adminToken && savedAdmin) {
        try {
          console.log("📡 Đang verify token với backend...");
          const response = await getCurrentAdmin();
          
          if (response.success && response.user && response.user.roles === 'admin') {
            setAdmin(response.user);
            console.log("✅ Admin authenticated thành công");
          } else {
            console.log("❌ User không phải admin");
            await clearAuthData();
          }
        } catch (error) {
          console.error('❌ Lỗi khi verify token:', error);
          await clearAuthData();
        }
      } else {
        console.log("🔓 Không có admin token hoặc saved admin");
        await clearAuthData();
      }

      setLoading(false);
      setInitialized(true);
    };

    checkAdminAuth();
  }, []);

  const clearAuthData = () => {
    if (typeof window !== 'undefined') {
      // 🎯 CHỈ XÓA ADMIN DATA, GIỮ USER DATA
      localStorage.removeItem('admin_token');
      localStorage.removeItem('admin_user');
      console.log('🧹 Đã clear admin auth data');
    }
    setAdmin(null);
  };

  const login = (adminData, token) => {
    console.log("🔑 Đang login admin...");
    if (typeof window !== 'undefined') {
      localStorage.setItem('admin_token', token);
      localStorage.setItem('admin_user', JSON.stringify(adminData));
      console.log('💾 Đã lưu admin token và user data');
    }
    setAdmin(adminData);
  };

  const logout = async () => {
    await clearAuthData();
    console.log("🚪 Đã logout admin");
  };

  const value = {
    admin,
    login,
    logout,
    isAuthenticated: !!admin && admin.roles === 'admin',
    loading,
    initialized
  };

  return (
    <AdminAuthContext.Provider value={value}>
      {children}
    </AdminAuthContext.Provider>
  );
};

export const useAdminAuth = () => {
  const context = useContext(AdminAuthContext);
  if (context === undefined) {
    throw new Error('useAdminAuth must be used within an AdminAuthProvider');
  }
  return context;
};