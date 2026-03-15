"use client";
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { getOrderDetail, updateOrderStatus } from "../../../../api/apiOrder";
import { useParams, useRouter } from "next/navigation";
import { 
  ArrowLeft, 
  Package, 
  User, 
  Phone, 
  Mail, 
  MapPin, 
  Calendar,
  CheckCircle2,
  Clock,
  Truck,
  XCircle,
  Loader2,
  Sparkles,
  CreditCard,
  ShoppingCart,
  Tag,
  Eye,
  Image as ImageIcon
} from "lucide-react";

const statusOptions = {
  1: { 
    label: "Chờ xác nhận", 
    color: "from-blue-500 to-cyan-500",
    icon: Clock,
    bgColor: "bg-blue-50 border-blue-200",
    textColor: "text-blue-700"
  },
  2: { 
    label: "Đã xác nhận", 
    color: "from-amber-500 to-orange-500",
    icon: CheckCircle2, // Sửa lại từ Truck thành CheckCircle2
    bgColor: "bg-amber-50 border-amber-200",
    textColor: "text-amber-700"
  },
  3: { 
    label: "Đang giao hàng", 
    color: "from-purple-500 to-violet-500",
    icon: Truck,
    bgColor: "bg-purple-50 border-purple-200",
    textColor: "text-purple-700"
  },
  4: { 
    label: "Hoàn thành", 
    color: "from-emerald-500 to-green-500",
    icon: CheckCircle2,
    bgColor: "bg-emerald-50 border-emerald-200",
    textColor: "text-emerald-700"
  },
  5: { 
    label: "Đã hủy", 
    color: "from-rose-500 to-red-500",
    icon: XCircle,
    bgColor: "bg-rose-50 border-rose-200",
    textColor: "text-rose-700"
  },
};

