"use client";
import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { createProductStore } from "../../../api/apiProStore";
import { getProducts } from "../../../api/apiProduct";
import { 
  Package, 
  DollarSign, 
  Hash, 
  Plus, 
  ArrowLeft,
  Search,
  Check,
  ChevronDown,
  Loader2,
  Image as ImageIcon
} from "lucide-react";

export default function AddImportPage() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    product_id: "",
    price_root: "",
    qty: "",
  });
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [productsLoading, setProductsLoading] = useState(false);
  const [toast, setToast] = useState({ type: "", text: "", show: false });
  const [showProductDropdown, setShowProductDropdown] = useState(false);
  const [productSearch, setProductSearch] = useState("");
  const dropdownRef = useRef(null);

  // Fetch products on component mount
  useEffect(() => {
    fetchProducts();
  }, []);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowProductDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Filter products based on search
  useEffect(() => {
    if (productSearch) {
      const filtered = products.filter(product => 
        product.name.toLowerCase().includes(productSearch.toLowerCase()) ||
        product.id.toString().includes(productSearch)
      );
      setFilteredProducts(filtered);
    } else {
      setFilteredProducts(products);
    }
  }, [productSearch, products]);

  const fetchProducts = async () => {
    setProductsLoading(true);
    try {
      const data = await getProducts(100);
      // Giả lập dữ liệu ảnh sản phẩm - trong thực tế sẽ lấy từ API
      const productsWithImages = Array.isArray(data) ? data.map(product => ({
        ...product,
        // Giả lập URL ảnh ngẫu nhiên từ picsum.photos
        image: product.image || `https://picsum.photos/100/100?random=${product.id}`
      })) : [];
      
      setProducts(productsWithImages);
      setFilteredProducts(productsWithImages);
    } catch (err) {
      console.error("❌ Lỗi lấy sản phẩm:", err);
      showToast("error", "Lỗi khi tải danh sách sản phẩm");
    } finally {
      setProductsLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleProductSelect = (product) => {
    setFormData(prev => ({
      ...prev,
      product_id: product.id.toString()
    }));
    setProductSearch(product.name);
    setShowProductDropdown(false);
  };

  const showToast = (type, text) => {
    setToast({ type, text, show: true });
    setTimeout(() => setToast({ ...toast, show: false }), 4000);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      product_id: Number(formData.product_id),
      price_root: Number(formData.price_root),
      qty: Number(formData.qty),
    };

    if (!payload.product_id || !payload.price_root || !payload.qty) {
      showToast("error", "Vui lòng điền đầy đủ thông tin hợp lệ");
      return;
    }

    if (payload.price_root <= 0 || payload.qty <= 0) {
      showToast("error", "Giá gốc và số lượng phải lớn hơn 0");
      return;
    }

    setLoading(true);
    try {
      const res = await createProductStore(payload);
      showToast("success", res.message || "Thêm phiếu nhập kho thành công!");
      setFormData({ product_id: "", price_root: "", qty: "" });
      setProductSearch("");

      setTimeout(() => router.push("/admin/product-store"), 1500);

    } catch (err) {
      console.error(err);
      showToast(
        "error",
        err.response?.data?.message || "Thêm phiếu nhập kho thất bại"
      );
    } finally {
      setLoading(false);
    }
  };

  const selectedProduct = products.find(p => p.id.toString() === formData.product_id);

  // Hàm xử lý lỗi ảnh
  const handleImageError = (e) => {
    e.target.src = `https://picsum.photos/100/100?random=${Math.random()}`;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/30 font-sans relative overflow-hidden">
      {/* Background Decoration */}
      <div className="absolute inset-0 bg-grid-slate-100 [mask-image:linear-gradient(0deg,white,rgba(255,255,255,0.6))] -z-10" />
      
      {/* Animated Background Elements */}
      <div className="absolute top-0 left-0 w-72 h-72 bg-blue-200/20 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2 animate-pulse" />
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-indigo-200/20 rounded-full blur-3xl translate-x-1/3 translate-y-1/3 animate-pulse delay-1000" />

      <div className="relative z-10 p-6 max-w-4xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-4 mb-8"
        >
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => router.push("/admin/product-store")}
            className="p-3 bg-white/80 backdrop-blur-sm rounded-2xl shadow-sm border border-white/20 hover:shadow-md transition-all duration-300 group"
          >
            <ArrowLeft className="w-5 h-5 text-gray-600 group-hover:text-blue-600 transition-colors" />
          </motion.button>
          <div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-indigo-700 bg-clip-text text-transparent">
              Thêm Phiếu Nhập Kho
            </h1>
            <p className="text-gray-600 mt-2">Tạo phiếu nhập kho mới cho sản phẩm</p>
          </div>
        </motion.div>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Form Section */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            className="lg:col-span-2"
          >
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-sm border border-white/20 p-8 hover:shadow-md transition-all duration-300">
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Product Selection */}
                <div className="space-y-3">
                  <label className="block text-sm font-semibold text-gray-700 uppercase tracking-wide">
                    Chọn Sản Phẩm
                  </label>
                  <div className="relative" ref={dropdownRef}>
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                      <input
                        type="text"
                        value={productSearch}
                        onChange={(e) => {
                          setProductSearch(e.target.value);
                          setShowProductDropdown(true);
                        }}
                        onFocus={() => setShowProductDropdown(true)}
                        placeholder="Tìm kiếm sản phẩm theo tên hoặc ID..."
                        className="w-full pl-10 pr-10 py-4 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all bg-white/50 placeholder-gray-400"
                      />
                      <ChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                    </div>

                    {/* Product Dropdown với ảnh */}
                    <AnimatePresence>
                      {showProductDropdown && (
                        <motion.div
                          initial={{ opacity: 0, y: -10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -10 }}
                          className="absolute top-full left-0 right-0 mt-2 bg-white/95 backdrop-blur-sm border border-gray-200 rounded-2xl shadow-lg z-50 max-h-80 overflow-y-auto"
                        >
                          {productsLoading ? (
                            <div className="p-6 text-center text-gray-500">
                              <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2" />
                              <p>Đang tải danh sách sản phẩm...</p>
                            </div>
                          ) : filteredProducts.length === 0 ? (
                            <div className="p-6 text-center text-gray-500">
                              <Package className="w-8 h-8 mx-auto mb-2 text-gray-300" />
                              <p>Không tìm thấy sản phẩm phù hợp</p>
                            </div>
                          ) : (
                            filteredProducts.map((product) => (
                              <motion.div
                                key={product.id}
                                whileHover={{ backgroundColor: "rgba(59, 130, 246, 0.05)" }}
                                className={`p-4 border-b border-gray-100 last:border-b-0 cursor-pointer transition-all duration-200 ${
                                  formData.product_id === product.id.toString() 
                                    ? "bg-blue-50 border-l-4 border-l-blue-500" 
                                    : "hover:bg-gray-50"
                                }`}
                                onClick={() => handleProductSelect(product)}
                              >
                                <div className="flex items-center gap-4">
                                  {/* Product Image */}
                                  <div className="flex-shrink-0 relative">
                                    <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-blue-100 to-indigo-100 flex items-center justify-center overflow-hidden border border-gray-200">
                                      {product.image ? (
                                        <img 
                                          src={product.image} 
                                          alt={product.name}
                                          className="w-full h-full object-cover"
                                          onError={handleImageError}
                                        />
                                      ) : (
                                        <ImageIcon className="w-6 h-6 text-gray-400" />
                                      )}
                                    </div>
                                    {formData.product_id === product.id.toString() && (
                                      <div className="absolute -top-1 -right-1 w-5 h-5 bg-blue-500 rounded-full flex items-center justify-center">
                                        <Check className="w-3 h-3 text-white" />
                                      </div>
                                    )}
                                  </div>

                                  {/* Product Info */}
                                  <div className="flex-1 min-w-0">
                                    <div className="flex items-start justify-between">
                                      <div>
                                        <p className="font-semibold text-gray-900 truncate">
                                          {product.name}
                                        </p>
                                        <p className="text-sm text-gray-500 mt-1">
                                          ID: {product.id}
                                        </p>
                                        {product.price && (
                                          <p className="text-sm font-medium text-green-600 mt-1">
                                            {Number(product.price).toLocaleString()}₫
                                          </p>
                                        )}
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              </motion.div>
                            ))
                          )}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                  
                  {/* Selected Product Info với ảnh */}
                  {selectedProduct && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      className="p-4 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl border border-blue-200"
                    >
                      <div className="flex items-center gap-4">
                        <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-blue-100 to-indigo-100 flex items-center justify-center overflow-hidden border border-blue-200 flex-shrink-0">
                          {selectedProduct.image ? (
                            <img 
                              src={selectedProduct.image} 
                              alt={selectedProduct.name}
                              className="w-full h-full object-cover"
                              onError={handleImageError}
                            />
                          ) : (
                            <ImageIcon className="w-6 h-6 text-blue-500" />
                          )}
                        </div>
                        <div className="flex-1">
                          <div className="flex items-start justify-between">
                            <div>
                              <p className="font-semibold text-gray-900 text-lg">
                                {selectedProduct.name}
                              </p>
                              <p className="text-sm text-gray-600 mt-1">
                                ID: {selectedProduct.id}
                              </p>
                              {selectedProduct.price && (
                                <p className="text-sm font-medium text-green-600 mt-1">
                                  Giá bán: {Number(selectedProduct.price).toLocaleString()}₫
                                </p>
                              )}
                            </div>
                            <div className="bg-blue-500 text-white px-2 py-1 rounded-lg text-xs font-semibold">
                              Đã chọn
                            </div>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </div>

                {/* Price Input */}
                <div className="space-y-3">
                  <label className="block text-sm font-semibold text-gray-700 uppercase tracking-wide">
                    Giá Gốc
                  </label>
                  <div className="relative">
                    <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <input
                      type="number"
                      name="price_root"
                      value={formData.price_root}
                      onChange={handleChange}
                      placeholder="Nhập giá gốc sản phẩm"
                      className="w-full pl-10 pr-4 py-4 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all bg-white/50 placeholder-gray-400"
                      min="0"
                      step="0.01"
                    />
                  </div>
                </div>

                {/* Quantity Input */}
                <div className="space-y-3">
                  <label className="block text-sm font-semibold text-gray-700 uppercase tracking-wide">
                    Số Lượng
                  </label>
                  <div className="relative">
                    <Hash className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <input
                      type="number"
                      name="qty"
                      value={formData.qty}
                      onChange={handleChange}
                      placeholder="Nhập số lượng nhập kho"
                      className="w-full pl-10 pr-4 py-4 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all bg-white/50 placeholder-gray-400"
                      min="1"
                    />
                  </div>
                </div>

                {/* Submit Button */}
                <motion.button
                  type="submit"
                  disabled={loading}
                  whileHover={{ scale: loading ? 1 : 1.02 }}
                  whileTap={{ scale: loading ? 1 : 0.98 }}
                  className="w-full bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-bold py-4 px-6 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed group"
                >
                  {loading ? (
                    <div className="flex items-center justify-center gap-2">
                      <Loader2 className="w-5 h-5 animate-spin" />
                      Đang tạo phiếu nhập...
                    </div>
                  ) : (
                    <div className="flex items-center justify-center gap-2">
                      <Plus className="w-5 h-5" />
                      Tạo Phiếu Nhập Kho
                    </div>
                  )}
                </motion.button>
              </form>
            </div>
          </motion.div>

          {/* Info Panel */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="space-y-6"
          >
            {/* Summary Card */}
            <div className="bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl p-6 text-white shadow-lg">
              <h3 className="text-lg font-semibold mb-4">Thông Tin Phiếu Nhập</h3>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-blue-100">Sản phẩm:</span>
                  <span className="font-semibold text-right max-w-[120px] truncate">
                    {selectedProduct ? selectedProduct.name : "Chưa chọn"}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-blue-100">Giá gốc:</span>
                  <span className="font-semibold">
                    {formData.price_root ? `${Number(formData.price_root).toLocaleString()}₫` : "0₫"}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-blue-100">Số lượng:</span>
                  <span className="font-semibold">
                    {formData.qty || "0"}
                  </span>
                </div>
                <div className="border-t border-blue-400/30 pt-3 mt-3">
                  <div className="flex justify-between items-center text-lg">
                    <span className="text-blue-100">Thành tiền:</span>
                    <span className="font-bold">
                      {formData.price_root && formData.qty 
                        ? `${(Number(formData.price_root) * Number(formData.qty)).toLocaleString()}₫`
                        : "0₫"
                      }
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Selected Product Card với ảnh */}
            {selectedProduct && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 shadow-sm border border-white/20"
              >
                <h3 className="text-lg font-semibold text-gray-900 mb-3 flex items-center gap-2">
                  <Package className="w-5 h-5 text-blue-500" />
                  Sản Phẩm Đã Chọn
                </h3>
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-blue-100 to-indigo-100 flex items-center justify-center overflow-hidden border border-gray-200 flex-shrink-0">
                    {selectedProduct.image ? (
                      <img 
                        src={selectedProduct.image} 
                        alt={selectedProduct.name}
                        className="w-full h-full object-cover"
                        onError={handleImageError}
                      />
                    ) : (
                      <ImageIcon className="w-6 h-6 text-gray-400" />
                    )}
                  </div>
                  <div className="flex-1">
                    <p className="font-semibold text-gray-900">{selectedProduct.name}</p>
                    <p className="text-sm text-gray-500 mt-1">ID: {selectedProduct.id}</p>
                    {selectedProduct.category && (
                      <p className="text-xs text-blue-600 bg-blue-50 px-2 py-1 rounded-full mt-1 inline-block">
                        {selectedProduct.category}
                      </p>
                    )}
                  </div>
                </div>
              </motion.div>
            )}

            {/* Tips Card */}
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 shadow-sm border border-white/20">
              <h3 className="text-lg font-semibold text-gray-900 mb-3">💡 Mẹo nhập kho</h3>
              <ul className="space-y-2 text-sm text-gray-600">
                <li className="flex items-start gap-2">
                  <div className="w-2 h-2 bg-blue-500 rounded-full mt-1.5 flex-shrink-0" />
                  Chọn sản phẩm từ danh sách hoặc tìm kiếm theo tên/ID
                </li>
                <li className="flex items-start gap-2">
                  <div className="w-2 h-2 bg-emerald-500 rounded-full mt-1.5 flex-shrink-0" />
                  Giá gốc là giá nhập từ nhà cung cấp
                </li>
                <li className="flex items-start gap-2">
                  <div className="w-2 h-2 bg-purple-500 rounded-full mt-1.5 flex-shrink-0" />
                  Số lượng phải là số nguyên dương
                </li>
              </ul>
            </div>
          </motion.div>
        </div>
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
                <Check className="w-5 h-5" />
              ) : (
                <div className="w-5 h-5 bg-red-500 rounded-full flex items-center justify-center">
                  <span className="text-white text-xs font-bold">!</span>
                </div>
              )}
              <span className="font-medium">{toast.text}</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}