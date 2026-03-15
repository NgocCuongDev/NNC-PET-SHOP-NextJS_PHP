"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter, usePathname } from "next/navigation";
import {
  getProductStores,
  createProductStore,
  deleteProductStore,
  importProductStore,
} from "../../api/apiProStore";
import { getProducts } from "../../api/apiProduct";
import { 
  Upload, 
  Search, 
  Filter, 
  Plus, 
  Trash2, 
  Edit3, 
  Package, 
  DollarSign, 
  Hash, 
  CheckCircle, 
  XCircle,
  Download,
  Eye,
  MoreVertical
} from "lucide-react";

export default function WarehousePage() {
  const [stores, setStores] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [searchProduct, setSearchProduct] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const router = useRouter();
  const pathname = usePathname();
  const [newImport, setNewImport] = useState({
    product_id: "",
    price_root: "",
    qty: "",
  });
  const [toast, setToast] = useState({ show: false, message: "", type: "success" });
  const [showForm, setShowForm] = useState(false);
  const [selectedStore, setSelectedStore] = useState(null);
  const fileInputRef = useRef(null);

  // ================== FETCH STORES ==================
  const fetchStores = async () => {
    setLoading(true);
    try {
      const params = { page, per_page: 10 };
      
      // Sửa lại: gửi search param thay vì product_id
      if (searchProduct) {
        params.search = searchProduct; // Gửi search param để backend xử lý
      }
      
      if (filterStatus) {
        params.status = Number(filterStatus);
      }

      console.log("📦 Fetching stores with params:", params);

      const data = await getProductStores(params);
      setStores(Array.isArray(data?.data) ? data.data : []);
      setTotalPages(data?.last_page || 1);
    } catch (err) {
      console.error("❌ Lỗi lấy danh sách kho:", err);
      setStores([]);
      showToast("Lỗi khi tải dữ liệu kho", "error");
    } finally {
      setLoading(false);
    }
  };

  // ================== FETCH PRODUCTS ==================
  const fetchProducts = async () => {
    try {
      const data = await getProducts(100);
      setProducts(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("❌ Lỗi lấy sản phẩm:", err);
      setProducts([]);
    }
  };

  // ================== USE EFFECTS ==================
  useEffect(() => {
    fetchProducts();
  }, []);

  // Reset page khi search hoặc filter thay đổi
  useEffect(() => {
    setPage(1);
  }, [searchProduct, filterStatus]);

  // Fetch data với debounce
  useEffect(() => {
    const timer = setTimeout(() => {
      fetchStores();
    }, 500);

    return () => clearTimeout(timer);
  }, [page, searchProduct, filterStatus]);

  // ================== CALCULATE STATS ==================
  const calculateStats = () => {
    const totalImports = stores.length;
    const activeImports = stores.filter(item => item.status === 1).length;
    const totalProducts = new Set(stores.map(item => item.product_id)).size;
    const totalValue = stores.reduce((sum, item) => sum + (item.price_root * item.qty), 0);

    return {
      totalImports,
      activeImports,
      totalProducts,
      totalValue
    };
  };

  const stats = calculateStats();

  // ================== CRUD OPERATIONS ==================
  const handleDelete = async (id) => {
    if (confirm("Bạn có chắc muốn xóa phiếu nhập kho này?")) {
      try {
        await deleteProductStore(id);
        fetchStores();
        showToast("Xóa phiếu nhập kho thành công!", "success");
      } catch (err) {
        showToast("Xóa thất bại!", "error");
      }
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    const payload = {
      product_id: Number(newImport.product_id),
      price_root: Number(newImport.price_root),
      qty: Number(newImport.qty),
    };

    if (!payload.product_id || !payload.price_root || !payload.qty) {
      showToast("Vui lòng điền đầy đủ thông tin hợp lệ", "error");
      return;
    }

    try {
      await createProductStore(payload);
      setNewImport({ product_id: "", price_root: "", qty: "" });
      setShowForm(false);
      fetchStores();
      showToast("Thêm phiếu nhập kho thành công!", "success");
    } catch (err) {
      console.error(err);
      showToast("Thêm phiếu nhập kho thất bại!", "error");
    }
  };

  const handleImport = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await importProductStore(formData);
      showToast(res.message || "Import thành công!", "success");
      fetchStores();
    } catch (err) {
      showToast("Import thất bại: " + (err.response?.data?.message || ""), "error");
    } finally {
      e.target.value = null;
    }
  };

  const showToast = (message, type = "success") => {
    setToast({ show: true, message, type });
    setTimeout(() => setToast((prev) => ({ ...prev, show: false })), 4000);
  };

  // ================== ANIMATION VARIANTS ==================
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.5
      }
    }
  };

  // ================== RENDER ==================
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 font-sans relative">
      {/* Main Content */}
      <div className="p-6 max-w-7xl mx-auto">
        {/* Header Section */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex items-center gap-3 mb-2">
            <div className="p-3 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-2xl shadow-lg">
              <Package className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-indigo-700 bg-clip-text text-transparent">
              Quản lý nhập kho
            </h1>
          </div>
          <p className="text-gray-600 text-lg">Quản lý và theo dõi các phiếu nhập kho</p>
        </motion.div>

        {/* Stats Cards */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8"
        >
          {/* Tổng phiếu nhập */}
          <motion.div
            variants={itemVariants}
            className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 shadow-sm border border-white/20 hover:shadow-md transition-all duration-300"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Tổng phiếu nhập</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">{stats.totalImports}</p>
                <p className="text-xs text-gray-500 mt-1">Tổng số phiếu</p>
              </div>
              <div className="p-3 rounded-xl bg-blue-100">
                <Package className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </motion.div>

          {/* Sản phẩm trong kho */}
          <motion.div
            variants={itemVariants}
            className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 shadow-sm border border-white/20 hover:shadow-md transition-all duration-300"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Sản phẩm trong kho</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">{stats.totalProducts}</p>
                <p className="text-xs text-gray-500 mt-1">Loại sản phẩm</p>
              </div>
              <div className="p-3 rounded-xl bg-green-100">
                <Hash className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </motion.div>

          {/* Tổng giá trị */}
          <motion.div
            variants={itemVariants}
            className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 shadow-sm border border-white/20 hover:shadow-md transition-all duration-300"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Tổng giá trị</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">
                  {stats.totalValue.toLocaleString('vi-VN')}₫
                </p>
                <p className="text-xs text-gray-500 mt-1">Tổng giá trị kho</p>
              </div>
              <div className="p-3 rounded-xl bg-purple-100">
                <DollarSign className="w-6 h-6 text-purple-600" />
              </div>
            </div>
          </motion.div>

          {/* Đang hoạt động */}
          <motion.div
            variants={itemVariants}
            className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 shadow-sm border border-white/20 hover:shadow-md transition-all duration-300"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Đang hoạt động</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">{stats.activeImports}</p>
                <p className="text-xs text-gray-500 mt-1">
                  {stats.totalImports > 0 
                    ? `${Math.round((stats.activeImports / stats.totalImports) * 100)}% hoạt động`
                    : 'Chưa có dữ liệu'
                  }
                </p>
              </div>
              <div className="p-3 rounded-xl bg-emerald-100">
                <CheckCircle className="w-6 h-6 text-emerald-600" />
              </div>
            </div>
          </motion.div>
        </motion.div>

        {/* Control Panel */}
        <motion.div
          variants={itemVariants}
          className="bg-white/70 backdrop-blur-sm rounded-2xl p-6 shadow-sm border border-white/20 mb-8"
        >
          <div className="flex flex-wrap gap-4 items-center justify-between">
            {/* Search and Filter */}
            <div className="flex flex-wrap gap-3 items-center flex-1 min-w-[300px]">
              <div className="relative flex-1 min-w-[250px]">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="text"
                  placeholder="Tìm theo Product ID, giá, số lượng..."
                  value={searchProduct}
                  onChange={(e) => setSearchProduct(e.target.value)}
                  onKeyPress={(e) => {
                    if (e.key === 'Enter') {
                      fetchStores();
                    }
                  }}
                  className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all bg-white/50"
                />
              </div>
              
              <div className="relative">
                <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <select
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                  className="pl-10 pr-8 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all bg-white/50 appearance-none"
                >
                  <option value="">Tất cả trạng thái</option>
                  <option value="1">Hoạt động</option>
                  <option value="0">Ngừng bán</option>
                </select>
              </div>

              <button
                onClick={fetchStores}
                className="px-6 py-3 bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 font-semibold hover:scale-105 active:scale-95"
              >
                Tìm kiếm
              </button>

              {/* Nút reset search */}
              {(searchProduct || filterStatus) && (
                <button
                  onClick={() => {
                    setSearchProduct("");
                    setFilterStatus("");
                    setPage(1);
                  }}
                  className="px-4 py-3 text-gray-600 hover:text-gray-800 transition-colors font-medium"
                  title="Reset tìm kiếm"
                >
                  Reset
                </button>
              )}
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setShowForm(!showForm)}
                className="flex items-center gap-2 bg-gradient-to-r from-emerald-500 to-teal-600 text-white px-6 py-3 rounded-xl shadow-lg hover:shadow-xl transition-all font-semibold"
              >
                <Plus className="w-5 h-5" />
                {showForm ? "Đóng form" : "Thêm phiếu nhập"}
              </motion.button>

              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => fileInputRef.current.click()}
                className="flex items-center gap-2 bg-gradient-to-r from-purple-500 to-pink-600 text-white px-6 py-3 rounded-xl shadow-lg hover:shadow-xl transition-all font-semibold"
              >
                <Upload className="w-5 h-5" />
                Import Excel
              </motion.button>
            </div>
          </div>

          <input
            type="file"
            ref={fileInputRef}
            accept=".xlsx,.xls,.csv"
            onChange={handleImport}
            className="hidden"
          />
        </motion.div>

        {/* Add Import Form */}
        <AnimatePresence>
          {showForm && (
            <motion.form
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              onSubmit={handleCreate}
              className="bg-white/80 backdrop-blur-sm border border-white/20 p-6 rounded-2xl shadow-sm mb-8 grid grid-cols-1 md:grid-cols-4 gap-4 overflow-hidden"
            >
              <div className="relative">
                <Package className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <select
                  value={newImport.product_id}
                  onChange={(e) => setNewImport({ ...newImport, product_id: e.target.value })}
                  className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all bg-white"
                  required
                >
                  <option value="">Chọn sản phẩm</option>
                  {products?.map?.((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} — #{p.id}
                    </option>
                  ))}
                </select>
              </div>

              <div className="relative">
                <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="number"
                  placeholder="Giá gốc"
                  value={newImport.price_root}
                  onChange={(e) => setNewImport({ ...newImport, price_root: e.target.value })}
                  className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all"
                  required
                  min="0"
                />
              </div>

              <div className="relative">
                <Hash className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="number"
                  placeholder="Số lượng"
                  value={newImport.qty}
                  onChange={(e) => setNewImport({ ...newImport, qty: e.target.value })}
                  className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all"
                  required
                  min="1"
                />
              </div>

              <div className="flex gap-2">
                <button
                  type="submit"
                  className="flex-1 bg-gradient-to-r from-emerald-500 to-teal-600 text-white px-6 py-3 rounded-xl shadow-lg hover:shadow-xl transition-all font-semibold hover:scale-105 active:scale-95"
                >
                  Thêm mới
                </button>
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="px-4 py-3 border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 transition-all"
                >
                  Hủy
                </button>
              </div>
            </motion.form>
          )}
        </AnimatePresence>

        {/* Table Section */}
        <motion.div
          variants={itemVariants}
          className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-sm border border-white/20 overflow-hidden"
        >
          {/* Table Header */}
          <div className="px-6 py-4 border-b border-gray-200/50 bg-white/50">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-900">Danh sách phiếu nhập kho</h3>
              <span className="text-sm text-gray-500">
                Hiển thị {stores.length} phiếu nhập
              </span>
            </div>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50/80 border-b border-gray-200/50">
                <tr>
                  {["ID", "Sản phẩm", "Giá gốc", "Số lượng", "Trạng thái", "Ngày tạo", "Thao tác"].map((header) => (
                    <th
                      key={header}
                      className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider"
                    >
                      {header}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200/50">
                {loading ? (
                  <tr>
                    <td colSpan="7" className="px-6 py-12 text-center">
                      <div className="flex justify-center">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
                      </div>
                      <p className="text-gray-500 mt-2">Đang tải dữ liệu...</p>
                    </td>
                  </tr>
                ) : stores.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="px-6 py-12 text-center">
                      <Package className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                      <p className="text-gray-500">
                        {searchProduct || filterStatus ? "Không tìm thấy kết quả phù hợp" : "Không có dữ liệu phiếu nhập kho"}
                      </p>
                      <button
                        onClick={() => setShowForm(true)}
                        className="mt-3 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
                      >
                        Thêm phiếu nhập đầu tiên
                      </button>
                    </td>
                  </tr>
                ) : (
                  stores.map((item, index) => {
                    const product = products.find((p) => p.id === item.product_id);
                    return (
                      <motion.tr
                        key={item.id}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: index * 0.05 }}
                        className="hover:bg-gray-50/80 transition-colors duration-200 group"
                      >
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className="text-sm font-medium text-gray-900">#{item.id}</span>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                              <Package className="w-4 h-4 text-blue-600" />
                            </div>
                            <div>
                              <p className="text-sm font-medium text-gray-900">
                                {product ? product.name : `Sản phẩm #${item.product_id}`}
                              </p>
                              <p className="text-xs text-gray-500">ID: {item.product_id}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className="text-sm font-semibold text-green-600">
                            {Number(item.price_root).toLocaleString()}₫
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                            {item.qty} sản phẩm
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span
                            className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${
                              item.status === 1
                                ? "bg-green-100 text-green-800"
                                : "bg-red-100 text-red-800"
                            }`}
                          >
                            {item.status === 1 ? (
                              <>
                                <CheckCircle className="w-3 h-3 mr-1" />
                                Hoạt động
                              </>
                            ) : (
                              <>
                                <XCircle className="w-3 h-3 mr-1" />
                                Ngừng bán
                              </>
                            )}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {item.created_at ? new Date(item.created_at).toLocaleDateString('vi-VN') : 'N/A'}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button
                              onClick={() => handleDelete(item.id)}
                              className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                              title="Xóa"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                            <button
                              className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                              title="Xem chi tiết"
                            >
                              <Eye className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </motion.tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {stores.length > 0 && (
            <div className="px-6 py-4 border-t border-gray-200/50 bg-white/50">
              <div className="flex items-center justify-between">
                <p className="text-sm text-gray-700">
                  Hiển thị <span className="font-medium">{(page - 1) * 10 + 1}</span> đến{" "}
                  <span className="font-medium">{Math.min(page * 10, stores.length)}</span> của{" "}
                  <span className="font-medium">{stores.length}</span> kết quả
                </p>
                <div className="flex gap-2">
                  <button
                    disabled={page <= 1}
                    onClick={() => setPage(p => p - 1)}
                    className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-xl hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                  >
                    Previous
                  </button>
                  <button
                    disabled={page >= totalPages}
                    onClick={() => setPage(p => p + 1)}
                    className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-xl hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                  >
                    Next
                  </button>
                </div>
              </div>
            </div>
          )}
        </motion.div>
      </div>

      {/* Toast Notification */}
      <AnimatePresence>
        {toast.show && (
          <motion.div
            initial={{ opacity: 0, x: 300 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 300 }}
            className={`fixed top-6 right-6 px-6 py-4 rounded-xl shadow-lg border-l-4 ${
              toast.type === "success"
                ? "bg-emerald-50 border-emerald-500 text-emerald-800"
                : "bg-red-50 border-red-500 text-red-800"
            }`}
          >
            <div className="flex items-center gap-3">
              {toast.type === "success" ? (
                <CheckCircle className="w-5 h-5" />
              ) : (
                <XCircle className="w-5 h-5" />
              )}
              <span className="font-medium">{toast.message}</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}