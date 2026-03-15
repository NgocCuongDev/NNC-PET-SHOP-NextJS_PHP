// src/app/(admin-area)/_components/AdminProtectedRoute.js
"use client";
import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useAdminAuth } from "../context/AdminAuthContext";

export default function AdminProtectedRoute({ children }) {
  const { isAuthenticated, loading, initialized } = useAdminAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [isRedirecting, setIsRedirecting] = useState(false);

  useEffect(() => {
    // Chỉ redirect khi đã initialized và không trong trạng thái loading
    if (initialized && !loading && !isAuthenticated && !isRedirecting) {
      // Chỉ redirect nếu đang ở route admin mà không phải trang login
      if (pathname.startsWith('/admin') && pathname !== '/admin/login') {
        console.log("🚫 Admin not authenticated, redirecting to login");
        setIsRedirecting(true);
        router.push("/admin/login");
      }
    }
  }, [isAuthenticated, loading, initialized, router, pathname, isRedirecting]);

  // 🎯 QUAN TRỌNG: Hiển thị loading trong khi check auth
  if (loading || !initialized) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Đang kiểm tra quyền truy cập...</p>
        </div>
      </div>
    );
  }

  // 🎯 QUAN TRỌNG: Cho phép truy cập trang login khi chưa authenticated
  if (!isAuthenticated && pathname !== '/admin/login') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Đang chuyển hướng đến trang đăng nhập...</p>
        </div>
      </div>
    );
  }

  return children;
}