// Component hiển thị ảnh với fallback
const ProductImage = ({ src, alt, className = "w-16 h-16" }) => {
  const [imageError, setImageError] = useState(false);
  
  if (!src || imageError) {
    return (
      <div className={`${className} bg-gradient-to-br from-slate-200 to-slate-300 rounded-xl flex items-center justify-center flex-shrink-0`}>
        <ImageIcon className="w-6 h-6 text-slate-500" />
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      className={`${className} rounded-xl object-cover border border-slate-200`}
      onError={() => setImageError(true)}
    />
  );
};

// Component StatusCard riêng để tránh lỗi render
const StatusCard = ({ status, isCurrent = false, onClick }) => {
  const statusConfig = statusOptions[status];
  
  // Fallback nếu status không tồn tại
  if (!statusConfig) {
    return (
      <div className="p-4 rounded-2xl border-2 bg-slate-50 border-slate-200">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-xl bg-gradient-to-r from-slate-500 to-slate-600">
            <Package className="w-5 h-5 text-white" />
          </div>
          <div>
            <p className="font-semibold text-slate-800">Trạng thái không xác định</p>
            <p className="text-sm text-slate-500">Status: {status}</p>
          </div>
        </div>
      </div>
    );
  }

  const StatusIcon = statusConfig.icon;
  
  return (
    <div 
      className={`p-4 rounded-2xl border-2 transition-all duration-300 ${
        isCurrent 
          ? `${statusConfig.bgColor} border-slate-300 shadow-lg scale-105` 
          : "bg-white/80 border-slate-200/60 hover:border-slate-300 hover:shadow-md"
      } ${onClick ? 'cursor-pointer' : ''}`}
      onClick={onClick}
    >
      <div className="flex items-center gap-3">
        <div className={`p-2 rounded-xl bg-gradient-to-r ${statusConfig.color}`}>
          <StatusIcon className="w-5 h-5 text-white" />
        </div>
        <div>
          <p className="font-semibold text-slate-800">{statusConfig.label}</p>
          <p className="text-sm text-slate-500">
            {isCurrent ? "Trạng thái hiện tại" : "Chuyển đến trạng thái này"}
          </p>
        </div>
      </div>
    </div>
  );
};

export default function OrderUpdatePage() {
  const { id } = useParams();
  const router = useRouter();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState(null);
  const [selectedStatus, setSelectedStatus] = useState(null);
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    const fetchOrder = async () => {
      setLoading(true);
      try {
        const res = await getOrderDetail(id);
        const orderData = res.order || res;
        console.log('📦 Order data:', orderData);
        console.log('🖼️ Order details with images:', orderData.details?.map(d => ({
          product_name: d.product_name,
          image: d.image,
          image_url: d.image_url
        })));
        setOrder(orderData);
        setSelectedStatus(orderData.status);
      } catch (error) {
        setToast({ 
          type: "error", 
          title: "Lỗi tải dữ liệu",
          text: error.message || "Không thể tải thông tin đơn hàng" 
        });
      } finally {
        setLoading(false);
      }
    };
    if (id) fetchOrder();
  }, [id]);

  const handleUpdate = async () => {
    if (!selectedStatus || selectedStatus === order?.status) {
      setToast({ 
        type: "warning", 
        title: "Thông báo",
        text: "Vui lòng chọn trạng thái mới khác với hiện tại" 
      });
      return;
    }

    setUpdating(true);
    try {
      const res = await updateOrderStatus(order.id, selectedStatus);
      setOrder(prev => ({ ...prev, status: selectedStatus }));
      setToast({ 
        type: "success", 
        title: "Thành công",
        text: res.message || "Cập nhật trạng thái thành công!" 
      });

      setTimeout(() => {
        router.push("/admin/order");
      }, 2000);
    } catch (error) {
      setToast({ 
        type: "error", 
        title: "Lỗi cập nhật",
        text: error.message || "Có lỗi xảy ra khi cập nhật" 
      });
    } finally {
      setUpdating(false);
    }
  };

  // Tính tổng tiền từ order details
  const calculateTotal = () => {
    if (!order?.details) return 0;
    return order.details.reduce((total, item) => {
      return total + (item.qty * item.price);
    }, 0);
  };

  const totalAmount = calculateTotal();

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/20 flex items-center justify-center p-6">
        <div className="text-center">
          <Loader2 className="w-12 h-12 animate-spin text-blue-600 mx-auto mb-4" />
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
          <Package className="w-16 h-16 text-slate-400 mx-auto mb-4" />
          <p className="text-lg font-semibold text-slate-700">Không tìm thấy đơn hàng</p>
          <p className="text-slate-500 mt-2">Đơn hàng không tồn tại hoặc đã bị xóa</p>
          <button
            onClick={() => router.push("/admin/order")}
            className="mt-4 px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl hover:from-blue-700 hover:to-indigo-700 transition-all duration-300 font-semibold"
          >
            Quay lại danh sách
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/20 p-4 lg:p-6">
      {/* Toast Notification */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -50, scale: 0.9 }}
            className={`fixed top-6 right-6 max-w-sm rounded-2xl shadow-2xl z-50 overflow-hidden ${
              toast.type === "success" ? "bg-emerald-500" : 
              toast.type === "error" ? "bg-rose-500" : 
              "bg-amber-500"
            }`}
          >
            <div className="p-4 text-white">
              <div className="flex items-center gap-3">
                <div className="flex-shrink-0">
                  {toast.type === "success" ? "✅" : toast.type === "error" ? "❌" : "⚠️"}
                </div>
                <div className="flex-1">
                  <p className="font-semibold">{toast.title}</p>
                  <p className="text-sm opacity-90">{toast.text}</p>
                </div>
              </div>
            </div>
            <motion.div 
              initial={{ scaleX: 1 }}
              animate={{ scaleX: 0 }}
              transition={{ duration: 3, ease: "linear" }}
              className="h-1 bg-white/30"
            />
          </motion.div>
        )}
      </AnimatePresence>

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
              Cập nhật đơn hàng
            </h1>
            <p className="text-slate-600 mt-1 flex items-center gap-2">
              <Tag className="w-4 h-4" />
              Mã đơn hàng: <span className="font-mono font-semibold">#{order.id}</span>
            </p>
          </div>
        </motion.header>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          {/* Main Content - Left Side */}
          <div className="xl:col-span-2 space-y-6">
            {/* Order Summary Card */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 shadow-lg border border-slate-200/60"
            >
              <h2 className="text-xl font-semibold text-slate-800 mb-6 flex items-center gap-2">
                <ShoppingCart className="w-5 h-5 text-blue-600" />
                Tổng quan đơn hàng
              </h2>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                <div className="bg-gradient-to-br from-blue-50 to-cyan-50 rounded-xl p-4 border border-blue-200">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-blue-100 rounded-lg">
                      <Package className="w-4 h-4 text-blue-600" />
                    </div>
                    <div>
                      <p className="text-2xl font-bold text-slate-800">{order.details?.length || 0}</p>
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
                      <p className="text-2xl font-bold text-slate-800">{totalAmount.toLocaleString()}₫</p>
                      <p className="text-sm text-slate-600">Tổng tiền</p>
                    </div>
                  </div>
                </div>
                
                <div className="bg-gradient-to-br from-purple-50 to-violet-50 rounded-xl p-4 border border-purple-200">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-purple-100 rounded-lg">
                      <Calendar className="w-4 h-4 text-purple-600" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-slate-800">{order.created_at}</p>
                      <p className="text-sm text-slate-600">Ngày đặt</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Current Status */}
              <div className="bg-gradient-to-r from-slate-50 to-slate-100/50 rounded-xl p-4 border border-slate-200">
                <h3 className="font-semibold text-slate-700 mb-3 flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-purple-600" />
                  Trạng thái hiện tại
                </h3>
                <StatusCard status={order.status} isCurrent={true} />
              </div>
            </motion.div>

            {/* Customer Information */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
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
            </motion.div>

            {/* Order Items với Ảnh */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 shadow-lg border border-slate-200/60"
            >
              <h2 className="text-xl font-semibold text-slate-800 mb-6 flex items-center gap-2">
                <Package className="w-5 h-5 text-amber-600" />
                Chi tiết sản phẩm ({order.details?.length || 0})
              </h2>
              
              <div className="space-y-4">
                {order.details?.map((item, index) => (
                  <motion.div 
                    key={item.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.1 * index }}
                    className="flex items-center gap-4 p-4 bg-slate-50/80 rounded-xl border border-slate-200 hover:border-slate-300 transition-all duration-300 group"
                  >
                    {/* Product Image */}
                    <ProductImage 
                      src={item.image_url || item.image} 
                      alt={item.product_name}
                      className="w-20 h-20"
                    />
                    
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-slate-800 group-hover:text-blue-600 transition-colors">
                        {item.product_name}
                      </h3>
                      
                      <div className="flex flex-wrap items-center gap-3 mt-2 text-sm text-slate-600">
                        <span className="bg-white px-2 py-1 rounded-lg border">
                          Số lượng: <span className="font-semibold">{item.qty}</span>
                        </span>
                        <span className="bg-white px-2 py-1 rounded-lg border">
                          Đơn giá: <span className="font-semibold">{item.price?.toLocaleString()}₫</span>
                        </span>
                        <span className="bg-white px-2 py-1 rounded-lg border">
                          Thành tiền: <span className="font-semibold text-green-600">{(item.qty * item.price)?.toLocaleString()}₫</span>
                        </span>
                      </div>
                      
                      {item.variant && (
                        <p className="text-sm text-slate-500 mt-2 bg-white/50 px-3 py-1 rounded-lg inline-block border">
                          🏷️ Phân loại: {item.variant}
                        </p>
                      )}
                    </div>
                  </motion.div>
                ))}
              </div>

              {/* Total Amount */}
              <div className="mt-6 p-6 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl border border-blue-200">
                <div className="flex justify-between items-center">
                  <div>
                    <p className="text-lg font-semibold text-slate-800">Tổng cộng</p>
                    <p className="text-sm text-slate-600">{order.details?.length || 0} sản phẩm</p>
                  </div>
                  <div className="text-right">
                    <p className="text-3xl font-bold text-blue-600">{totalAmount.toLocaleString()}₫</p>
                    <p className="text-sm text-slate-500 mt-1">Đã bao gồm VAT</p>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Sidebar - Status Update */}
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4 }}
            className="space-y-6"
          >
            {/* Status Update Card */}
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 shadow-lg border border-slate-200/60 sticky top-6">
              <h2 className="text-xl font-semibold text-slate-800 mb-6 flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-purple-600" />
                Cập nhật trạng thái
              </h2>
              
              <div className="space-y-4 mb-6">
                <p className="text-sm text-slate-600 mb-4">
                  Chọn trạng thái mới cho đơn hàng này:
                </p>
                
                {Object.keys(statusOptions).map(status => (
                  <motion.button
                    key={status}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setSelectedStatus(Number(status))}
                    className={`w-full text-left p-4 rounded-xl border-2 transition-all duration-300 ${
                      selectedStatus === Number(status)
                        ? "border-blue-500 bg-blue-50/50 shadow-lg ring-2 ring-blue-200"
                        : "border-slate-200 hover:border-slate-300 hover:bg-white/50"
                    }`}
                  >
                    <StatusCard 
                      status={Number(status)} 
                      onClick={() => setSelectedStatus(Number(status))}
                    />
                  </motion.button>
                ))}
              </div>

              <motion.button
                whileHover={{ scale: updating ? 1 : 1.02 }}
                whileTap={{ scale: updating ? 1 : 0.98 }}
                onClick={handleUpdate}
                disabled={updating || selectedStatus === order.status || !selectedStatus}
                className="w-full py-4 px-6 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 disabled:from-slate-400 disabled:to-slate-500 text-white font-semibold rounded-xl shadow-lg hover:shadow-xl disabled:shadow-none transition-all duration-300 flex items-center justify-center gap-3 relative overflow-hidden"
              >
                {updating && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="absolute inset-0 bg-gradient-to-r from-blue-600/20 to-indigo-600/20"
                  />
                )}
                {updating ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Đang cập nhật...
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-5 h-5" />
                    Xác nhận cập nhật
                  </>
                )}
              </motion.button>

              {selectedStatus === order.status && (
                <motion.p 
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  className="text-center text-amber-600 text-sm mt-4 p-3 bg-amber-50 rounded-lg border border-amber-200"
                >
                  ⚠️ Vui lòng chọn trạng thái khác với hiện tại
                </motion.p>
              )}

              {/* Quick Actions */}
              <div className="mt-6 pt-6 border-t border-slate-200">
                <h3 className="font-semibold text-slate-800 mb-4 flex items-center gap-2">
                  🚀 Hành động nhanh
                </h3>
                <div className="space-y-2">
                  <motion.button
                    whileHover={{ x: 4 }}
                    onClick={() => router.push(`/admin/order/show/${order.id}`)}
                    className="w-full px-4 py-3 text-left text-slate-700 hover:bg-slate-50 rounded-xl transition-all duration-200 flex items-center gap-3 border border-slate-200 hover:border-slate-300"
                  >
                    <Eye className="w-4 h-4" />
                    Xem chi tiết đầy đủ
                  </motion.button>
                  <motion.button
                    whileHover={{ x: 4 }}
                    onClick={() => router.push("/admin/order")}
                    className="w-full px-4 py-3 text-left text-slate-700 hover:bg-slate-50 rounded-xl transition-all duration-200 flex items-center gap-3 border border-slate-200 hover:border-slate-300"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    Quay lại danh sách
                  </motion.button>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}