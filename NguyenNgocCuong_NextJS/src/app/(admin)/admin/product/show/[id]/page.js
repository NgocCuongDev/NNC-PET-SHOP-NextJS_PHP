"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { getProductById } from "../../../../api/apiProduct";
import { motion, AnimatePresence } from "framer-motion";
import { 
  ArrowLeft, 
  BadgeCheck, 
  Store, 
  Tag, 
  Package, 
  Loader2,
  Sparkles,
  DollarSign,
  BarChart3,
  Calendar,
  Shield,
  Star,
  ImageIcon,
  Layers,
  Zap,
  Crown,
  Edit3,
  Trash2,
  Users,
  ShoppingBag
} from "lucide-react";
import toast, { Toaster } from "react-hot-toast";

export default function ProductDetailAdminPage() {
  const { id } = useParams();
  const router = useRouter();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState(0);
  const [imageLoading, setImageLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("overview");

  useEffect(() => {
    if (!id) {
      toast.error("❌ Không tìm thấy ID sản phẩm");
      return;
    }

    const fetchProduct = async () => {
      try {
        setLoading(true);
        const productData = await getProductById(id);
        setProduct(productData);
        toast.success("✅ Tải thông tin sản phẩm thành công");
      } catch (error) {
        console.error("Error fetching product:", error);
        toast.error("❌ Không thể tải thông tin sản phẩm");
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [id]);

  const safeArray = (data) => {
    if (!data) return [];
    if (Array.isArray(data)) return data;
    if (Array.isArray(data?.data)) return data.data;
    return [];
  };

  const formatPrice = (price) => {
    if (!price) return "0 ₫";
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND'
    }).format(price);
  };

  const getStatusVariant = (status) => {
    return status === 1 
      ? { 
          bg: "from-emerald-500/10 to-green-500/10", 
          text: "text-emerald-600", 
          border: "border-emerald-200", 
          icon: "🟢",
          label: "Đang hiển thị"
        }
      : { 
          bg: "from-slate-500/10 to-gray-500/10", 
          text: "text-slate-600", 
          border: "border-slate-200", 
          icon: "⚫",
          label: "Đã ẩn"
        };
  };

  const handleEdit = () => {
    router.push(`/admin/product/edit/${product.id}`);
  };

  const handleDelete = async () => {
    if (!confirm("Bạn có chắc muốn xóa sản phẩm này?")) return;
    
    try {
      // Gọi API delete ở đây
      toast.success("✅ Xóa sản phẩm thành công");
      router.push("/admin/product");
    } catch (error) {
      toast.error("❌ Lỗi khi xóa sản phẩm");
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 flex flex-col items-center justify-center p-8">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center space-y-6"
        >
          <div className="relative">
            <div className="w-20 h-20 border-4 border-violet-200 border-t-violet-600 rounded-full animate-spin mx-auto" />
            <Sparkles className="w-8 h-8 text-violet-600 absolute -top-2 -right-2 animate-pulse" />
          </div>
          <div className="space-y-2">
            <h3 className="text-xl font-semibold text-slate-700">Đang tải thông tin sản phẩm</h3>
            <p className="text-slate-500">Vui lòng chờ trong giây lát...</p>
          </div>
        </motion.div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 flex items-center justify-center p-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center space-y-6 max-w-md"
        >
          <div className="w-24 h-24 bg-gradient-to-br from-red-100 to-pink-100 rounded-3xl flex items-center justify-center mx-auto shadow-lg">
            <Shield className="w-12 h-12 text-red-500" />
          </div>
          <div className="space-y-3">
            <h3 className="text-2xl font-bold text-slate-800">Sản phẩm không tồn tại</h3>
            <p className="text-slate-600 text-lg">Không tìm thấy thông tin sản phẩm với ID: {id}</p>
          </div>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => router.push("/admin/product")}
            className="bg-gradient-to-r from-slate-600 to-slate-700 text-white px-8 py-3 rounded-2xl font-semibold shadow-lg hover:shadow-xl transition-all duration-300 flex items-center gap-3 mx-auto"
          >
            <ArrowLeft size={20} />
            Quay lại danh sách
          </motion.button>
        </motion.div>
      </div>
    );
  }

  const images = safeArray(product.images);
  const attributes = safeArray(product.attributes);
  const stores = safeArray(product.stores);
  const statusVariant = getStatusVariant(product.status);
  const mainImage = selectedImage === 0 ? product.thumbnail : images[selectedImage - 1]?.image;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 py-8">
      <Toaster position="top-right" />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* HEADER */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6 mb-8"
        >
          <div className="flex-1">
            <button
              onClick={() => router.push("/admin/product")}
              className="group flex items-center gap-3 text-slate-600 hover:text-slate-800 mb-6 transition-all duration-300 hover:translate-x-1"
            >
              <div className="p-2 bg-white/80 backdrop-blur-sm rounded-2xl shadow-sm border border-slate-200/60 group-hover:bg-white group-hover:shadow-md transition-all">
                <ArrowLeft size={20} className="text-slate-600" />
              </div>
              <span className="font-semibold text-slate-700">Quay lại danh sách</span>
            </button>
            
            <div className="flex items-center gap-4">
              <div className="p-3 bg-gradient-to-br from-violet-500 to-purple-600 rounded-2xl shadow-lg">
                <Crown size={28} className="text-white" />
              </div>
              <div>
                <h1 className="text-4xl font-bold bg-gradient-to-r from-slate-800 via-violet-700 to-purple-600 bg-clip-text text-transparent">
                  Chi tiết sản phẩm
                </h1>
                <p className="text-slate-600 text-lg mt-2 font-light">
                  Thông tin đầy đủ và chi tiết về sản phẩm
                </p>
              </div>
            </div>
          </div>

          <div className="flex gap-3">
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className={`px-6 py-3 rounded-2xl border-2 backdrop-blur-sm font-semibold ${statusVariant.bg} ${statusVariant.border} ${statusVariant.text}`}
            >
              {statusVariant.icon} {statusVariant.label}
            </motion.div>
            
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleEdit}
              className="bg-gradient-to-r from-blue-500 to-cyan-600 text-white px-6 py-3 rounded-2xl font-semibold shadow-lg hover:shadow-xl transition-all duration-300 flex items-center gap-3"
            >
              <Edit3 size={20} />
              Chỉnh sửa
            </motion.button>
          </div>
        </motion.div>

        {/* NAVIGATION TABS */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white/80 backdrop-blur-sm rounded-3xl shadow-sm border border-slate-200/60 p-3 mb-8"
        >
          <div className="flex space-x-2">
            {[
              { id: "overview", label: "Tổng quan", icon: ShoppingBag },
              { id: "images", label: "Hình ảnh", icon: ImageIcon },
              { id: "attributes", label: "Thuộc tính", icon: Package },
              { id: "inventory", label: "Tồn kho", icon: Store },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-3 px-6 py-4 rounded-2xl font-semibold transition-all duration-300 transform hover:scale-105 ${
                  activeTab === tab.id
                    ? "bg-gradient-to-r from-violet-500 to-purple-600 text-white shadow-lg"
                    : "text-slate-600 hover:text-slate-800 hover:bg-white/60"
                }`}
              >
                <tab.icon size={20} />
                {tab.label}
              </button>
            ))}
          </div>
        </motion.div>

        <div className="grid grid-cols-12 gap-8">
          {/* IMAGE GALLERY - 5/12 */}
          <div className="col-span-12 xl:col-span-5">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 }}
              className="space-y-6"
            >
              {/* MAIN IMAGE */}
              <div className="bg-white/80 backdrop-blur-sm rounded-3xl shadow-lg border border-slate-200/60 overflow-hidden">
                <div className="relative aspect-square">
                  <AnimatePresence mode="wait">
                    <motion.img
                      key={selectedImage}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.3 }}
                      src={mainImage}
                      alt={product.name}
                      className="w-full h-full object-cover"
                      onLoad={() => setImageLoading(false)}
                      onError={() => setImageLoading(false)}
                    />
                  </AnimatePresence>
                  
                  {imageLoading && (
                    <div className="absolute inset-0 bg-slate-100 animate-pulse flex items-center justify-center">
                      <ImageIcon className="w-12 h-12 text-slate-400" />
                    </div>
                  )}

                  {/* BADGES */}
                  <div className="absolute top-4 left-4 flex flex-col gap-2">
                    {product.activeSale && (
                      <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className="px-4 py-2 bg-gradient-to-r from-red-500 to-pink-600 text-white rounded-full font-bold text-sm shadow-lg"
                      >
                        🔥 KHUYẾN MÃI
                      </motion.div>
                    )}
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ delay: 0.1 }}
                      className="px-4 py-2 bg-gradient-to-r from-blue-500 to-cyan-600 text-white rounded-full font-bold text-sm shadow-lg"
                    >
                      #{product.id}
                    </motion.div>
                  </div>
                </div>
              </div>

              {/* THUMBNAIL GRID */}
              {(images.length > 0 || product.thumbnail) && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                  className="bg-white/80 backdrop-blur-sm rounded-3xl shadow-lg border border-slate-200/60 p-6"
                >
                  <h3 className="flex items-center gap-3 text-lg font-semibold text-slate-800 mb-4">
                    <Layers size={20} className="text-violet-600" />
                    Thư viện ảnh ({images.length + 1})
                  </h3>
                  <div className="grid grid-cols-4 gap-3">
                    {/* Main thumbnail */}
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => setSelectedImage(0)}
                      className={`aspect-square rounded-2xl overflow-hidden border-2 transition-all duration-300 ${
                        selectedImage === 0 
                          ? 'border-violet-500 ring-4 ring-violet-200' 
                          : 'border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <img
                        src={product.thumbnail}
                        alt="Main"
                        className="w-full h-full object-cover"
                      />
                    </motion.button>
                    
                    {/* Additional images */}
                    {images.map((img, index) => (
                      <motion.button
                        key={img.id || index}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => setSelectedImage(index + 1)}
                        className={`aspect-square rounded-2xl overflow-hidden border-2 transition-all duration-300 ${
                          selectedImage === index + 1 
                            ? 'border-violet-500 ring-4 ring-violet-200' 
                            : 'border-slate-200 hover:border-slate-300'
                        }`}
                      >
                        <img
                          src={typeof img === 'string' ? img : img.image}
                          alt={`Gallery ${index + 1}`}
                          className="w-full h-full object-cover"
                        />
                      </motion.button>
                    ))}
                  </div>
                </motion.div>
              )}
            </motion.div>
          </div>

          {/* PRODUCT INFO - 7/12 */}
          <div className="col-span-12 xl:col-span-7 space-y-8">
            <AnimatePresence mode="wait">
              {/* OVERVIEW TAB */}
              {activeTab === "overview" && (
                <motion.div
                  key="overview"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="space-y-8"
                >
                  {/* BASIC INFO CARD */}
                  <motion.div
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="bg-white/80 backdrop-blur-sm rounded-3xl shadow-lg border border-slate-200/60 p-8"
                  >
                    <div className="flex items-center gap-4 mb-6">
                      <div className="p-3 bg-blue-100 rounded-2xl">
                        <BadgeCheck size={24} className="text-blue-600" />
                      </div>
                      <div>
                        <h2 className="text-2xl font-bold text-slate-800">{product.name}</h2>
                        <p className="text-slate-500 font-mono text-sm mt-1">{product.slug}</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-4">
                        <div>
                          <label className="block text-sm font-semibold text-slate-600 mb-2">
                            Danh mục
                          </label>
                          <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-2xl border border-slate-200">
                            <Tag size={18} className="text-slate-500" />
                            <span className="text-slate-700 font-medium">
                              {product.category?.name || "Chưa phân loại"}
                            </span>
                          </div>
                        </div>

                        <div>
                          <label className="block text-sm font-semibold text-slate-600 mb-2">
                            Ngày tạo
                          </label>
                          <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-2xl border border-slate-200">
                            <Calendar size={18} className="text-slate-500" />
                            <span className="text-slate-700 font-medium">
                              {product.created_at ? new Date(product.created_at).toLocaleDateString('vi-VN') : "N/A"}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="space-y-4">
                        <div>
                          <label className="block text-sm font-semibold text-slate-600 mb-2">
                            Đánh giá
                          </label>
                          <div className="flex items-center gap-3 p-3 bg-amber-50 rounded-2xl border border-amber-200">
                            <Star size={18} className="text-amber-500" />
                            <span className="text-amber-700 font-medium">Chưa có đánh giá</span>
                          </div>
                        </div>

                        <div>
                          <label className="block text-sm font-semibold text-slate-600 mb-2">
                            Lượt xem
                          </label>
                          <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-2xl border border-slate-200">
                            <BarChart3 size={18} className="text-slate-500" />
                            <span className="text-slate-700 font-medium">Đang cập nhật</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </motion.div>

                  {/* PRICING & INVENTORY CARD */}
                  <motion.div
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.1 }}
                    className="bg-white/80 backdrop-blur-sm rounded-3xl shadow-lg border border-slate-200/60 p-8"
                  >
                    <div className="flex items-center gap-4 mb-6">
                      <div className="p-3 bg-emerald-100 rounded-2xl">
                        <DollarSign size={24} className="text-emerald-600" />
                      </div>
                      <h3 className="text-2xl font-bold text-slate-800">Giá cả & Tồn kho</h3>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {/* PRICING */}
                      <div className="space-y-4">
                        <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200">
                          <p className="text-sm text-slate-600 mb-1">Giá gốc</p>
                          <p className="text-2xl font-bold text-slate-800">
                            {formatPrice(product.price_buy)}
                          </p>
                        </div>

                        {product.activeSale && (
                          <div className="p-4 bg-gradient-to-r from-red-50 to-pink-50 rounded-2xl border border-red-200">
                            <p className="text-sm text-red-600 mb-1 flex items-center gap-2">
                              <Zap size={16} />
                              Giá khuyến mãi
                            </p>
                            <p className="text-3xl font-bold text-red-600">
                              {formatPrice(product.activeSale.price_sale)}
                            </p>
                            <p className="text-sm text-red-500 mt-1">
                              Tiết kiệm {formatPrice(product.price_buy - product.activeSale.price_sale)}
                            </p>
                          </div>
                        )}
                      </div>

                      {/* INVENTORY */}
                      <div className="space-y-4">
                        <div className="p-4 bg-blue-50 rounded-2xl border border-blue-200">
                          <p className="text-sm text-blue-600 mb-1 flex items-center gap-2">
                            <Store size={16} />
                            Tồn kho
                          </p>
                          <p className="text-2xl font-bold text-blue-600">
                            {stores[0]?.qty || 0} sản phẩm
                          </p>
                        </div>

                        <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200">
                          <p className="text-sm text-slate-600 mb-1">Giá nhập</p>
                          <p className="text-xl font-bold text-slate-800">
                            {formatPrice(stores[0]?.price_root || 0)}
                          </p>
                        </div>
                      </div>
                    </div>
                  </motion.div>

                  {/* DESCRIPTION & CONTENT */}
                  <div className="grid grid-cols-1 gap-8">
                    {/* DESCRIPTION */}
                    {product.description && (
                      <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                        className="bg-white/80 backdrop-blur-sm rounded-3xl shadow-lg border border-slate-200/60 p-6"
                      >
                        <h3 className="flex items-center gap-3 text-lg font-semibold text-slate-800 mb-4">
                          <ShoppingBag size={20} className="text-blue-600" />
                          Mô tả sản phẩm
                        </h3>
                        <p className="text-slate-700 leading-relaxed">{product.description}</p>
                      </motion.div>
                    )}

                    {/* CONTENT */}
                    {product.content && (
                      <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.3 }}
                        className="bg-white/80 backdrop-blur-sm rounded-3xl shadow-lg border border-slate-200/60 p-8"
                      >
                        <h3 className="flex items-center gap-3 text-2xl font-bold text-slate-800 mb-6">
                          <Sparkles size={24} className="text-violet-600" />
                          Nội dung chi tiết
                        </h3>
                        <div 
                          className="prose prose-lg max-w-none text-slate-700"
                          dangerouslySetInnerHTML={{ __html: product.content }}
                        />
                      </motion.div>
                    )}
                  </div>
                </motion.div>
              )}

              {/* ATTRIBUTES TAB */}
              {activeTab === "attributes" && attributes.length > 0 && (
                <motion.div
                  key="attributes"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="bg-white/80 backdrop-blur-sm rounded-3xl shadow-lg border border-slate-200/60 p-8"
                >
                  <div className="flex items-center gap-4 mb-8">
                    <div className="p-3 bg-emerald-100 rounded-2xl">
                      <Package size={24} className="text-emerald-600" />
                    </div>
                    <div>
                      <h3 className="text-2xl font-bold text-slate-800">Thuộc tính sản phẩm</h3>
                      <p className="text-slate-600 mt-1">Danh sách các thuộc tính mô tả sản phẩm</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {attributes.map((attr, index) => (
                      <motion.div
                        key={attr.id || index}
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: index * 0.1 }}
                        className="p-6 bg-gradient-to-br from-slate-50 to-slate-100 rounded-2xl border border-slate-200 hover:shadow-lg transition-all duration-300"
                      >
                        <div className="flex items-center justify-between mb-3">
                          <span className="font-bold text-slate-800 text-lg">
                            {attr.attribute_name || attr.attribute?.name}
                          </span>
                          <div className="w-2 h-2 bg-emerald-500 rounded-full"></div>
                        </div>
                        <p className="text-slate-700 text-xl font-semibold">{attr.value}</p>
                      </motion.div>
                    ))}
                  </div>
                </motion.div>
              )}

              {/* INVENTORY TAB */}
              {activeTab === "inventory" && (
                <motion.div
                  key="inventory"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="bg-white/80 backdrop-blur-sm rounded-3xl shadow-lg border border-slate-200/60 p-8"
                >
                  <div className="flex items-center gap-4 mb-8">
                    <div className="p-3 bg-blue-100 rounded-2xl">
                      <Store size={24} className="text-blue-600" />
                    </div>
                    <div>
                      <h3 className="text-2xl font-bold text-slate-800">Quản lý tồn kho</h3>
                      <p className="text-slate-600 mt-1">Thông tin chi tiết về kho hàng</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="p-6 bg-gradient-to-br from-blue-50 to-cyan-50 rounded-2xl border border-blue-200 text-center">
                      <p className="text-blue-600 text-sm font-semibold mb-2">TỔNG TỒN KHO</p>
                      <p className="text-4xl font-bold text-blue-700">{stores[0]?.qty || 0}</p>
                      <p className="text-blue-600 text-sm mt-2">sản phẩm</p>
                    </div>

                    <div className="p-6 bg-gradient-to-br from-emerald-50 to-green-50 rounded-2xl border border-emerald-200 text-center">
                      <p className="text-emerald-600 text-sm font-semibold mb-2">GIÁ NHẬP</p>
                      <p className="text-3xl font-bold text-emerald-700">{formatPrice(stores[0]?.price_root || 0)}</p>
                      <p className="text-emerald-600 text-sm mt-2">trung bình</p>
                    </div>

                    <div className="p-6 bg-gradient-to-br from-violet-50 to-purple-50 rounded-2xl border border-violet-200 text-center">
                      <p className="text-violet-600 text-sm font-semibold mb-2">GIÁ BÁN</p>
                      <p className="text-3xl font-bold text-violet-700">{formatPrice(product.price_buy)}</p>
                      <p className="text-violet-600 text-sm mt-2">hiện tại</p>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}