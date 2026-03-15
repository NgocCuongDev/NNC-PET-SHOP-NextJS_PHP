"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { getOrderDetail } from "../../../../api/apiOrder";
import { motion, AnimatePresence } from "framer-motion";
import {
  User,
  Mail,
  Phone,
  MapPin,
  CalendarDays,
  StickyNote,
  PackageCheck,
  FileDown,
  XCircle,
  CheckCircle2,
  ArrowLeft,
  Truck,
  Clock,
  CreditCard,
  Shield,
  Star,
  ShoppingBag,
  Tag,
  ChevronRight,
  Download,
  Eye
} from "lucide-react";

export default function OrderDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("products");

  // Map trạng thái với màu sắc tinh tế
  const statusMap = {
    1: { 
      label: "Chờ xác nhận", 
      color: "from-blue-500 to-cyan-500",
      bgColor: "bg-blue-50 border-blue-200",
      icon: Clock,
      description: "Đơn hàng đang chờ xác nhận"
    },
    2: { 
      label: "Đang xử lý", 
      color: "from-amber-500 to-orange-500",
      bgColor: "bg-amber-50 border-amber-200",
      icon: Truck,
      description: "Đơn hàng đang được xử lý"
    },
    3: { 
      label: "Hoàn thành", 
      color: "from-emerald-500 to-green-500",
      bgColor: "bg-emerald-50 border-emerald-200",
      icon: CheckCircle2,
      description: "Đơn hàng đã hoàn thành"
    },
    4: { 
      label: "Đã hủy", 
      color: "from-rose-500 to-red-500",
      bgColor: "bg-rose-50 border-rose-200",
      icon: XCircle,
      description: "Đơn hàng đã bị hủy"
    },
  };

  useEffect(() => {
    if (!id) return;
    getOrderDetail(id)
      .then((res) => {
        console.log('📦 Order detail data:', res);
        setOrder(res.order || res);
      })
      .catch((err) => console.error("❌ Lỗi load order:", err))
      .finally(() => setLoading(false));
  }, [id]);

  // Component hiển thị ảnh sản phẩm
  const ProductImage = ({ src, alt, className = "w-20 h-20" }) => {
    const [imageError, setImageError] = useState(false);
    
    if (!src || imageError) {
      return (
        <div className={`${className} bg-gradient-to-br from-slate-100 to-slate-200 rounded-2xl flex items-center justify-center border border-slate-200`}>
          <ShoppingBag className="w-8 h-8 text-slate-400" />
        </div>
      );
    }

    return (
      <img
        src={src}
        alt={alt}
        className={`${className} rounded-2xl object-cover border border-slate-200 shadow-sm`}
        onError={() => setImageError(true)}
      />
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/20 flex items-center justify-center p-6">
        <div className="text-center">
          <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <PackageCheck className="w-8 h-8 text-white animate-pulse" />
          </div>
          <p className="text-lg font-semibold text-slate-700">Đang tải thông tin đơn hàng...</p>
          <p className="text-slate-500 mt-2">Vui lòng chờ trong giây lát</p>
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/20 flex items-center justify-center p-6">
        <div className="text-center">
          <div className="w-16 h-16 bg-gradient-to-r from-rose-500 to-red-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <XCircle className="w-8 h-8 text-white" />
          </div>
          <p className="text-lg font-semibold text-slate-700">Không tìm thấy đơn hàng</p>
          <p className="text-slate-500 mt-2">Đơn hàng #{id} không tồn tại hoặc đã bị xóa</p>
          <button
            onClick={() => router.push("/admin/order")}
            className="mt-6 px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl hover:from-blue-700 hover:to-indigo-700 transition-all duration-300 font-semibold shadow-lg hover:shadow-xl"
          >
            Quay lại danh sách
          </button>
        </div>
      </div>
    );
  }

  const items = (order.details || order.order_items || []).map((d) => ({
    id: d.id,
    name: d.product_name || d.product?.name,
    price: Number(d.price || 0),
    quantity: Number(d.qty || 0),
    image: d.image_url || d.image || d.product?.thumbnail,
    amount: Number(d.amount || d.qty * d.price || 0),
    discount: Number(d.discount || 0),
    variant: d.variant
  }));

  const subtotal = items.reduce((s, it) => s + it.price * it.quantity, 0);
  const totalDiscount = items.reduce((s, it) => s + it.discount, 0);
  const total = subtotal - totalDiscount;

  const statusObj = statusMap[order.status] || {
    label: "Không xác định",
    color: "from-slate-500 to-slate-700",
    bgColor: "bg-slate-50 border-slate-200",
    icon: Clock,
    description: "Trạng thái không xác định"
  };
  const StatusIcon = statusObj.icon;

  // Actions
  const handleExport = () => {
    const url = `http://127.0.0.1:8000/api/order/${order.id}/export-invoice`;
    window.open(url, "_blank");
  };

  const handleUpdateStatus = () => {
    router.push(`/admin/order/update/${order.id}`);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/20 p-4 lg:p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.header 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-4 mb-8"
        >
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => router.push("/admin/order")}
            className="p-3 rounded-2xl bg-white/80 backdrop-blur-sm border border-slate-200/60 hover:bg-white hover:shadow-lg transition-all duration-300"
          >
            <ArrowLeft className="w-5 h-5 text-slate-700" />
          </motion.button>
          <div className="flex-1">
            <h1 className="text-3xl lg:text-4xl font-bold bg-gradient-to-r from-slate-800 to-slate-600 bg-clip-text text-transparent">
              Chi tiết đơn hàng
            </h1>
            <p className="text-slate-600 mt-1 flex items-center gap-2">
              <Tag className="w-4 h-4" />
              Mã đơn hàng: <span className="font-mono font-semibold">#{order.id}</span>
            </p>
          </div>
          
          {/* Status Badge */}
          <div className={`px-6 py-3 rounded-2xl border-2 backdrop-blur-sm ${statusObj.bgColor}`}>
            <div className="flex items-center gap-3">
              <div className={`p-2 rounded-xl bg-gradient-to-r ${statusObj.color}`}>
                <StatusIcon className="w-4 h-4 text-white" />
              </div>
              <div className="text-right">
                <p className="font-semibold text-slate-800">{statusObj.label}</p>
                <p className="text-xs text-slate-500">{statusObj.description}</p>
              </div>
            </div>
          </div>
        </motion.header>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="xl:col-span-2 space-y-6">
            {/* Order Summary Card */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 shadow-lg border border-slate-200/60"
            >
              <h2 className="text-xl font-semibold text-slate-800 mb-6 flex items-center gap-2">
                <ShoppingBag className="w-5 h-5 text-blue-600" />
                Tổng quan đơn hàng
              </h2>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                <div className="bg-gradient-to-br from-blue-50 to-cyan-50 rounded-xl p-4 border border-blue-200">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-blue-100 rounded-lg">
                      <PackageCheck className="w-4 h-4 text-blue-600" />
                    </div>
                    <div>
                      <p className="text-2xl font-bold text-slate-800">{items.length}</p>
                      <p className="text-sm text-slate-600">Sản phẩm</p>
                    </div>
                  </div>
                </div>
                
                <div className="bg-gradient-to-br from-emerald-50 to-green-50 rounded-xl p-4 border border-emerald-200">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-emerald-100 rounded-lg">
                      <CreditCard className="w-4 h-4 text-emerald-600" />
                    </div>
                    <div>
                      <p className="text-2xl font-bold text-slate-800">{total.toLocaleString()}₫</p>
                      <p className="text-sm text-slate-600">Tổng tiền</p>
                    </div>
                  </div>
                </div>
                
                <div className="bg-gradient-to-br from-purple-50 to-violet-50 rounded-xl p-4 border border-purple-200">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-purple-100 rounded-lg">
                      <CalendarDays className="w-4 h-4 text-purple-600" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-slate-800">{order.created_at}</p>
                      <p className="text-sm text-slate-600">Ngày đặt</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleExport}
                  className="flex-1 py-3 px-4 bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 flex items-center justify-center gap-2"
                >
                  <Download className="w-4 h-4" />
                  Xuất PDF
                </motion.button>
                
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleUpdateStatus}
                  className="flex-1 py-3 px-4 bg-gradient-to-r from-blue-600 to-cyan-600 text-white font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 flex items-center justify-center gap-2"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  Cập nhật trạng thái
                </motion.button>
              </div>
            </motion.div>

            {/* Customer Information */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 shadow-lg border border-slate-200/60"
            >
              <h2 className="text-xl font-semibold text-slate-800 mb-6 flex items-center gap-2">
                <User className="w-5 h-5 text-indigo-600" />
                Thông tin khách hàng
              </h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div className="flex items-center gap-4 p-4 bg-slate-50/80 rounded-xl border border-slate-200">
                    <div className="p-2 bg-blue-100 rounded-lg">
                      <User className="w-5 h-5 text-blue-600" />
                    </div>
                    <div>
                      <p className="font-semibold text-slate-800">{order.name}</p>
                      <p className="text-sm text-slate-500">Họ tên khách hàng</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-4 p-4 bg-slate-50/80 rounded-xl border border-slate-200">
                    <div className="p-2 bg-green-100 rounded-lg">
                      <Phone className="w-5 h-5 text-green-600" />
                    </div>
                    <div>
                      <p className="font-semibold text-slate-800">{order.phone}</p>
                      <p className="text-sm text-slate-500">Số điện thoại</p>
                    </div>
                  </div>
                </div>
                
                <div className="space-y-4">
                  <div className="flex items-center gap-4 p-4 bg-slate-50/80 rounded-xl border border-slate-200">
                    <div className="p-2 bg-amber-100 rounded-lg">
                      <Mail className="w-5 h-5 text-amber-600" />
                    </div>
                    <div>
                      <p className="font-semibold text-slate-800 break-all">{order.email}</p>
                      <p className="text-sm text-slate-500">Địa chỉ email</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-4 p-4 bg-slate-50/80 rounded-xl border border-slate-200">
                    <div className="p-2 bg-purple-100 rounded-lg">
                      <MapPin className="w-5 h-5 text-purple-600" />
                    </div>
                    <div>
                      <p className="font-semibold text-slate-800">{order.address}</p>
                      <p className="text-sm text-slate-500">Địa chỉ giao hàng</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Additional Info */}
              <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex items-center gap-4 p-4 bg-slate-50/80 rounded-xl border border-slate-200">
                  <div className="p-2 bg-cyan-100 rounded-lg">
                    <StickyNote className="w-5 h-5 text-cyan-600" />
                  </div>
                  <div>
                    <p className="font-semibold text-slate-800">Ghi chú</p>
                    <p className="text-sm text-slate-500">{order.note || "Không có ghi chú"}</p>
                  </div>
                </div>
                
                <div className="flex items-center gap-4 p-4 bg-slate-50/80 rounded-xl border border-slate-200">
                  <div className="p-2 bg-violet-100 rounded-lg">
                    <Shield className="w-5 h-5 text-violet-600" />
                  </div>
                  <div>
                    <p className="font-semibold text-slate-800">Người tạo</p>
                    <p className="text-sm text-slate-500">{order.user?.name || "Hệ thống"}</p>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Order Items */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 shadow-lg border border-slate-200/60"
            >
              <h2 className="text-xl font-semibold text-slate-800 mb-6 flex items-center gap-2">
                <PackageCheck className="w-5 h-5 text-amber-600" />
                Chi tiết sản phẩm ({items.length})
              </h2>
              
              <div className="space-y-4">
                {items.map((item, index) => (
                  <motion.div 
                    key={item.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.1 * index }}
                    className="flex items-center gap-4 p-4 bg-slate-50/80 rounded-xl border border-slate-200 hover:border-slate-300 transition-all duration-300 group"
                  >
                    <ProductImage 
                      src={item.image} 
                      alt={item.name}
                      className="w-20 h-20"
                    />
                    
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-slate-800 group-hover:text-blue-600 transition-colors">
                        {item.name}
                      </h3>
                      
                      <div className="flex flex-wrap items-center gap-3 mt-2 text-sm text-slate-600">
                        <span className="bg-white px-3 py-1 rounded-lg border shadow-sm">
                          Số lượng: <span className="font-semibold">{item.quantity}</span>
                        </span>
                        <span className="bg-white px-3 py-1 rounded-lg border shadow-sm">
                          Đơn giá: <span className="font-semibold">{item.price?.toLocaleString()}₫</span>
                        </span>
                        {item.discount > 0 && (
                          <span className="bg-white px-3 py-1 rounded-lg border shadow-sm text-rose-600">
                            Giảm giá: <span className="font-semibold">-{item.discount?.toLocaleString()}₫</span>
                          </span>
                        )}
                      </div>
                      
                      {item.variant && (
                        <p className="text-sm text-slate-500 mt-2 bg-white/50 px-3 py-1 rounded-lg inline-block border">
                          🏷️ Phân loại: {item.variant}
                        </p>
                      )}
                    </div>
                    
                    <div className="text-right">
                      <p className="text-xl font-bold text-slate-800">
                        {item.amount.toLocaleString()}₫
                      </p>
                      <p className="text-sm text-slate-500 mt-1">Thành tiền</p>
                    </div>
                  </motion.div>
                ))}
              </div>

              {/* Order Summary */}
              <div className="mt-6 p-6 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl border border-blue-200">
                <div className="space-y-3">
                  <div className="flex justify-between items-center text-slate-700">
                    <span>Tạm tính:</span>
                    <span className="font-semibold">{subtotal.toLocaleString()}₫</span>
                  </div>
                  <div className="flex justify-between items-center text-slate-700">
                    <span>Giảm giá:</span>
                    <span className="font-semibold text-rose-600">-{totalDiscount.toLocaleString()}₫</span>
                  </div>
                  <div className="border-t border-blue-200 pt-3">
                    <div className="flex justify-between items-center">
                      <span className="text-lg font-semibold text-slate-800">Tổng cộng</span>
                      <span className="text-2xl font-bold text-blue-600">{total.toLocaleString()}₫</span>
                    </div>
                    <p className="text-sm text-slate-500 text-right mt-1">
                      Đã bao gồm VAT
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Sidebar */}
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
            className="space-y-6"
          >
            {/* Order Timeline */}
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 shadow-lg border border-slate-200/60">
              <h3 className="font-semibold text-slate-800 mb-4 flex items-center gap-2">
                <Clock className="w-5 h-5 text-purple-600" />
                Lịch sử trạng thái
              </h3>
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-3 h-3 bg-emerald-500 rounded-full"></div>
                  <div className="flex-1">
                    <p className="font-medium text-slate-800">Đơn hàng được tạo</p>
                    <p className="text-sm text-slate-500">{order.created_at}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className={`w-3 h-3 rounded-full bg-gradient-to-r ${statusObj.color}`}></div>
                  <div className="flex-1">
                    <p className="font-medium text-slate-800">{statusObj.label}</p>
                    <p className="text-sm text-slate-500">Trạng thái hiện tại</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 shadow-lg border border-slate-200/60">
              <h3 className="font-semibold text-slate-800 mb-4 flex items-center gap-2">
                <Star className="w-5 h-5 text-amber-600" />
                Hành động nhanh
              </h3>
              <div className="space-y-2">
                <motion.button
                  whileHover={{ x: 4 }}
                  onClick={() => router.push(`/admin/order/update/${order.id}`)}
                  className="w-full px-4 py-3 text-left text-slate-700 hover:bg-slate-50 rounded-xl transition-all duration-200 flex items-center gap-3 border border-slate-200 hover:border-slate-300"
                >
                  <CheckCircle2 className="w-4 h-4 text-blue-600" />
                  Cập nhật trạng thái
                </motion.button>
                <motion.button
                  whileHover={{ x: 4 }}
                  onClick={handleExport}
                  className="w-full px-4 py-3 text-left text-slate-700 hover:bg-slate-50 rounded-xl transition-all duration-200 flex items-center gap-3 border border-slate-200 hover:border-slate-300"
                >
                  <Download className="w-4 h-4 text-indigo-600" />
                  Xuất hóa đơn PDF
                </motion.button>
                <motion.button
                  whileHover={{ x: 4 }}
                  onClick={() => router.push("/admin/order")}
                  className="w-full px-4 py-3 text-left text-slate-700 hover:bg-slate-50 rounded-xl transition-all duration-200 flex items-center gap-3 border border-slate-200 hover:border-slate-300"
                >
                  <ArrowLeft className="w-4 h-4 text-slate-600" />
                  Quay lại danh sách
                </motion.button>
              </div>
            </div>

            {/* Order Statistics */}
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 shadow-lg border border-slate-200/60">
              <h3 className="font-semibold text-slate-800 mb-4">Thống kê</h3>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-slate-600">Số sản phẩm</span>
                  <span className="font-semibold text-slate-800">{items.length}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-slate-600">Tổng số lượng</span>
                  <span className="font-semibold text-slate-800">
                    {items.reduce((sum, item) => sum + item.quantity, 0)}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-slate-600">Giảm giá</span>
                  <span className="font-semibold text-rose-600">-{totalDiscount.toLocaleString()}₫</span>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}