"use client";

import React, { useEffect, useState, useMemo } from "react";
import { getOrders, getOrderDetail, updateOrderStatus, deleteOrder } from "../../api/apiOrder";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter, usePathname } from "next/navigation";
import { 
  Loader2, Eye, Edit3, Trash2, Search, Filter, 
  ChevronLeft, ChevronRight, MoreVertical, Download,
  User, Phone, Mail, MapPin, Calendar, Package,
  TrendingUp, DollarSign, Clock, CheckCircle2, Truck, XCircle, CheckCircle
} from "lucide-react";

export default function OrdersAdmin() {
  const [orders, setOrders] = useState([]);
  const [meta, setMeta] = useState({});
  const [loading, setLoading] = useState(false);
  const [query, setQuery] = useState({ page: 1, keyword: "", status: "" });
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [detailOpen, setDetailOpen] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [stats, setStats] = useState({ total: 0, completed: 0, pending: 0, revenue: 0 });

  const router = useRouter();
  const pathName = usePathname();

  const STATUS = useMemo(() => ({
    1: { 
      text: "Chờ xác nhận", 
      color: "bg-amber-50 border-amber-200 text-amber-800",
      icon: Clock,
      progress: 25,
      canCancel: true
    },
    2: { 
      text: "Đã xác nhận", 
      color: "bg-blue-50 border-blue-200 text-blue-800",
      icon: CheckCircle,
      progress: 50,
      canCancel: false
    },
    3: { 
      text: "Đang giao hàng", 
      color: "bg-purple-50 border-purple-200 text-purple-800",
      icon: Truck,
      progress: 75,
      canCancel: false
    },
    4: { 
      text: "Hoàn thành", 
      color: "bg-emerald-50 border-emerald-200 text-emerald-800",
      icon: CheckCircle2,
      progress: 100,
      canCancel: false
    },
    5: { 
      text: "Đã hủy", 
      color: "bg-rose-50 border-rose-200 text-rose-800",
      icon: XCircle,
      progress: 0,
      canCancel: false
    }
  }), []);

  // Fetch orders với debounce
  useEffect(() => {
    const delayDebounce = setTimeout(() => {
      fetchOrders(query);
    }, 400);
    return () => clearTimeout(delayDebounce);
  }, [query.page, query.keyword, query.status]);

  async function fetchOrders(params = {}) {
    setLoading(true);
    try {
      const data = await getOrders(params);
      setOrders(data.orders || data.data || []);
      setMeta({
        current_page: data.current_page || data.meta?.current_page || 1,
        last_page: data.last_page || data.meta?.last_page || 1,
        total: data.total || data.meta?.total || 0,
      });
      
      // Tính toán thống kê
      calculateStats(data.orders || data.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  const calculateStats = (ordersData) => {
    const total = ordersData.length;
    const completed = ordersData.filter(o => o.status === 4).length; // Hoàn thành = status 4
    const pending = ordersData.filter(o => o.status === 1).length; // Đang chờ = status 1
    const revenue = ordersData
      .filter(o => o.status === 4) // Chỉ tính đơn hoàn thành
      .reduce((sum, o) => sum + (o.amount || 0), 0);
    
    setStats({ total, completed, pending, revenue });
  };

  const gotoPage = (p) => setQuery((q) => ({ ...q, page: p }));

  async function openDetail(id) {
    setActionLoading(true);
    try {
      const data = await getOrderDetail(id);
      setSelectedOrder(data.order || data);
      setDetailOpen(true);
    } catch (err) {
      console.error(err);
    } finally {
      setActionLoading(false);
    }
  }

  async function handleChangeStatus(id, newStatus) {
    setActionLoading(true);
    try {
      await updateOrderStatus(id, newStatus);
      await fetchOrders(query);
      if (selectedOrder && selectedOrder.id === id) {
        setSelectedOrder({ ...selectedOrder, status: newStatus });
      }
    } finally {
      setActionLoading(false);
    }
  }

  async function handleDelete(id) {
    if (!confirm("Xóa sẽ không thể khôi phục. Tiếp tục?")) return;
    setActionLoading(true);
    try {
      await deleteOrder(id);
      await fetchOrders(query);
      if (selectedOrder?.id === id) {
        setDetailOpen(false);
        setSelectedOrder(null);
      }
    } finally {
      setActionLoading(false);
    }
  }

  const StatusBadge = ({ status }) => {
    const statusConfig = STATUS[status];
    if (!statusConfig) return null;
    
    const StatusIcon = statusConfig.icon;
    return (
      <div className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-semibold ${statusConfig.color}`}>
        <StatusIcon className="w-3 h-3" />
        {statusConfig.text}
      </div>
    );
  };

  // Component hiển thị thanh tiến trình
  const ProgressBar = ({ status }) => {
    const progress = STATUS[status]?.progress || 0;
    return (
      <div className="w-full bg-slate-200 rounded-full h-2">
        <div 
          className="h-2 rounded-full bg-gradient-to-r from-blue-500 to-green-500 transition-all duration-500"
          style={{ width: `${progress}%` }}
        />
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/20 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        
        {/* Header với Stats */}
        <motion.header 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="grid grid-cols-1 lg:grid-cols-1 gap-6"
        >
          <div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-slate-800 to-slate-600 bg-clip-text text-transparent mb-2">
              Quản lý đơn hàng
            </h1>
            <p className="text-slate-600 text-lg">
              Quản lý và theo dõi tất cả đơn hàng trong hệ thống
            </p>
          </div>
          
          {/* Stats Grid */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-4 shadow-sm border border-slate-200/60">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-100 rounded-xl">
                  <TrendingUp className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-slate-800">{stats.total}</p>
                  <p className="text-xs text-slate-500">Tổng đơn</p>
                </div>
              </div>
            </div>
            
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-4 shadow-sm border border-slate-200/60">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-emerald-100 rounded-xl">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-slate-800">{stats.completed}</p>
                  <p className="text-xs text-slate-500">Hoàn thành</p>
                </div>
              </div>
            </div>
            
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-4 shadow-sm border border-slate-200/60">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-amber-100 rounded-xl">
                  <Clock className="w-5 h-5 text-amber-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-slate-800">{stats.pending}</p>
                  <p className="text-xs text-slate-500">Đang chờ</p>
                </div>
              </div>
            </div>
            
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-4 shadow-sm border border-slate-200/60">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-violet-100 rounded-xl">
                  <DollarSign className="w-5 h-5 text-violet-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-slate-800">{stats.revenue.toLocaleString()}</p>
                  <p className="text-xs text-slate-500">Doanh thu</p>
                </div>
              </div>
            </div>
          </div>
        </motion.header>

        {/* Search và Filters */}
        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 shadow-sm border border-slate-200/60"
        >
          <div className="flex flex-col lg:flex-row gap-4 items-start lg:items-center justify-between">
            <div className="flex-1 w-full">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
                <input
                  type="text"
                  value={query.keyword}
                  onChange={(e) => setQuery((q) => ({ ...q, page: 1, keyword: e.target.value }))}
                  className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:outline-none transition-all bg-white/50 backdrop-blur-sm"
                  placeholder="Tìm kiếm theo tên khách hàng, email, số điện thoại..."
                />
              </div>
            </div>
            
            <div className="flex flex-wrap gap-2">
              <div className="flex items-center gap-2 text-sm text-slate-600">
                <Filter className="w-4 h-4" />
                <span>Lọc:</span>
              </div>
              {["", 1, 2, 3, 4, 5].map((st) => (
                <button
                  key={st}
                  onClick={() => setQuery((q) => ({ ...q, page: 1, status: st }))}
                  className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                    query.status === st
                      ? "bg-blue-600 text-white shadow-lg shadow-blue-500/25"
                      : "bg-white border border-slate-300 text-slate-700 hover:bg-slate-50 hover:border-slate-400"
                  }`}
                >
                  {st === "" ? "Tất cả" : STATUS[st]?.text}
                </button>
              ))}
            </div>
          </div>
        </motion.div>

        {/* Orders Table */}
        <motion.section 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-slate-200/60 overflow-hidden"
        >
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gradient-to-r from-slate-50 to-slate-100/80 border-b border-slate-200">
                <tr>
                  {["Mã đơn", "Khách hàng", "Thông tin liên hệ", "Địa chỉ", "Tổng tiền", "Trạng thái", "Tiến trình", "Thao tác"].map(
                    (h) => (
                      <th
                        key={h}
                        className="px-2 py-4 text-left text-xs font-semibold text-slate-700 uppercase tracking-wider"
                      >
                        {h}
                      </th>
                    )
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/60">
                {loading ? (
                  <tr>
                    <td colSpan={8} className="text-center py-12">
                      <div className="flex flex-col items-center justify-center gap-3">
                        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
                        <p className="text-slate-600">Đang tải dữ liệu...</p>
                      </div>
                    </td>
                  </tr>
                ) : orders.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="text-center py-12">
                      <div className="flex flex-col items-center justify-center gap-3">
                        <Package className="w-12 h-12 text-slate-400" />
                        <p className="text-slate-600">Không tìm thấy đơn hàng nào</p>
                        <p className="text-sm text-slate-500">Thử thay đổi bộ lọc hoặc từ khóa tìm kiếm</p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  orders.map((order) => (
                    <motion.tr
                      key={order.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="hover:bg-blue-50/30 transition-all duration-200 group"
                    >
                      <td className="px-2 py-4">
                        <div className="font-mono font-semibold text-slate-800">#{order.id}</div>
                        <div className="text-xs text-slate-500 flex items-center gap-1 mt-1">
                          <Calendar className="w-3 h-3" />
                          {order.created_at}
                        </div>
                      </td>
                      
                      <td className="px-2 py-4">
                        <div className="flex items-center gap-3">
                          <div className="p-2 bg-blue-100 rounded-lg">
                            <User className="w-4 h-4 text-blue-600" />
                          </div>
                          <div>
                            <div className="font-semibold text-slate-800">{order.name}</div>
                            <div className="text-xs text-slate-500">{order.email}</div>
                          </div>
                        </div>
                      </td>
                      
                      <td className="px-2 py-4">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2 text-sm">
                            <Phone className="w-4 h-4 text-slate-400" />
                            <span className="text-slate-700">{order.phone}</span>
                          </div>
                          <div className="flex items-center gap-2 text-sm">
                            <Mail className="w-4 h-4 text-slate-400" />
                            <span className="text-slate-700 truncate max-w-[160px]">{order.email}</span>
                          </div>
                        </div>
                      </td>
                      
                      <td className="px-2 py-4">
                        <div className="flex items-start gap-2 max-w-[200px]">
                          <MapPin className="w-4 h-4 text-slate-400 mt-0.5 flex-shrink-0" />
                          <span className="text-sm text-slate-700 line-clamp-2">{order.address}</span>
                        </div>
                      </td>
                      
                      <td className="px-2 py-4">
                        <div className="font-semibold text-slate-800">
                          {order.amount?.toLocaleString()} ₫
                        </div>
                      </td>
                      
                      <td className="px-2 py-4">
                        <StatusBadge status={order.status} />
                      </td>

                      <td className="px-2 py-4">
                        <div className="w-24">
                          <ProgressBar status={order.status} />
                          <div className="text-xs text-slate-500 mt-1 text-center">
                            {STATUS[order.status]?.progress}%
                          </div>
                        </div>
                      </td>
                      
                      <td className="px-2 py-4">
                        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button
                            onClick={() => router.push(`${pathName}/show/${order.id}`)}
                            className="p-2 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100 hover:scale-105 transition-all duration-200"
                            title="Xem chi tiết"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => router.push(`${pathName}/update/${order.id}`)}
                            className="p-2 rounded-lg bg-amber-50 text-amber-600 hover:bg-amber-100 hover:scale-105 transition-all duration-200"
                            title="Chỉnh sửa"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          {STATUS[order.status]?.canCancel && (
                            <button
                              onClick={() => handleChangeStatus(order.id, 5)}
                              className="p-2 rounded-lg bg-rose-50 text-rose-600 hover:bg-rose-100 hover:scale-105 transition-all duration-200"
                              title="Hủy đơn"
                            >
                              <XCircle className="w-4 h-4" />
                            </button>
                          )}
                          <button
                            onClick={() => handleDelete(order.id)}
                            className="p-2 rounded-lg bg-slate-50 text-slate-600 hover:bg-slate-100 hover:scale-105 transition-all duration-200"
                            title="Xóa đơn"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </motion.tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination - giữ nguyên */}
          {orders.length > 0 && (
            <div className="px-6 py-4 bg-slate-50/80 border-t border-slate-200/60 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="text-sm text-slate-600">
                Hiển thị {orders.length} trên {meta.total ?? 0} đơn hàng
              </div>
              
              <div className="flex items-center gap-2">
                <button
                  onClick={() => gotoPage(Math.max(1, (meta.current_page || 1) - 1))}
                  disabled={(meta.current_page || 1) <= 1}
                  className="p-2 rounded-lg border border-slate-300 hover:bg-white hover:border-slate-400 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                
                {Array.from({ length: Math.min(5, meta.last_page || 1) }).map((_, i) => {
                  const page = i + 1;
                  return (
                    <button
                      key={page}
                      onClick={() => gotoPage(page)}
                      className={`w-8 h-8 rounded-lg text-sm font-medium transition-all ${
                        page === (meta.current_page || 1)
                          ? "bg-blue-600 text-white shadow-lg shadow-blue-500/25"
                          : "bg-white border border-slate-300 text-slate-700 hover:bg-slate-50"
                      }`}
                    >
                      {page}
                    </button>
                  );
                })}
                
                {meta.last_page > 5 && (
                  <span className="px-2 text-slate-500">...</span>
                )}
                
                <button
                  onClick={() => gotoPage(Math.min(meta.last_page || 1, (meta.current_page || 1) + 1))}
                  disabled={(meta.current_page || 1) >= (meta.last_page || 1)}
                  className="p-2 rounded-lg border border-slate-300 hover:bg-white hover:border-slate-400 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </motion.section>
      </div>

      {/* Detail Modal */}
      <AnimatePresence>
        {detailOpen && selectedOrder && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/40 backdrop-blur-sm"
              onClick={() => setDetailOpen(false)}
            />
            
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="relative bg-white rounded-3xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden z-10"
            >
              {/* Header */}
              <div className="bg-gradient-to-r from-slate-800 to-slate-700 p-6 text-white">
                <div className="flex items-start justify-between">
                  <div>
                    <h2 className="text-2xl font-bold">Đơn hàng #{selectedOrder.id}</h2>
                    <p className="text-slate-300 mt-1">
                      {selectedOrder.name} • {selectedOrder.created_at}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => {/* Export invoice */}}
                      className="p-2 rounded-xl bg-white/10 hover:bg-white/20 transition-all"
                      title="Xuất hóa đơn"
                    >
                      <Download className="w-5 h-5" />
                    </button>
                    <button
                      onClick={() => setDetailOpen(false)}
                      className="p-2 rounded-xl bg-white/10 hover:bg-white/20 transition-all"
                    >
                      ✕
                    </button>
                  </div>
                </div>

                {/* Progress Bar trong header */}
                <div className="mt-4">
                  <div className="flex justify-between text-xs text-slate-300 mb-1">
                    <span>Chờ xác nhận</span>
                    <span>Đã xác nhận</span>
                    <span>Đang giao</span>
                    <span>Hoàn thành</span>
                  </div>
                  <ProgressBar status={selectedOrder.status} />
                </div>
              </div>

              {/* Content */}
              <div className="p-6 overflow-y-auto max-h-[calc(90vh-200px)]">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
                  {/* Customer Info */}
                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold text-slate-800 flex items-center gap-2">
                      <User className="w-5 h-5 text-blue-600" />
                      Thông tin khách hàng
                    </h3>
                    <div className="space-y-3">
                      <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl">
                        <User className="w-4 h-4 text-slate-500" />
                        <div>
                          <p className="font-medium text-slate-800">{selectedOrder.name}</p>
                          <p className="text-sm text-slate-500">Khách hàng</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl">
                        <Phone className="w-4 h-4 text-slate-500" />
                        <div>
                          <p className="font-medium text-slate-800">{selectedOrder.phone}</p>
                          <p className="text-sm text-slate-500">Số điện thoại</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl">
                        <Mail className="w-4 h-4 text-slate-500" />
                        <div>
                          <p className="font-medium text-slate-800">{selectedOrder.email}</p>
                          <p className="text-sm text-slate-500">Email</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Order Info */}
                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold text-slate-800 flex items-center gap-2">
                      <Package className="w-5 h-5 text-amber-600" />
                      Thông tin đơn hàng
                    </h3>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl">
                        <span className="text-slate-600">Trạng thái:</span>
                        <div className="flex items-center gap-2">
                          <StatusBadge status={selectedOrder.status} />
                          <select
                            value={selectedOrder.status}
                            onChange={(e) => handleChangeStatus(selectedOrder.id, Number(e.target.value))}
                            className="px-3 py-1 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none bg-white"
                          >
                            <option value={1}>Chờ xác nhận</option>
                            <option value={2}>Đã xác nhận</option>
                            <option value={3}>Đang giao hàng</option>
                            <option value={4}>Hoàn thành</option>
                            <option value={5}>Đã hủy</option>
                          </select>
                        </div>
                      </div>
                      <div className="p-3 bg-slate-50 rounded-xl">
                        <p className="text-slate-600 mb-1">Địa chỉ giao hàng:</p>
                        <p className="font-medium text-slate-800">{selectedOrder.address}</p>
                      </div>
                      {selectedOrder.note && (
                        <div className="p-3 bg-slate-50 rounded-xl">
                          <p className="text-slate-600 mb-1">Ghi chú:</p>
                          <p className="text-slate-800">{selectedOrder.note}</p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Order Items - giữ nguyên */}
                {selectedOrder.details?.length > 0 && (
                  <div>
                    <h3 className="text-lg font-semibold text-slate-800 mb-4">Sản phẩm đã đặt</h3>
                    <div className="space-y-3">
                      {selectedOrder.details.map((item) => (
                        <div key={item.id} className="flex items-center gap-4 p-4 bg-slate-50 rounded-xl border border-slate-200/60">
                          <img
                            src={item.image_url || "/placeholder-product.jpg"}
                            alt={item.product_name}
                            className="w-16 h-16 rounded-lg object-cover border"
                          />
                          <div className="flex-1">
                            <h4 className="font-semibold text-slate-800">{item.product_name}</h4>
                            <p className="text-sm text-slate-600 mt-1">
                              Số lượng: {item.qty} × {item.price?.toLocaleString()} ₫
                            </p>
                            {item.variant && (
                              <p className="text-xs text-slate-500 mt-1">Phân loại: {item.variant}</p>
                            )}
                          </div>
                          <div className="text-right">
                            <p className="font-bold text-slate-800 text-lg">
                              {(item.qty * item.price)?.toLocaleString()} ₫
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                    
                    {/* Total */}
                    <div className="mt-6 p-4 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl border border-blue-200">
                      <div className="flex justify-between items-center text-lg font-bold text-slate-800">
                        <span>Tổng cộng:</span>
                        <span>{selectedOrder.amount?.toLocaleString()} ₫</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}