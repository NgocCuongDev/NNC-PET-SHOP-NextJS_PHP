// src/app/(admin)/components/AdminLayoutContent.js
"use client";
import Link from "next/link";
import { useAdminAuth } from "../context/AdminAuthContext";
import { IMAGE_URL } from "../../config";
import { useState } from "react";

export default function AdminLayoutContent({ children }) {
  const { admin, logout } = useAdminAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = async () => {
    try {
      await logout();
      window.location.href = "/admin/login";
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  // Hàm xử lý hiển thị avatar
  const getAvatarUrl = (avatarPath) => {
    if (!avatarPath) return "/images/logo/image_infor.png";
    
    if (avatarPath.startsWith('http')) {
      return avatarPath;
    }
    
    if (avatarPath.startsWith('/')) {
      return `${IMAGE_URL}${avatarPath.substring(1)}`;
    }
    
    return `${IMAGE_URL}${avatarPath}`;
  };

  // Icons đẹp cho menu - Sử dụng Lucide React Icons hoặc SVG
  const MenuIcons = {
    dashboard: (
      <div className="w-6 h-6 bg-gradient-to-br from-purple-500 to-pink-500 rounded-lg flex items-center justify-center">
        <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2H5a2 2 0 00-2-2z" />
        </svg>
      </div>
    ),
    banner: (
      <div className="w-6 h-6 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-lg flex items-center justify-center">
        <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
      </div>
    ),
    category: (
      <div className="w-6 h-6 bg-gradient-to-br from-green-500 to-emerald-500 rounded-lg flex items-center justify-center">
        <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
        </svg>
      </div>
    ),
    product: (
      <div className="w-6 h-6 bg-gradient-to-br from-orange-500 to-red-500 rounded-lg flex items-center justify-center">
        <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
        </svg>
      </div>
    ),
    warehouse: (
      <div className="w-6 h-6 bg-gradient-to-br from-yellow-500 to-amber-500 rounded-lg flex items-center justify-center">
        <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
        </svg>
      </div>
    ),
    sale: (
      <div className="w-6 h-6 bg-gradient-to-br from-pink-500 to-rose-500 rounded-lg flex items-center justify-center">
        <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 14l6-6m-5.5.5h.01m4.99 5h.01M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16l3.5-2 3.5 2 3.5-2 3.5 2z" />
        </svg>
      </div>
    ),
    order: (
      <div className="w-6 h-6 bg-gradient-to-br from-indigo-500 to-purple-500 rounded-lg flex items-center justify-center">
        <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
        </svg>
      </div>
    ),
    post: (
      <div className="w-6 h-6 bg-gradient-to-br from-blue-400 to-blue-600 rounded-lg flex items-center justify-center">
        <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
        </svg>
      </div>
    ),
    topic: (
      <div className="w-6 h-6 bg-gradient-to-br from-teal-400 to-teal-600 rounded-lg flex items-center justify-center">
        <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
        </svg>
      </div>
    ),
    menu: (
      <div className="w-6 h-6 bg-gradient-to-br from-gray-500 to-gray-700 rounded-lg flex items-center justify-center">
        <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
        </svg>
      </div>
    ),
    contact: (
      <div className="w-6 h-6 bg-gradient-to-br from-cyan-400 to-cyan-600 rounded-lg flex items-center justify-center">
        <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
        </svg>
      </div>
    ),
    user: (
      <div className="w-6 h-6 bg-gradient-to-br from-violet-400 to-violet-600 rounded-lg flex items-center justify-center">
        <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
        </svg>
      </div>
    ),
    setting: (
      <div className="w-6 h-6 bg-gradient-to-br from-slate-400 to-slate-600 rounded-lg flex items-center justify-center">
        <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
      </div>
    )
  };

  return (
    <div className="flex min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/20">
      {/* Mobile Overlay */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar - Với icons đẹp mắt */}
      <aside className={`
        fixed lg:static inset-y-0 left-0 z-50
        w-80 bg-white/95 backdrop-blur-xl shadow-2xl
        transform transition-transform duration-300 ease-in-out
        flex flex-col border-r border-slate-200/60
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}>
        {/* Logo Section với icon đẹp */}
        <div className="flex items-center justify-between h-24 px-6 border-b border-slate-100 bg-gradient-to-r from-white to-blue-50/50">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-gradient-to-br from-blue-500 via-purple-500 to-pink-500 rounded-2xl flex items-center justify-center shadow-lg">
              <div className="w-8 h-8 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur-sm">
                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
                </svg>
              </div>
            </div>
            <div>
              <div className="text-xl font-bold bg-gradient-to-r from-slate-800 to-slate-600 bg-clip-text text-transparent">
                NNC Admin
              </div>
              <div className="text-xs text-slate-500 flex items-center gap-1">
                <span className="w-2 h-2 bg-green-400 rounded-full"></span>
                System Online
              </div>
            </div>
          </div>
          
          {/* Close button mobile */}
          <button 
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden p-2 hover:bg-slate-100 rounded-xl transition-colors"
          >
            <svg className="w-5 h-5 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* User Info Card với avatar đẹp */}
        <div className="px-6 py-6 border-b border-slate-100">
          <div className="bg-gradient-to-r from-white to-blue-50 rounded-2xl p-4 border border-blue-100/60 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-center gap-3">
              <div className="relative">
                <div className="w-16 h-16 bg-gradient-to-br from-blue-400 to-purple-500 rounded-2xl flex items-center justify-center shadow-lg border-2 border-white">
                  {admin?.avatar ? (
                    <img
                      src={getAvatarUrl(admin.avatar)}
                      alt="Admin Avatar"
                      className="w-full h-full rounded-2xl object-cover"
                      onError={(e) => {
                        e.target.src = "/images/logo/image_infor.png";
                      }}
                    />
                  ) : (
                    <span className="text-white font-bold text-lg">
                      {admin?.name?.charAt(0)?.toUpperCase() || 'A'}
                    </span>
                  )}
                </div>
                <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-green-400 border-2 border-white rounded-full flex items-center justify-center shadow-lg">
                  <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-slate-800 truncate text-base">
                  {admin?.name || "Administrator"}
                </p>
                <p className="text-sm text-slate-600 truncate mt-1">
                  {admin?.email || "admin@system.com"}
                </p>
                <div className="flex items-center gap-2 mt-2">
                  <span className="inline-block px-3 py-1 bg-gradient-to-r from-blue-500 to-purple-500 text-white text-xs font-medium rounded-full capitalize shadow-sm">
                    {admin?.roles === 'admin' ? 'Super Admin' : 'Manager'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Navigation Menu với icons đẹp */}
        <nav className="flex-1 px-4 py-6 overflow-y-auto">
          <div className="space-y-2">
            <div className="px-3 mb-4">
              <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3 flex items-center gap-2">
                <div className="w-1 h-1 bg-slate-400 rounded-full"></div>
                Main Navigation
              </div>
            </div>
            
            {[
              { href: "/admin", icon: "dashboard", label: "Dashboard", badge: null },
              { href: "/admin/banner", icon: "banner", label: "Banner", badge: "2" },
              { href: "/admin/category", icon: "category", label: "Danh Mục", badge: null },
              { href: "/admin/product", icon: "product", label: "Sản Phẩm", badge: "12" },
              { href: "/admin/product-store", icon: "warehouse", label: "Kho Hàng", badge: "3" },
              { href: "/admin/product-sale", icon: "sale", label: "Khuyến Mãi", badge: "5" },
              { href: "/admin/order", icon: "order", label: "Đặt Hàng", badge: "8" },
            ].map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="flex items-center justify-between gap-3 text-slate-700 hover:bg-blue-50/80 hover:text-blue-700 rounded-xl px-4 py-3 transition-all duration-300 group border border-transparent hover:border-blue-200/60 hover:shadow-sm"
              >
                <div className="flex items-center gap-3">
                  {MenuIcons[item.icon]}
                  <span className="font-medium text-sm group-hover:font-semibold">{item.label}</span>
                </div>
                {item.badge && (
                  <span className="bg-blue-500 text-white text-xs px-2 py-1 rounded-full min-w-6 text-center font-medium shadow-sm">
                    {item.badge}
                  </span>
                )}
              </Link>
            ))}

            <div className="px-3 mt-8 mb-4">
              <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3 flex items-center gap-2">
                <div className="w-1 h-1 bg-slate-400 rounded-full"></div>
                Content Management
              </div>
            </div>

            {[
              { href: "/admin/post", icon: "post", label: "Bài Viết", badge: null },
              { href: "/admin/topic", icon: "topic", label: "Chủ Đề", badge: null },
              { href: "/admin/menu", icon: "menu", label: "Menu", badge: null },
              { href: "/admin/contact", icon: "contact", label: "Liên Hệ", badge: "4" },
              { href: "/admin/user", icon: "user", label: "Người Dùng", badge: null },
              { href: "/admin/setting", icon: "setting", label: "Cài Đặt", badge: null },
            ].map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="flex items-center justify-between gap-3 text-slate-700 hover:bg-slate-50/80 hover:text-slate-900 rounded-xl px-4 py-3 transition-all duration-300 group border border-transparent hover:border-slate-200 hover:shadow-sm"
              >
                <div className="flex items-center gap-3">
                  {MenuIcons[item.icon]}
                  <span className="font-medium text-sm group-hover:font-semibold">{item.label}</span>
                </div>
                {item.badge && (
                  <span className="bg-slate-500 text-white text-xs px-2 py-1 rounded-full min-w-6 text-center font-medium shadow-sm">
                    {item.badge}
                  </span>
                )}
              </Link>
            ))}
          </div>
        </nav>

        {/* Footer Section với icon */}
        <div className="p-6 border-t border-slate-100 bg-white/50">
          <div className="bg-gradient-to-r from-slate-50 to-slate-100/50 rounded-2xl p-4 text-center border border-slate-200/40 hover:shadow-sm transition-shadow">
            <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center mx-auto mb-3 shadow-md">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <p className="text-sm font-medium text-slate-700 mb-1">NNC Admin Pro</p>
            <p className="text-xs text-slate-500">Version 2.1.0</p>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col min-h-screen lg:ml-0 overflow-hidden">
        {/* Header với icons đẹp */}
        <header className="bg-white/80 backdrop-blur-xl shadow-sm border-b border-slate-200/60 sticky top-0 z-40">
          <div className="flex justify-between items-center px-6 lg:px-8 py-4">
            {/* Left Section */}
            <div className="flex items-center gap-4">
              {/* Mobile Menu Button với icon */}
              <button 
                onClick={() => setSidebarOpen(true)}
                className="lg:hidden p-2 hover:bg-slate-100 rounded-xl transition-colors"
              >
                <svg className="w-5 h-5 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              </button>

              {/* Breadcrumb & Welcome với icon */}
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-500 rounded-xl flex items-center justify-center shadow-sm">
                  <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                  </svg>
                </div>
                <div>
                  {/* SỬA LỖI Ở ĐÂY: Thay đổi từ split(' ')[0] thành hiển thị full name */}
                  <div className="text-2xl font-bold text-slate-800">
                    👋 Xin chào, <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                      {admin?.name || "Admin"}
                    </span>
                  </div>
                  <div className="text-sm text-slate-600 mt-1 flex items-center gap-2">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    {new Date().toLocaleDateString('vi-VI', { 
                      weekday: 'long', 
                      year: 'numeric', 
                      month: 'long', 
                      day: 'numeric' 
                    })}
                  </div>
                </div>
              </div>
            </div>

            {/* Right Section - User Actions với icons đẹp */}
            <div className="flex items-center gap-4">
              {/* Quick Actions */}
              <div className="hidden md:flex items-center gap-2">
                <button className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-xl hover:border-blue-300 hover:bg-blue-50/50 transition-colors group shadow-sm">
                  <div className="w-5 h-5 bg-blue-500 rounded-lg flex items-center justify-center">
                    <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                    </svg>
                  </div>
                  <span className="text-sm font-medium text-slate-700 group-hover:text-blue-600">Tạo mới</span>
                </button>
              </div>

              {/* Notifications & Messages với icons */}
              <div className="flex items-center gap-2">
                <button className="relative p-3 text-slate-600 hover:text-slate-800 hover:bg-slate-100 rounded-xl transition-colors group">
                  <div className="w-6 h-6 bg-orange-100 rounded-lg flex items-center justify-center group-hover:bg-orange-200 transition-colors">
                    <svg className="w-4 h-4 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-5 5v-5zM4.857 4h14.286c.473 0 .857.384.857.857v10.286a.857.857 0 01-.857.857H4.857A.857.857 0 014 15.143V4.857C4 4.384 4.384 4 4.857 4z" />
                    </svg>
                  </div>
                  <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center font-medium shadow-lg">
                    3
                  </span>
                </button>

                <button className="relative p-3 text-slate-600 hover:text-slate-800 hover:bg-slate-100 rounded-xl transition-colors group">
                  <div className="w-6 h-6 bg-blue-100 rounded-lg flex items-center justify-center group-hover:bg-blue-200 transition-colors">
                    <svg className="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                    </svg>
                  </div>
                  <span className="absolute -top-1 -right-1 w-5 h-5 bg-blue-500 text-white text-xs rounded-full flex items-center justify-center font-medium shadow-lg">
                    5
                  </span>
                </button>
              </div>

              {/* User Profile Dropdown với icons */}
              <div className="relative group">
                <button className="flex items-center gap-3 p-2 rounded-xl hover:bg-slate-100 transition-colors duration-300 shadow-sm">
                  <div className="text-right hidden sm:block">
                    {/* SỬA LỖI Ở ĐÂY: Hiển thị full name thay vì chỉ first name */}
                    <p className="text-sm font-semibold text-slate-800">{admin?.name || "Admin"}</p>
                    <p className="text-xs text-slate-500">{admin?.roles === 'admin' ? 'Administrator' : 'User'}</p>
                  </div>
                  <div className="relative">
                    <div className="w-12 h-12 bg-gradient-to-br from-blue-400 to-purple-500 rounded-2xl flex items-center justify-center shadow-md border-2 border-white">
                      {admin?.avatar ? (
                        <img
                          src={getAvatarUrl(admin.avatar)}
                          alt="Profile"
                          className="w-full h-full rounded-2xl object-cover"
                          onError={(e) => {
                            e.target.src = "/images/logo/image_infor.png";
                          }}
                        />
                      ) : (
                        <span className="text-white font-bold text-lg">
                          {admin?.name?.charAt(0)?.toUpperCase() || 'A'}
                        </span>
                      )}
                    </div>
                    <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-400 border-2 border-white rounded-full shadow-lg"></div>
                  </div>
                </button>

                {/* Dropdown Menu với icons */}
                <div className="absolute right-0 top-full mt-2 w-72 bg-white/95 backdrop-blur-xl shadow-2xl rounded-2xl border border-slate-200/60 opacity-0 invisible group-hover:opacity-100 group-hover:visible scale-95 group-hover:scale-100 transition-all duration-300 origin-top-right z-50">
                  {/* User Info */}
                  <div className="p-5 border-b border-slate-100">
                    <div className="flex items-center gap-4">
                      <div className="w-16 h-16 bg-gradient-to-br from-blue-400 to-purple-500 rounded-2xl flex items-center justify-center shadow-md border-2 border-white">
                        {admin?.avatar ? (
                          <img
                            src={getAvatarUrl(admin.avatar)}
                            alt="Profile"
                            className="w-full h-full rounded-2xl object-cover"
                            onError={(e) => {
                              e.target.src = "/images/logo/image_infor.png";
                            }}
                          />
                        ) : (
                          <span className="text-white font-bold text-xl">
                            {admin?.name?.charAt(0)?.toUpperCase() || 'A'}
                          </span>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        {/* SỬA LỖI Ở ĐÂY: Hiển thị full name */}
                        <p className="font-semibold text-slate-800 text-base truncate">{admin?.name || "Admin"}</p>
                        <p className="text-sm text-slate-600 truncate mt-1">{admin?.email || "admin@example.com"}</p>
                        <div className="flex items-center gap-2 mt-2">
                          <span className="inline-block px-3 py-1 bg-gradient-to-r from-blue-500 to-purple-500 text-white text-xs font-medium rounded-full capitalize shadow-sm">
                            {admin?.roles === 'admin' ? 'Super Admin' : 'Manager'}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Menu Links với icons */}
                  <div className="p-2">
                    <Link href="/admin/profile" className="flex items-center gap-3 px-4 py-3 text-slate-700 hover:bg-blue-50 rounded-xl transition-colors group">
                      <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center group-hover:bg-blue-200 transition-colors">
                        <svg className="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                        </svg>
                      </div>
                      <span>Hồ sơ cá nhân</span>
                    </Link>
                    <Link href="/admin/settings" className="flex items-center gap-3 px-4 py-3 text-slate-700 hover:bg-slate-50 rounded-xl transition-colors group">
                      <div className="w-8 h-8 bg-slate-100 rounded-lg flex items-center justify-center group-hover:bg-slate-200 transition-colors">
                        <svg className="w-4 h-4 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                        </svg>
                      </div>
                      <span>Cài đặt hệ thống</span>
                    </Link>
                    <div className="border-t border-slate-100 mt-2 pt-2">
                      <button onClick={handleLogout} className="flex items-center gap-3 w-full px-4 py-3 text-red-600 hover:bg-red-50 rounded-xl transition-colors group">
                        <div className="w-8 h-8 bg-red-100 rounded-lg flex items-center justify-center group-hover:bg-red-200 transition-colors">
                          <svg className="w-4 h-4 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                          </svg>
                        </div>
                        <span>Đăng xuất</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </header>
        
        {/* Main Content */}
        <div className="flex-1 p-6 lg:p-8 bg-transparent overflow-y-auto">
          <div className="bg-white/80 backdrop-blur-md shadow-xl rounded-3xl p-8 border border-slate-200/40 hover:shadow-2xl transition-all duration-500">
            {children}
          </div>
        </div>
      </main>
    </div>
  );
}