"use client";

import { useEffect, useState, useMemo, useCallback } from "react";
import { getUsers, deleteUser } from "../../api/apiUser";
import { 
  Search, 
  UserPlus, 
  Edit, 
  Trash2, 
  ChevronLeft, 
  ChevronRight,
  Filter,
  Download,
  RefreshCw,
  Shield,
  ShieldOff,
  Mail,
  Phone,
  MapPin,
  Users,
  UserCheck,
  UserX
} from "lucide-react";
import { IMAGE_URL } from "../../../config";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter, usePathname } from "next/navigation";

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [role, setRole] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [meta, setMeta] = useState({ 
    current_page: 1, 
    last_page: 1,
    total: 0
  });
  const [stats, setStats] = useState({
    total: 0,
    active: 0,
    admin: 0,
    inactive: 0
  });
  const [selectedUsers, setSelectedUsers] = useState(new Set());
  const [bulkAction, setBulkAction] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const router = useRouter();
  const pathName = usePathname();

  // Fetch users với useCallback để tránh re-render không cần thiết
  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getUsers({ page, search, role, status });
      if (res) {
        setUsers(res.data);
        setMeta({
          current_page: res.current_page,
          last_page: res.last_page,
          total: res.total || 0
        });

        // Tính toán thống kê từ dữ liệu hiện tại
        calculateStats(res.data);
      }
    } catch (error) {
      console.error("Failed to fetch users:", error);
    } finally {
      setLoading(false);
    }
  }, [page, search, role, status]);

  // Tính toán thống kê từ danh sách users
  const calculateStats = useCallback((userList) => {
    const statsData = {
      total: userList.length,
      active: userList.filter(user => user.status === 1).length,
      admin: userList.filter(user => user.roles === "admin").length,
      inactive: userList.filter(user => user.status === 0).length
    };
    setStats(statsData);
  }, []);

  // Fetch thống kê tổng quan
  const fetchUserStats = useCallback(async () => {
    try {
      // Tính toán từ danh sách user tổng
      const allUsers = await getUsers({ page: 1, per_page: 1000 });
      if (allUsers && allUsers.data) {
        const totalStats = {
          total: allUsers.total || allUsers.data.length,
          active: allUsers.data.filter((user) => user.status === 1).length,
          admin: allUsers.data.filter((user) => user.roles === "admin").length,
          inactive: allUsers.data.filter((user) => user.status === 0).length
        };
        setStats(totalStats);
      }
    } catch (error) {
      console.error("Failed to fetch user stats:", error);
    }
  }, []);

  // Gọi lại API khi đổi page, role, status
  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  // Fetch stats khi component mount
  useEffect(() => {
    fetchUserStats();
  }, [fetchUserStats]);

  // Debounce search
  useEffect(() => {
    const delay = setTimeout(() => {
      setPage(1);
      fetchUsers();
    }, 500);
    return () => clearTimeout(delay);
  }, [search, fetchUsers]);

  // Xóa user với confirmation đẹp hơn
  const handleDelete = async (id, name) => {
    if (window.confirm(`Bạn có chắc chắn muốn xóa user "${name}"?`)) {
      try {
        await deleteUser(id);
        fetchUsers();
        fetchUserStats(); // Refresh stats sau khi xóa
      } catch (error) {
        console.error("Failed to delete user:", error);
      }
    }
  };

  // Bulk actions
  const handleBulkAction = async () => {
    if (!bulkAction || selectedUsers.size === 0) return;
    
    // Implement bulk actions here
    console.log(`Performing ${bulkAction} on users:`, Array.from(selectedUsers));
    setBulkAction("");
    setSelectedUsers(new Set());
  };

  // Toggle select all
  const toggleSelectAll = () => {
    if (selectedUsers.size === users.length) {
      setSelectedUsers(new Set());
    } else {
      setSelectedUsers(new Set(users.map((user) => user.id)));
    }
  };

  // Toggle single user selection
  const toggleUserSelection = (userId) => {
    const newSelected = new Set(selectedUsers);
    if (newSelected.has(userId)) {
      newSelected.delete(userId);
    } else {
      newSelected.add(userId);
    }
    setSelectedUsers(newSelected);
  };

  // Pagination
  const pages = useMemo(() => {
    return Array.from({ length: meta.last_page }, (_, i) => i + 1);
  }, [meta.last_page]);

  const onPageChange = (p) => {
    if (p >= 1 && p <= meta.last_page) setPage(p);
  };

  const current = meta.current_page;
  const last = meta.last_page;

  // Get visible pages for pagination
  const getVisiblePages = () => {
    const delta = 2;
    const range = [];
    for (let i = Math.max(2, current - delta); i <= Math.min(last - 1, current + delta); i++) {
      range.push(i);
    }

    if (current - delta > 2) {
      range.unshift("...");
    }
    if (current + delta < last - 1) {
      range.push("...");
    }

    range.unshift(1);
    if (last !== 1) range.push(last);

    return range;
  };

  // Stats cards data
  const statsCards = [
    { 
      label: "Tổng thành viên", 
      value: stats.total.toString(), 
      color: "blue", 
      icon: Users,
      description: "Tất cả người dùng"
    },
    { 
      label: "Đang hoạt động", 
      value: stats.active.toString(), 
      color: "emerald", 
      icon: UserCheck,
      description: "Tài khoản đang hoạt động"
    },
    { 
      label: "Quản trị viên", 
      value: stats.admin.toString(), 
      color: "violet", 
      icon: Shield,
      description: "Người dùng có quyền admin"
    },
    { 
      label: "Đã khóa", 
      value: stats.inactive.toString(), 
      color: "rose", 
      icon: UserX,
      description: "Tài khoản bị khóa"
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/20 p-6">
      {/* Header Section */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
          <div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-slate-800 to-indigo-600 bg-clip-text text-transparent mb-2">
              Quản lý Thành viên
            </h1>
            <p className="text-slate-600 text-lg">
              Quản lý và theo dõi tất cả thành viên trong hệ thống
            </p>
          </div>
          
          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => router.push(`${pathName}/create`)}
              className="group relative flex items-center gap-3 px-6 py-3 bg-gradient-to-r from-indigo-500 to-blue-500 text-white rounded-2xl shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-300 font-semibold overflow-hidden"
            >
              <div className="absolute inset-0 bg-white/20 transform -skew-x-12 -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
              <UserPlus size={20} className="relative z-10" />
              <span className="relative z-10">Thêm Thành viên</span>
            </button>
          </div>
        </div>
      </motion.div>

      {/* Stats Cards */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8"
      >
        {statsCards.map((stat, index) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.1 + index * 0.1 }}
            className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 shadow-lg border border-white/20 hover:shadow-xl transition-all duration-300 hover:scale-105 cursor-pointer"
            onClick={() => {
              // Auto filter khi click vào stats card
              if (stat.label === "Đang hoạt động") {
                setStatus("1");
                setRole("");
              } else if (stat.label === "Đã khóa") {
                setStatus("0");
                setRole("");
              } else if (stat.label === "Quản trị viên") {
                setRole("admin");
                setStatus("");
              } else {
                setRole("");
                setStatus("");
              }
              setPage(1);
            }}
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-600 text-sm font-medium mb-1">{stat.label}</p>
                <p className="text-3xl font-bold text-slate-800">{stat.value}</p>
                <p className="text-xs text-slate-500 mt-1">{stat.description}</p>
              </div>
              <div className={`p-3 rounded-xl bg-${stat.color}-100 text-${stat.color}-600`}>
                <stat.icon size={24} />
              </div>
            </div>
            {/* Progress bar indicator */}
            <div className="mt-3 w-full bg-slate-200 rounded-full h-1">
              <div 
                className={`bg-${stat.color}-500 h-1 rounded-full transition-all duration-1000`}
                style={{ 
                  width: stat.label === "Tổng thành viên" 
                    ? '100%' 
                    : stats.total > 0 ? `${(parseInt(stat.value) / stats.total * 100)}%` : '0%'
                }}
              />
            </div>
          </motion.div>
        ))}
      </motion.div>

      {/* Controls Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-white/20 p-6 mb-6"
      >
        <div className="flex flex-col lg:flex-row gap-4 items-start lg:items-center justify-between">
          {/* Search */}
          <div className="relative flex-1 min-w-[300px]">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-slate-400" size={20} />
            <input
              type="text"
              placeholder="Tìm kiếm theo tên, email, username..."
              className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-400 focus:border-indigo-400 transition-all duration-300 placeholder-slate-400"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          {/* Filters & Actions */}
          <div className="flex flex-wrap gap-3 items-center">
            {/* Bulk Actions */}
            {selectedUsers.size > 0 && (
              <div className="flex items-center gap-3">
                <select
                  value={bulkAction}
                  onChange={(e) => setBulkAction(e.target.value)}
                  className="px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-400 transition-all duration-300"
                >
                  <option value="">Hành động hàng loạt</option>
                  <option value="activate">Kích hoạt</option>
                  <option value="deactivate">Vô hiệu hóa</option>
                  <option value="delete">Xóa</option>
                </select>
                <button
                  onClick={handleBulkAction}
                  className="px-4 py-3 bg-indigo-500 text-white rounded-xl hover:bg-indigo-600 transition-colors duration-300"
                >
                  Áp dụng
                </button>
              </div>
            )}

            {/* Filter Toggle */}
            <button
              onClick={() => setShowFilters(!showFilters)}
              className={`flex items-center gap-2 px-4 py-3 rounded-xl border transition-all duration-300 ${
                showFilters 
                  ? "bg-indigo-50 border-indigo-200 text-indigo-600" 
                  : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
              }`}
            >
              <Filter size={18} />
              Bộ lọc
            </button>

            {/* Export */}
            <button className="flex items-center gap-2 px-4 py-3 bg-white border border-slate-200 rounded-xl text-slate-600 hover:bg-slate-50 transition-colors duration-300">
              <Download size={18} />
              Xuất file
            </button>

            {/* Refresh */}
            <button
              onClick={() => {
                fetchUsers();
                fetchUserStats();
              }}
              className="p-3 bg-white border border-slate-200 rounded-xl text-slate-600 hover:bg-slate-50 transition-colors duration-300"
            >
              <RefreshCw size={18} />
            </button>
          </div>
        </div>

        {/* Expanded Filters */}
        <AnimatePresence>
          {showFilters && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.3 }}
              className="mt-4 pt-4 border-t border-slate-200"
            >
              <div className="flex flex-wrap gap-4">
                <select
                  className="px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-400 transition-all duration-300"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                >
                  <option value="">Tất cả vai trò</option>
                  <option value="admin">Quản trị viên</option>
                  <option value="customer">Khách hàng</option>
                </select>
                
                <select
                  className="px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-400 transition-all duration-300"
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                >
                  <option value="">Tất cả trạng thái</option>
                  <option value="1">Đang hoạt động</option>
                  <option value="0">Đã khóa</option>
                </select>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Users Table */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-white/20 overflow-hidden"
      >
        {/* Table Header Info */}
        <div className="px-6 py-4 bg-slate-50/50 border-b border-slate-200/60">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
            <div className="text-sm text-slate-600">
              Hiển thị <span className="font-semibold text-slate-800">{users.length}</span> trên tổng số{" "}
              <span className="font-semibold text-slate-800">{stats.total}</span> thành viên
            </div>
            {selectedUsers.size > 0 && (
              <div className="text-sm text-indigo-600 font-medium">
                Đã chọn {selectedUsers.size} thành viên
              </div>
            )}
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gradient-to-r from-slate-50 to-slate-100/50 border-b border-slate-200">
              <tr>
                <th className="px-6 py-4 text-left w-12">
                  <input
                    type="checkbox"
                    checked={selectedUsers.size === users.length && users.length > 0}
                    onChange={toggleSelectAll}
                    className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                  />
                </th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700 uppercase tracking-wider">
                  Thành viên
                </th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700 uppercase tracking-wider">
                  Thông tin liên hệ
                </th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700 uppercase tracking-wider">
                  Vai trò
                </th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700 uppercase tracking-wider">
                  Trạng thái
                </th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700 uppercase tracking-wider">
                  Ngày tham gia
                </th>
                <th className="px-6 py-4 text-right text-sm font-semibold text-slate-700 uppercase tracking-wider">
                  Hành động
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/60">
              {loading ? (
                // Loading Skeleton
                Array.from({ length: 5 }).map((_, index) => (
                  <tr key={index} className="animate-pulse">
                    <td className="px-6 py-4">
                      <div className="h-4 w-4 bg-slate-200 rounded"></div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-slate-200 rounded-full"></div>
                        <div className="space-y-2">
                          <div className="h-4 w-24 bg-slate-200 rounded"></div>
                          <div className="h-3 w-16 bg-slate-200 rounded"></div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 space-y-2">
                      <div className="h-3 w-32 bg-slate-200 rounded"></div>
                      <div className="h-3 w-24 bg-slate-200 rounded"></div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="h-6 w-16 bg-slate-200 rounded-full"></div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="h-6 w-20 bg-slate-200 rounded-full"></div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="h-3 w-20 bg-slate-200 rounded"></div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex justify-end gap-2">
                        <div className="h-8 w-8 bg-slate-200 rounded-lg"></div>
                        <div className="h-8 w-8 bg-slate-200 rounded-lg"></div>
                      </div>
                    </td>
                  </tr>
                ))
              ) : users.length > 0 ? (
                users.map((user, index) => (
                  <motion.tr
                    key={user.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className="hover:bg-slate-50/50 transition-colors duration-200 group"
                  >
                    <td className="px-6 py-4">
                      <input
                        type="checkbox"
                        checked={selectedUsers.has(user.id)}
                        onChange={() => toggleUserSelection(user.id)}
                        className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                      />
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="relative">
                          <Image
                            src={`${IMAGE_URL}${user.avatar}`}
                            alt={user.name}
                            width={44}
                            height={44}
                            className="rounded-full object-cover border-2 border-white shadow-sm group-hover:scale-110 transition-transform duration-300"
                          />
                          <div className={`absolute -bottom-1 -right-1 w-3 h-3 rounded-full border-2 border-white ${
                            user.status === 1 ? "bg-emerald-400" : "bg-rose-400"
                          }`} />
                        </div>
                        <div>
                          <div className="font-semibold text-slate-800 group-hover:text-indigo-600 transition-colors duration-200">
                            {user.name}
                          </div>
                          <div className="text-sm text-slate-500">@{user.username}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 text-sm text-slate-600">
                          <Mail size={14} className="text-slate-400" />
                          {user.email}
                        </div>
                        {user.phone && (
                          <div className="flex items-center gap-2 text-sm text-slate-600">
                            <Phone size={14} className="text-slate-400" />
                            {user.phone}
                          </div>
                        )}
                        {user.address && (
                          <div className="flex items-center gap-2 text-sm text-slate-600">
                            <MapPin size={14} className="text-slate-400" />
                            <span className="truncate max-w-[200px]">{user.address}</span>
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${
                          user.roles === "admin"
                            ? "bg-violet-100 text-violet-700"
                            : "bg-slate-100 text-slate-700"
                        }`}
                      >
                        {user.roles === "admin" ? "Quản trị viên" : "Khách hàng"}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${
                          user.status === 1
                            ? "bg-emerald-100 text-emerald-700"
                            : "bg-rose-100 text-rose-700"
                        }`}
                      >
                        {user.status === 1 ? "Đang hoạt động" : "Đã khóa"}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-600">
                      {new Date(user.created_at).toLocaleDateString("vi-VN", {
                        day: "2-digit",
                        month: "2-digit",
                        year: "numeric"
                      })}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                        <button
                          onClick={() => router.push(`${pathName}/update/${user.id}`)}
                          className="p-2 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-600 transition-colors duration-200"
                          title="Chỉnh sửa"
                        >
                          <Edit size={16} />
                        </button>
                        <button
                          onClick={() => handleDelete(user.id, user.name)}
                          className="p-2 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 transition-colors duration-200"
                          title="Xóa"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </motion.tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7" className="px-6 py-12 text-center">
                    <div className="text-slate-400">
                      <UserPlus size={48} className="mx-auto mb-3 opacity-50" />
                      <p className="text-lg font-medium text-slate-500">Không tìm thấy thành viên nào</p>
                      <p className="text-sm text-slate-400 mt-1">
                        {search || role || status 
                          ? "Thử thay đổi điều kiện tìm kiếm" 
                          : "Bắt đầu bằng cách thêm thành viên đầu tiên"}
                      </p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {users.length > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="flex flex-col sm:flex-row items-center justify-between gap-4 p-6 border-t border-slate-200/60 bg-slate-50/30"
          >
            <div className="text-sm text-slate-600">
              Hiển thị <span className="font-semibold">{(current - 1) * 10 + 1}</span>-
              <span className="font-semibold">{Math.min(current * 10, meta.total || current * 10)}</span> của{" "}
              <span className="font-semibold">{meta.total || users.length}</span> kết quả
            </div>
            
            <div className="flex items-center gap-2">
              <button
                onClick={() => onPageChange(current - 1)}
                disabled={current === 1}
                className="flex items-center gap-2 px-3 py-2 rounded-lg border border-slate-300 text-slate-600 hover:bg-white disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
              >
                <ChevronLeft size={16} />
                <span className="hidden sm:inline">Trước</span>
              </button>

              <div className="flex items-center gap-1">
                {getVisiblePages().map((pageNum, index) => (
                  <button
                    key={index}
                    onClick={() => typeof pageNum === "number" && onPageChange(pageNum)}
                    disabled={pageNum === "..."}
                    className={`min-w-[40px] px-3 py-2 rounded-lg text-sm font-medium transition-colors duration-200 ${
                      pageNum === current
                        ? "bg-indigo-500 text-white shadow-sm"
                        : pageNum === "..."
                        ? "text-slate-400 cursor-default"
                        : "text-slate-600 hover:bg-slate-100"
                    }`}
                  >
                    {pageNum}
                  </button>
                ))}
              </div>

              <button
                onClick={() => onPageChange(current + 1)}
                disabled={current === last}
                className="flex items-center gap-2 px-3 py-2 rounded-lg border border-slate-300 text-slate-600 hover:bg-white disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
              >
                <span className="hidden sm:inline">Sau</span>
                <ChevronRight size={16} />
              </button>
            </div>
          </motion.div>
        )}
      </motion.div>
    </div>
  );
}