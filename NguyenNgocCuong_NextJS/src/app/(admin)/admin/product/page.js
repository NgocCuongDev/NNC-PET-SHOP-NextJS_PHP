"use client";

import { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { usePathname } from "next/navigation";
import Link from "next/link";
import {
  Search,
  PlusCircle,
  Eye,
  Edit2,
  Trash2,
  Grid,
  List,
  Download,
  Filter,
  ChevronDown,
  ChevronUp,
  X,
  Package,
  CheckCircle2,
  AlertCircle,
  RefreshCw
} from "lucide-react";
import { getAllProducts, deleteProductBySlug } from "../../api/apiProduct";
import { getCategories } from "../../api/apiCategory";

// Utility functions
const formatMoney = (value) => {
  if (!value && value !== 0) return "—";
  const num = typeof value === "number" ? value : parseFloat(value);
  return isNaN(num) ? "—" : num.toLocaleString("vi-VN", { style: "currency", currency: "VND" });
};

const statusConfig = {
  "Còn hàng": {
    color: "bg-emerald-50 text-emerald-700 border-emerald-200",
    icon: CheckCircle2
  },
  "Hết hàng": {
    color: "bg-rose-50 text-rose-700 border-rose-200",
    icon: AlertCircle
  }
};

export default function ProductManagement({ initialLimit = 50 }) {
  const pathname = usePathname();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [stats, setStats] = useState({
    total: 0,
    inStock: 0,
    outOfStock: 0
  });

  // UI state
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [status, setStatus] = useState("");
  const [sortBy, setSortBy] = useState("created_desc");
  const [view, setView] = useState("table");
  const [page, setPage] = useState(1);
  const [showFilters, setShowFilters] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const perPage = 8;

  // Fetch data
  const fetchData = async (showRefresh = false) => {
    if (showRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    setError(null);

    try {
      const [productsData, categoriesData] = await Promise.all([
        getAllProducts(initialLimit),
        getCategories(),
      ]);

      setProducts(productsData || []);

      // 🎯 SỬA LẠI PHẦN NÀY
      console.log("📦 Categories data:", categoriesData);

      let categoriesList = [];
      if (Array.isArray(categoriesData)) {
        categoriesList = categoriesData;
      } else if (Array.isArray(categoriesData?.data)) {
        categoriesList = categoriesData.data;
      }

      setCategories(categoriesList);
      console.log("✅ Categories list:", categoriesList);

      // Calculate stats
      const total = productsData?.length || 0;
      const inStock = productsData?.filter(product => (product.qty || 0) > 0).length || 0;

      setStats({
        total,
        inStock,
        outOfStock: total - inStock
      });
    } catch (err) {
      console.error("Failed to load data:", err);
      setError("Không thể tải dữ liệu. Vui lòng thử lại.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [initialLimit]);

  // Filter and sort logic
  const filteredProducts = useMemo(() => {
  let filtered = products.map((product) => ({
    ...product,
    price_buy_num: product.price ? parseFloat(product.price) : 0,
    qty_num: product.qty ? parseInt(product.qty, 10) : 0,
    status: (product.qty && parseInt(product.qty, 10) > 0) ? "Còn hàng" : "Hết hàng",
  }));

  // Filter by search query
  if (query.trim()) {
    const searchTerm = query.toLowerCase();
    filtered = filtered.filter(
      (product) =>
        (product.name || "").toLowerCase().includes(searchTerm) ||
        (product.slug || "").toLowerCase().includes(searchTerm) ||
        (product.id + "").includes(searchTerm)
    );
  }

  // Filter by category - FIXED: So sánh number với number
  if (category) {
    filtered = filtered.filter((product) => {
      // Chuyển cả hai về number để so sánh
      const productCategoryId = Number(product.category_id);
      const filterCategoryId = Number(category);
      return productCategoryId === filterCategoryId;
    });
  }

  // Filter by status
  if (status) {
    filtered = filtered.filter((product) => product.status === status);
  }

  // Sort products
  switch (sortBy) {
    case "price_asc":
      filtered.sort((a, b) => a.price_buy_num - b.price_buy_num);
      break;
    case "price_desc":
      filtered.sort((a, b) => b.price_buy_num - a.price_buy_num);
      break;
    case "qty_asc":
      filtered.sort((a, b) => a.qty_num - b.qty_num);
      break;
    case "qty_desc":
      filtered.sort((a, b) => b.qty_num - a.qty_num);
      break;
    default:
      filtered.sort(
        (a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0)
      );
  }

  return filtered;
}, [products, query, category, status, sortBy]);

  const totalProducts = filteredProducts.length;
  const totalPages = Math.max(1, Math.ceil(totalProducts / perPage));
  const currentPageItems = filteredProducts.slice((page - 1) * perPage, page * perPage);

  // Actions
  const handleDeleteConfirm = async () => {
    if (!confirmDelete) return;

    try {
      await deleteProductBySlug(confirmDelete.slug);
      setProducts((prev) => prev.filter((product) => product.slug !== confirmDelete.slug));
      setConfirmDelete(null);

      // Refresh stats after deletion
      const total = products.length - 1;
      const inStock = products.filter(p => p.slug !== confirmDelete.slug && (p.qty || 0) > 0).length;
      setStats({
        total,
        inStock,
        outOfStock: total - inStock
      });
    } catch (error) {
      console.error("Lỗi xoá:", error);
      alert("Xoá sản phẩm thất bại. Vui lòng thử lại.");
    }
  };

  const handleExportCSV = () => {
    try {
      const headers = ["id", "name", "slug", "price", "qty", "priceRoot"];
      const rows = products.map((product) =>
        headers.map((header) => `"${product[header] || ""}"`).join(",")
      );
      const csvContent = [headers.join(","), ...rows].join("\n");
      const blob = new Blob([csvContent], { type: "text/csv" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `products_${new Date().toISOString().split('T')[0]}.csv`;
      link.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error("Lỗi xuất CSV:", err);
      alert("Xuất CSV thất bại. Vui lòng thử lại.");
    }
  };

  const handleClearFilters = () => {
    setQuery("");
    setCategory("");
    setStatus("");
    setPage(1);
  };

  const handleRefresh = () => {
    fetchData(true);
  };

  // Stats data for rendering
  const statsData = [
    {
      label: "Tổng sản phẩm",
      value: stats.total,
      icon: Package,
      color: "from-blue-500 to-cyan-500"
    },
    {
      label: "Còn hàng",
      value: stats.inStock,
      icon: CheckCircle2,
      color: "from-emerald-500 to-green-500"
    },
    {
      label: "Hết hàng",
      value: stats.outOfStock,
      icon: AlertCircle,
      color: "from-rose-500 to-pink-500"
    },
  ];

  const handleImageError = (event) => {
    event.target.src = "/images/placeholder-product.jpg";
  };

  if (error && !loading) {
    return (
      <section className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/50 p-6">
        <div className="max-w-4xl mx-auto flex flex-col items-center justify-center min-h-[60vh]">
          <AlertCircle size={64} className="text-rose-500 mb-4" />
          <h2 className="text-2xl font-bold text-slate-800 mb-2">Đã xảy ra lỗi</h2>
          <p className="text-slate-600 mb-6 text-center">{error}</p>
          <button
            onClick={handleRefresh}
            className="flex items-center gap-2 px-6 py-3 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-colors"
          >
            <RefreshCw size={20} />
            Thử lại
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header Section */}
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6 mb-8">
          <div>
            <motion.h1
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-4xl lg:text-5xl font-bold bg-gradient-to-r from-slate-800 via-indigo-700 to-blue-600 bg-clip-text text-transparent mb-2"
            >
              Quản lý sản phẩm
            </motion.h1>
            <p className="text-slate-600 text-lg">Quản lý và theo dõi kho hàng của bạn</p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto">
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleRefresh}
              disabled={refreshing}
              className="flex items-center gap-3 px-6 py-3 rounded-2xl border border-slate-200 bg-white/80 backdrop-blur-sm text-slate-700 hover:shadow-lg transition-all duration-300 disabled:opacity-50"
            >
              <RefreshCw size={20} className={refreshing ? "animate-spin" : ""} />
              <span>Làm mới</span>
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleExportCSV}
              className="flex items-center gap-3 px-6 py-3 rounded-2xl border border-slate-200 bg-white/80 backdrop-blur-sm text-slate-700 hover:shadow-lg transition-all duration-300"
            >
              <Download size={20} />
              <span>Xuất CSV</span>
            </motion.button>

            <Link href={`${pathname}/create`} passHref>
              <motion.div
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="flex items-center gap-3 px-6 py-3 rounded-2xl bg-gradient-to-r from-indigo-600 to-blue-500 text-white shadow-lg hover:shadow-xl transition-all duration-300 group cursor-pointer"
              >
                <PlusCircle size={20} className="group-hover:scale-110 transition-transform" />
                <span className="font-semibold">Thêm sản phẩm</span>
              </motion.div>
            </Link>
          </div>
        </div>

        {/* Stats Cards */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8"
        >
          {statsData.map((stat) => {
            const IconComponent = stat.icon;
            return (
              <div key={stat.label} className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 shadow-sm border border-slate-100 hover:shadow-md transition-shadow">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-slate-600 text-sm font-medium mb-1">{stat.label}</p>
                    <p className="text-3xl font-bold text-slate-800">{stat.value}</p>
                  </div>
                  <div className={`p-3 rounded-xl bg-gradient-to-r ${stat.color}`}>
                    <IconComponent size={24} className="text-white" />
                  </div>
                </div>
              </div>
            );
          })}
        </motion.div>

        {/* Search and Filters */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 shadow-sm border border-slate-100 mb-6"
        >
          <div className="flex flex-col lg:flex-row gap-4">
            {/* Search Bar */}
            <div className="flex-1 relative">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-slate-400" size={20} />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Tìm kiếm sản phẩm theo tên, mã hoặc slug..."
                className="w-full pl-12 pr-4 py-3 rounded-xl border border-slate-200 focus:border-indigo-300 focus:ring-2 focus:ring-indigo-100 transition-all duration-300 bg-white/50"
              />
            </div>

            {/* Filter Toggle */}
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center gap-2 px-6 py-3 rounded-xl border border-slate-200 bg-white hover:shadow-md transition-all"
            >
              <Filter size={18} />
              <span>Bộ lọc</span>
              {showFilters ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
            </motion.button>
          </div>

          {/* Expanded Filters */}
          <AnimatePresence>
            {showFilters && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="mt-6 pt-6 border-t border-slate-200"
              >
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                      Danh mục
                    </label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-indigo-300 focus:ring-2 focus:ring-indigo-100 bg-white/50"
                    >
                      <option value="">Tất cả danh mục</option>
                      {categories.map((cat) => (
                        <option key={cat.id} value={cat.id}>
                          {cat.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                      Trạng thái
                    </label>
                    <select
                      value={status}
                      onChange={(e) => setStatus(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-indigo-300 focus:ring-2 focus:ring-indigo-100 bg-white/50"
                    >
                      <option value="">Tất cả trạng thái</option>
                      <option value="Còn hàng">Còn hàng</option>
                      <option value="Hết hàng">Hết hàng</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                      Sắp xếp
                    </label>
                    <select
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-indigo-300 focus:ring-2 focus:ring-indigo-100 bg-white/50"
                    >
                      <option value="created_desc">Mới nhất</option>
                      <option value="price_asc">Giá: thấp → cao</option>
                      <option value="price_desc">Giá: cao → thấp</option>
                      <option value="qty_desc">Tồn: cao → thấp</option>
                      <option value="qty_asc">Tồn: thấp → cao</option>
                    </select>
                  </div>
                </div>

                {/* Clear Filters */}
                <div className="flex justify-end mt-4">
                  <button
                    onClick={handleClearFilters}
                    className="flex items-center gap-2 px-4 py-2 text-slate-600 hover:text-slate-800 transition-colors"
                  >
                    <X size={16} />
                    <span>Xóa bộ lọc</span>
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {/* View Toggle and Results Count */}
        <div className="flex justify-between items-center mb-6">
          <div className="text-slate-600">
            Hiển thị <span className="font-semibold text-slate-800">{currentPageItems.length}</span> trong tổng số <span className="font-semibold text-slate-800">{totalProducts}</span> sản phẩm
          </div>

          <div className="flex items-center gap-2 bg-white/80 backdrop-blur-sm rounded-xl p-1 border border-slate-200">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setView("table")}
              className={`p-2 rounded-lg transition-all ${view === "table"
                ? "bg-indigo-500 text-white shadow-md"
                : "text-slate-600 hover:text-slate-800"
                }`}
            >
              <List size={18} />
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setView("grid")}
              className={`p-2 rounded-lg transition-all ${view === "grid"
                ? "bg-indigo-500 text-white shadow-md"
                : "text-slate-600 hover:text-slate-800"
                }`}
            >
              <Grid size={18} />
            </motion.button>
          </div>
        </div>

        {/* Content */}
        {loading ? (
          <div className="flex justify-center items-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-500"></div>
          </div>
        ) : currentPageItems.length === 0 ? (
          <div className="text-center py-20 bg-white/80 rounded-2xl border border-slate-200">
            <Package size={64} className="mx-auto text-slate-400 mb-4" />
            <h3 className="text-xl font-semibold text-slate-700 mb-2">Không có sản phẩm nào</h3>
            <p className="text-slate-500 mb-6">Không tìm thấy sản phẩm phù hợp với bộ lọc của bạn.</p>
            <button
              onClick={handleClearFilters}
              className="px-6 py-3 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-colors"
            >
              Xóa bộ lọc
            </button>
          </div>
        ) : view === "table" ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-sm border border-slate-100 overflow-hidden"
          >
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gradient-to-r from-slate-50 to-slate-100/50 border-b border-slate-200">
                  <tr>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700">
                      Sản phẩm
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700">
                      Giá
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700">
                      Tồn kho
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700">
                      Trạng thái
                    </th>
                    <th className="px-6 py-4 text-right text-sm font-semibold text-slate-700">
                      Hành động
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {currentPageItems.map((product) => {
                    const StatusIcon = statusConfig[product.status]?.icon || AlertCircle;
                    return (
                      <motion.tr
                        key={product.id}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="hover:bg-slate-50/50 transition-colors group"
                      >
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-4">
                            <img
                              src={product.images?.[0] || "/images/placeholder-product.jpg"}
                              alt={product.name}
                              className="w-12 h-12 rounded-xl object-cover border border-slate-200 shadow-sm"
                              onError={handleImageError}
                            />
                            <div>
                              <div className="font-medium text-slate-800 group-hover:text-indigo-600 transition-colors">
                                {product.name}
                              </div>
                              <div className="text-sm text-slate-500 mt-1">{product.slug}</div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="font-semibold text-slate-800">
                            {formatMoney(product.price)}
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="text-slate-700 font-medium">{product.qty}</div>
                        </td>
                        <td className="px-6 py-4">
                          <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium border ${statusConfig[product.status]?.color || statusConfig["Hết hàng"].color
                            }`}>
                            <StatusIcon size={12} />
                            {product.status}
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                            <Link
                              href={`${pathname}/show/${product.id}`}
                              className="p-2 text-slate-600 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all"
                            >
                              <Eye size={16} />
                            </Link>
                            <Link
                              href={`${pathname}/update/${product.id}`}
                              className="p-2 text-slate-600 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-all"
                            >
                              <Edit2 size={16} />
                            </Link>
                            <button
                              onClick={() => setConfirmDelete(product)}
                              className="p-2 text-slate-600 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-all"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </td>
                      </motion.tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-6"
          >
            {currentPageItems.map((product) => {
              const StatusIcon = statusConfig[product.status]?.icon || AlertCircle;
              return (
                <motion.div
                  key={product.id}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="bg-white/80 backdrop-blur-sm rounded-2xl p-5 shadow-sm border border-slate-100 hover:shadow-md transition-all group"
                >
                  <div className="relative mb-4">
                    <img
                      src={product.images?.[0] || "/images/placeholder-product.jpg"}
                      alt={product.name}
                      className="w-full h-48 rounded-xl object-cover"
                      onError={handleImageError}
                    />
                    <div className="absolute top-3 right-3">
                      <div className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium border ${statusConfig[product.status]?.color || statusConfig["Hết hàng"].color
                        }`}>
                        <StatusIcon size={10} />
                        {product.status}
                      </div>
                    </div>
                  </div>

                  <h3 className="font-semibold text-slate-800 mb-2 line-clamp-2 group-hover:text-indigo-600 transition-colors">
                    {product.name}
                  </h3>

                  <div className="flex justify-between items-center mb-4">
                    <div className="text-lg font-bold text-slate-800">
                      {formatMoney(product.price)}
                    </div>
                    <div className="text-sm text-slate-500">Tồn: {product.qty}</div>
                  </div>

                  <div className="flex gap-2">
                    <Link
                      href={`${pathname}/show/${product.id}`}
                      className="flex-1 flex items-center justify-center gap-2 px-3 py-2 text-sm text-slate-600 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all"
                    >
                      <Eye size={14} />
                      Xem
                    </Link>
                    <Link
                      href={`${pathname}/update/${product.id}`}
                      className="flex-1 flex items-center justify-center gap-2 px-3 py-2 text-sm text-slate-600 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-all"
                    >
                      <Edit2 size={14} />
                      Sửa
                    </Link>
                    <button
                      onClick={() => setConfirmDelete(product)}
                      className="flex-1 flex items-center justify-center gap-2 px-3 py-2 text-sm text-slate-600 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-all"
                    >
                      <Trash2 size={14} />
                      Xóa
                    </button>
                  </div>
                </motion.div>
              );
            })}
          </motion.div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex justify-between items-center mt-8"
          >
            <div className="text-sm text-slate-600">
              Trang <span className="font-semibold text-slate-800">{page}</span> của{" "}
              <span className="font-semibold text-slate-800">{totalPages}</span>
            </div>
            <div className="flex gap-2">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setPage(currentPage => Math.max(1, currentPage - 1))}
                disabled={page === 1}
                className="px-4 py-2 rounded-xl border border-slate-200 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-slate-50 transition-all"
              >
                ← Trước
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setPage(currentPage => Math.min(totalPages, currentPage + 1))}
                disabled={page === totalPages}
                className="px-4 py-2 rounded-xl border border-slate-200 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-slate-50 transition-all"
              >
                Sau →
              </motion.button>
            </div>
          </motion.div>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      <AnimatePresence>
        {confirmDelete && (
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
              onClick={() => setConfirmDelete(null)}
            />
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="relative bg-white rounded-2xl p-6 shadow-xl max-w-md w-full mx-auto"
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 bg-rose-50 rounded-xl">
                  <AlertCircle size={24} className="text-rose-600" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-slate-800">Xác nhận xóa</h3>
                  <p className="text-slate-600 text-sm">Thao tác này không thể hoàn tác</p>
                </div>
              </div>

              <p className="text-slate-700 mb-6">
                Bạn có chắc chắn muốn xóa sản phẩm <strong>"{confirmDelete.name}"</strong>?
              </p>

              <div className="flex gap-3 justify-end">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setConfirmDelete(null)}
                  className="px-6 py-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 transition-all"
                >
                  Hủy bỏ
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleDeleteConfirm}
                  className="px-6 py-2 rounded-xl bg-gradient-to-r from-rose-600 to-pink-600 text-white shadow-lg hover:shadow-xl transition-all"
                >
                  Xóa sản phẩm
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}