// src/app/(admin)/layout.js
"use client";
import { Toaster } from "react-hot-toast";
import { AdminAuthProvider } from "../context/AdminAuthContext";
import AdminProtectedRoute from "../_components/AdminProtectedRoute";
import AdminLayoutContent from "../_components/AdminLayoutContent";

export default function AdminLayout({ children }) {
  return (
    <AdminAuthProvider>
      <AdminProtectedRoute>
        {/* 🎯 XÓA HTML và BODY tags - chỉ giữ content */}
        <AdminLayoutContent>{children}</AdminLayoutContent>
        <Toaster position="top-right" />
      </AdminProtectedRoute>
    </AdminAuthProvider>
  );
}