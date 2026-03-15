// src/app/(admin)/page.js
"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAdminAuth } from "./../context/AdminAuthContext";
import { IMAGE_URL } from "../../config";

export default function AdminDashboard() {
  const [dateTime, setDateTime] = useState("");
  const [currentTime, setCurrentTime] = useState("");
  const router = useRouter();
  const { isAuthenticated, loading, admin } = useAdminAuth();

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

  useEffect(() => {
    if (!loading && !isAuthenticated) {
      router.push('/admin/login');
    }
  }, [isAuthenticated, loading, router]);

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      
      // Format date
      const dateOptions = {
        weekday: "long",
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
      };
      
      // Format time
      const timeOptions = {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false
      };

      const formattedDate = now.toLocaleDateString("vi-VN", dateOptions);
      const formattedTime = now.toLocaleTimeString("vi-VN", timeOptions);
      
      setDateTime(formattedDate);
      setCurrentTime(formattedTime);
    };

    updateTime();
    const timer = setInterval(updateTime, 1000);

    return () => clearInterval(timer);
  }, []);

  if (loading || !isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50/30 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center mx-auto mb-4 animate-pulse">
            <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
          </div>
          <p className="text-slate-600 font-medium">Đang tải dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/20 to-indigo-50/10 flex flex-col">
      {/* Header - Fixed */}
      <header className="bg-white/80 backdrop-blur-xl shadow-sm border-b border-slate-200/60 sticky top-0 z-40 flex-shrink-0">
        <div className="flex justify-between items-center px-6 lg:px-8 py-4">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center shadow-lg">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
              </div>
              <div>
                <h1 className="text-2xl font-bold text-slate-800">
                  👋 Xin chào,{" "}
                  <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                    {admin?.name || "Admin"}
                  </span>
                </h1>
                <div className="text-sm text-slate-600 mt-1 flex items-center gap-2">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                  {dateTime}
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-4">
            {/* Time Display */}
            <div className="hidden md:flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-xl shadow-sm">
              <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                <svg className="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div className="text-right">
                <div className="text-sm font-semibold text-slate-800">{currentTime}</div>
                <div className="text-xs text-slate-500">Giờ hiện tại</div>
              </div>
            </div>

            {/* User Avatar */}
            <div className="relative">
              <div className="w-12 h-12 bg-gradient-to-br from-blue-400 to-purple-500 rounded-2xl flex items-center justify-center shadow-lg border-2 border-white">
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
              <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-400 border-2 border-white rounded-full shadow-lg"></div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content - Scrollable Area */}
      <main className="flex-1 overflow-y-auto p-6 space-y-6">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            {
              title: "Doanh thu hôm nay",
              value: "12.500.000₫",
              change: "+12.5%",
              icon: (
                <div className="w-12 h-12 bg-gradient-to-br from-emerald-500 to-green-500 rounded-2xl flex items-center justify-center shadow-lg">
                  <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
                  </svg>
                </div>
              ),
              color: "text-emerald-600",
              bg: "from-emerald-50 to-white border-emerald-100"
            },
            {
              title: "Đơn hàng mới",
              value: "35",
              change: "+8.2%",
              icon: (
                <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-2xl flex items-center justify-center shadow-lg">
                  <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                  </svg>
                </div>
              ),
              color: "text-blue-600",
              bg: "from-blue-50 to-white border-blue-100"
            },
            {
              title: "Khách hàng",
              value: "1.280",
              change: "+5.7%",
              icon: (
                <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-violet-500 rounded-2xl flex items-center justify-center shadow-lg">
                  <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                  </svg>
                </div>
              ),
              color: "text-purple-600",
              bg: "from-purple-50 to-white border-purple-100"
            },
            {
              title: "Sản phẩm tồn",
              value: "1.450",
              change: "-2.1%",
              icon: (
                <div className="w-12 h-12 bg-gradient-to-br from-amber-500 to-orange-500 rounded-2xl flex items-center justify-center shadow-lg">
                  <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                  </svg>
                </div>
              ),
              color: "text-amber-600",
              bg: "from-amber-50 to-white border-amber-100"
            },
          ].map((card, index) => (
            <div
              key={index}
              className={`bg-gradient-to-br ${card.bg} p-6 rounded-3xl shadow-lg border hover:shadow-xl hover:scale-105 transition-all duration-300`}
            >
              <div className="flex items-center justify-between mb-4">
                {card.icon}
                <span className={`text-sm font-semibold ${card.change.startsWith('+') ? 'text-green-600' : 'text-red-600'} bg-white px-2 py-1 rounded-full shadow-sm`}>
                  {card.change}
                </span>
              </div>
              <h3 className="text-slate-600 text-sm font-medium mb-2">{card.title}</h3>
              <p className={`text-2xl font-bold ${card.color}`}>{card.value}</p>
            </div>
          ))}
        </div>

        {/* Charts & Recent Orders */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Revenue Chart */}
          <div className="bg-white/80 backdrop-blur-md rounded-3xl shadow-xl border border-slate-200/60 p-6 hover:shadow-2xl transition-all duration-500">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-semibold text-slate-800 flex items-center gap-2">
                <div className="w-8 h-8 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-lg flex items-center justify-center">
                  <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                  </svg>
                </div>
                Biểu đồ doanh thu (7 ngày)
              </h2>
              <div className="flex items-center gap-2 text-sm text-slate-600">
                <div className="flex items-center gap-1">
                  <div className="w-3 h-3 bg-gradient-to-t from-indigo-400 to-indigo-600 rounded"></div>
                  <span>Doanh thu</span>
                </div>
              </div>
            </div>
            <div className="h-64 bg-gradient-to-br from-indigo-50 to-purple-50 rounded-2xl p-4 flex items-end justify-between">
              {[
                { day: "T2", value: 80, revenue: "8M" },
                { day: "T3", value: 120, revenue: "12M" },
                { day: "T4", value: 70, revenue: "7M" },
                { day: "T5", value: 150, revenue: "15M" },
                { day: "T6", value: 110, revenue: "11M" },
                { day: "T7", value: 90, revenue: "9M" },
                { day: "CN", value: 130, revenue: "13M" },
              ].map((item, i) => (
                <div key={i} className="flex flex-col items-center flex-1 mx-1">
                  <div className="relative group">
                    <div
                      className="w-full rounded-t-2xl bg-gradient-to-t from-indigo-400 to-indigo-600 hover:from-indigo-300 hover:to-indigo-500 transition-all duration-300 cursor-pointer shadow-lg"
                      style={{ height: `${item.value}px` }}
                    >
                      <div className="absolute -top-8 left-1/2 transform -translate-x-1/2 bg-slate-800 text-white text-xs px-2 py-1 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300 whitespace-nowrap">
                        {item.revenue}
                      </div>
                    </div>
                  </div>
                  <span className="text-xs text-slate-600 mt-2 font-medium">{item.day}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Recent Orders */}
          <div className="bg-white/80 backdrop-blur-md rounded-3xl shadow-xl border border-slate-200/60 p-6 hover:shadow-2xl transition-all duration-500">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-semibold text-slate-800 flex items-center gap-2">
                <div className="w-8 h-8 bg-gradient-to-br from-green-500 to-emerald-600 rounded-lg flex items-center justify-center">
                  <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                  </svg>
                </div>
                Đơn hàng gần nhất
              </h2>
              <button className="text-sm text-blue-600 hover:text-blue-700 font-medium flex items-center gap-1">
                Xem tất cả
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </button>
            </div>
            <div className="space-y-3">
              {[
                { id: "#DH001", name: "Nguyễn Văn A", total: "1.200.000₫", status: "completed", time: "10:30 AM" },
                { id: "#DH002", name: "Trần Thị B", total: "850.000₫", status: "processing", time: "09:15 AM" },
                { id: "#DH003", name: "Lê Văn C", total: "3.100.000₫", status: "completed", time: "08:45 AM" },
                { id: "#DH004", name: "Phạm Thị D", total: "650.000₫", status: "pending", time: "08:20 AM" },
                { id: "#DH005", name: "Hoàng Văn E", total: "2.300.000₫", status: "completed", time: "07:55 AM" },
              ].map((order, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between p-4 bg-slate-50/50 rounded-2xl hover:bg-slate-100/50 transition-colors duration-200 border border-slate-200/40"
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-3 h-3 rounded-full ${
                      order.status === 'completed' ? 'bg-green-500' : 
                      order.status === 'processing' ? 'bg-blue-500' : 'bg-amber-500'
                    }`}></div>
                    <div>
                      <div className="font-medium text-slate-800">{order.id}</div>
                      <div className="text-sm text-slate-600">{order.name}</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-semibold text-slate-800">{order.total}</div>
                    <div className="text-xs text-slate-500">{order.time}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Top Products */}
        <div className="bg-white/80 backdrop-blur-md rounded-3xl shadow-xl border border-slate-200/60 p-6 hover:shadow-2xl transition-all duration-500">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-semibold text-slate-800 flex items-center gap-2">
              <div className="w-8 h-8 bg-gradient-to-br from-red-500 to-pink-600 rounded-lg flex items-center justify-center">
                <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                </svg>
              </div>
              Top sản phẩm bán chạy
            </h2>
            <button className="text-sm text-blue-600 hover:text-blue-700 font-medium flex items-center gap-1">
              Xem báo cáo
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-200">
                  <th className="text-left py-4 px-4 text-slate-600 font-semibold">Sản phẩm</th>
                  <th className="text-center py-4 px-4 text-slate-600 font-semibold">Đã bán</th>
                  <th className="text-center py-4 px-4 text-slate-600 font-semibold">Tồn kho</th>
                  <th className="text-right py-4 px-4 text-slate-600 font-semibold">Doanh thu</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/60">
                {[
                  ["Áo thun nam cotton", 320, 45, "64.000.000₫"],
                  ["Giày sneaker nữ", 275, 62, "82.500.000₫"],
                  ["Túi xách thời trang", 210, 37, "52.500.000₫"],
                  ["Đồng hồ đeo tay", 185, 28, "92.500.000₫"],
                  ["Balo du lịch", 150, 41, "45.000.000₫"],
                ].map(([name, sold, stock, revenue], i) => (
                  <tr key={i} className="hover:bg-slate-50/50 transition-colors duration-200">
                    <td className="py-4 px-4">
                      <div className="font-medium text-slate-800">{name}</div>
                      <div className="text-xs text-slate-500 mt-1">SKU: SP{1000 + i}</div>
                    </td>
                    <td className="py-4 px-4 text-center">
                      <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                        {sold} sản phẩm
                      </span>
                    </td>
                    <td className="py-4 px-4 text-center">
                      <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${
                        stock < 50 ? 'bg-amber-100 text-amber-800' : 'bg-blue-100 text-blue-800'
                      }`}>
                        {stock} tồn kho
                      </span>
                    </td>
                    <td className="py-4 px-4 text-right font-semibold text-slate-800">{revenue}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Additional Content to Test Scroll */}
        <div className="bg-white/80 backdrop-blur-md rounded-3xl shadow-xl border border-slate-200/60 p-6">
          <h2 className="text-lg font-semibold text-slate-800 mb-4">Hoạt động gần đây</h2>
          <div className="space-y-3">
            {[
              { action: "Đã thêm sản phẩm mới", user: "Nguyễn Văn A", time: "2 phút trước" },
              { action: "Cập nhật đơn hàng #DH001", user: "Trần Thị B", time: "5 phút trước" },
              { action: "Đăng bài viết mới", user: "Lê Văn C", time: "10 phút trước" },
              { action: "Nhập kho sản phẩm", user: "Phạm Thị D", time: "15 phút trước" },
              { action: "Cập nhật thông tin khách hàng", user: "Hoàng Văn E", time: "20 phút trước" },
            ].map((activity, index) => (
              <div key={index} className="flex items-center justify-between p-3 bg-slate-50/50 rounded-xl">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                    <svg className="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                  </div>
                  <div>
                    <div className="text-sm font-medium text-slate-800">{activity.action}</div>
                    <div className="text-xs text-slate-500">bởi {activity.user}</div>
                  </div>
                </div>
                <div className="text-xs text-slate-500">{activity.time}</div>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}