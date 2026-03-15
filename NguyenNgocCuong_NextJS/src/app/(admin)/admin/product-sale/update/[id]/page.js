"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import { motion } from "framer-motion";
import toast, { Toaster } from "react-hot-toast";
import {
  getProductSale,
  getProducts,
  updateProductSale,
} from "../../../../api/apiProSale";
import { IMAGE_URL } from "../../../../../config";

export default function UpdatePromotionPage() {
  const router = useRouter();
  const params = useParams();
  const saleId = params.id;

  const [formData, setFormData] = useState({
    name: "",
    product_id: "",
    price_sale: "",
    date_begin: "",
    date_end: "",
    status: 1,
  });

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [dateError, setDateError] = useState(false);

  const formatDateInput = (dateString) => {
    if (!dateString) return "";
    return dateString.includes("T")
      ? dateString.split("T")[0]
      : dateString.split(" ")[0];
  };

  // ================== VALIDATE DATES ==================
  const validateDates = () => {
    if (formData.date_begin && formData.date_end) {
      const begin = new Date(formData.date_begin);
      const end = new Date(formData.date_end);
      if (begin > end) {
        setDateError(true);
        return false;
      }
    }
    setDateError(false);
    return true;
  };

  // ================== CALCULATE DISCOUNT ==================
  const calculateDiscount = () => {
    const selectedProduct = products.find((p) => p.id == formData.product_id);
    if (!selectedProduct || !formData.price_sale) return null;
    
    const originalPrice = parseFloat(selectedProduct.price_buy);
    const salePrice = parseFloat(formData.price_sale);
    const discount = ((originalPrice - salePrice) / originalPrice) * 100;
    
    return discount > 0 ? discount.toFixed(1) : 0;
  };

  useEffect(() => {
    if (!saleId) {
      toast.error("Không có ID khuyến mãi!");
      setLoading(false);
      return;
    }

    const fetchData = async () => {
      try {
        const sale = await getProductSale(saleId);
        setFormData({
          name: sale.name || "",
          product_id: sale.product_id || "",
          price_sale: sale.price_sale
            ? parseInt(
                sale.price_sale
                  .toString()
                  .replace(/[,\.]00$/, "")
                  .replace(/[^\d]/g, ""),
                10
              )
            : 0,
          date_begin: formatDateInput(sale.date_begin),
          date_end: formatDateInput(sale.date_end),
          status: sale.status ?? 1,
        });

        const productsData = await getProducts();
        setProducts(
          Array.isArray(productsData)
            ? productsData
            : productsData.data || []
        );
      } catch (err) {
        console.error(err);
        toast.error("Không thể tải dữ liệu!");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [saleId]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validation
    if (!formData.name.trim()) {
      toast.error("Vui lòng nhập tên khuyến mãi");
      return;
    }
    if (!formData.product_id) {
      toast.error("Vui lòng chọn sản phẩm");
      return;
    }
    if (!formData.price_sale || parseFloat(formData.price_sale) <= 0) {
      toast.error("Vui lòng nhập giá giảm hợp lệ");
      return;
    }
    if (!formData.date_begin || !formData.date_end) {
      toast.error("Vui lòng chọn đầy đủ ngày bắt đầu và kết thúc");
      return;
    }
    if (!validateDates()) {
      toast.error("Ngày bắt đầu không được sau ngày kết thúc");
      return;
    }

    setSaving(true);
    try {
      const payload = {
        ...formData,
        price_sale: parseInt(formData.price_sale, 10),
      };

      await updateProductSale(saleId, payload);
      toast.success("🎉 Cập nhật khuyến mãi thành công!");
      setTimeout(() => router.push("/admin/product-sale"), 1500);
    } catch (err) {
      console.error(err);
      toast.error("Có lỗi xảy ra khi cập nhật!");
    } finally {
      setSaving(false);
    }
  };

  const selectedProduct = products.find((p) => p.id == formData.product_id);
  const discountPercentage = calculateDiscount();

  if (loading)
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-indigo-600 font-semibold text-lg">Đang tải dữ liệu...</p>
        </div>
      </div>
    );

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 p-6">
      <Toaster 
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: {
            background: '#1f2937',
            color: '#fff',
            borderRadius: '12px',
            padding: '16px',
            fontSize: '14px',
            fontWeight: '500',
          },
        }}
      />
      
      {/* Header */}
      <div className="max-w-6xl mx-auto mb-8">
        <div className="text-center">
          <div className="inline-flex items-center gap-3 mb-4">
            <div className="w-2 h-8 bg-gradient-to-b from-indigo-600 to-purple-600 rounded-full"></div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">
              Cập nhật Khuyến mãi
            </h1>
          </div>
          <p className="text-gray-600 text-lg">Chỉnh sửa thông tin khuyến mãi cho sản phẩm</p>
        </div>
      </div>

      <div className="max-w-6xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Form */}
          <div className="lg:col-span-2">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="bg-white/80 backdrop-blur-lg rounded-3xl shadow-2xl border border-white/20 overflow-hidden"
            >
              <div className="p-1 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500">
                <div className="bg-white rounded-2xl p-8">
                  <form onSubmit={handleSubmit} className="space-y-8">
                    {/* Promotion Name */}
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-3">
                        Tên khuyến mãi *
                      </label>
                      <input
                        type="text"
                        placeholder="Ví dụ: Giảm giá 50% cuối tuần..."
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        className="w-full px-4 py-4 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all duration-200 bg-gray-50/50"
                        required
                      />
                    </div>

                    {/* Product Selection */}
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-3">
                        Chọn sản phẩm *
                      </label>
                      <select
                        value={formData.product_id}
                        onChange={(e) => setFormData({ ...formData, product_id: e.target.value })}
                        className="w-full px-4 py-4 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all duration-200 bg-gray-50/50 appearance-none"
                        required
                      >
                        <option value="">-- Chọn sản phẩm --</option>
                        {products.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.name} - {parseFloat(p.price_buy).toLocaleString()}₫
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Price & Discount */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-3">
                          Giá giảm *
                        </label>
                        <div className="relative">
                          <input
                            type="number"
                            placeholder="0"
                            value={formData.price_sale}
                            onChange={(e) => setFormData({ ...formData, price_sale: e.target.value })}
                            className="w-full px-4 py-4 pl-12 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all duration-200 bg-gray-50/50"
                            required
                            min="0"
                            step="0.01"
                          />
                          <div className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400">
                            ₫
                          </div>
                        </div>
                      </div>

                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-3">
                          Phần trăm giảm giá
                        </label>
                        <div className="w-full px-4 py-4 border border-gray-200 rounded-xl bg-gray-50/50">
                          <div className="text-2xl font-bold text-emerald-600">
                            {discountPercentage ? `${discountPercentage}%` : "0%"}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Date Range */}
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-3">
                        Thời gian áp dụng *
                      </label>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <input
                            type="date"
                            value={formData.date_begin}
                            onChange={(e) => setFormData({ ...formData, date_begin: e.target.value })}
                            onBlur={validateDates}
                            className={`w-full px-4 py-4 border rounded-xl focus:ring-2 transition-all duration-200 bg-gray-50/50 ${
                              dateError 
                                ? "border-red-300 focus:ring-red-500 focus:border-red-500" 
                                : "border-gray-200 focus:ring-indigo-500 focus:border-indigo-500"
                            }`}
                            required
                          />
                        </div>
                        <div>
                          <input
                            type="date"
                            value={formData.date_end}
                            onChange={(e) => setFormData({ ...formData, date_end: e.target.value })}
                            onBlur={validateDates}
                            className={`w-full px-4 py-4 border rounded-xl focus:ring-2 transition-all duration-200 bg-gray-50/50 ${
                              dateError 
                                ? "border-red-300 focus:ring-red-500 focus:border-red-500" 
                                : "border-gray-200 focus:ring-indigo-500 focus:border-indigo-500"
                            }`}
                            required
                          />
                        </div>
                      </div>
                      {dateError && (
                        <div className="mt-2 bg-red-50 border border-red-200 rounded-xl p-3">
                          <p className="text-red-700 text-sm font-medium flex items-center gap-2">
                            <span>⚠️</span>
                            Ngày bắt đầu không được sau ngày kết thúc
                          </p>
                        </div>
                      )}
                    </div>

                    {/* Status Toggle */}
                    <div className="flex items-center justify-between p-6 bg-gradient-to-r from-indigo-50 to-purple-50 rounded-2xl border border-indigo-100">
                      <div>
                        <p className="font-semibold text-gray-900 text-lg">Trạng thái khuyến mãi</p>
                        <p className="text-gray-600 mt-1">
                          {formData.status ? "Đang áp dụng" : "Tạm ngừng"}
                        </p>
                      </div>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input
                          type="checkbox"
                          checked={formData.status === 1}
                          onChange={(e) => setFormData({ ...formData, status: e.target.checked ? 1 : 0 })}
                          className="sr-only peer"
                        />
                        <div className="w-14 h-7 bg-gray-200 peer-focus:ring-4 peer-focus:ring-indigo-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:bg-white after:border-gray-300 after:border after:rounded-full after:h-6 after:w-6 after:transition-all peer-checked:bg-indigo-600"></div>
                      </label>
                    </div>

                    {/* Submit Buttons */}
                    <div className="flex gap-4 pt-6">
                      <motion.button
                        type="button"
                        onClick={() => router.push("/admin/product-sale")}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        className="flex-1 px-6 py-4 border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 transition-all duration-200 font-semibold text-lg"
                      >
                        ← Quay lại
                      </motion.button>
                      <motion.button
                        type="submit"
                        disabled={saving}
                        whileHover={{ scale: saving ? 1 : 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        className="flex-1 px-6 py-4 bg-gradient-to-r from-emerald-500 to-green-600 text-white rounded-xl shadow-lg hover:shadow-xl transition-all duration-200 font-semibold text-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3"
                      >
                        {saving ? (
                          <>
                            <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                            Đang cập nhật...
                          </>
                        ) : (
                          <>
                            <span className="text-xl">💾</span>
                            Lưu thay đổi
                          </>
                        )}
                      </motion.button>
                    </div>
                  </form>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Right Column - Preview */}
          <div className="lg:col-span-1">
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="sticky top-6 space-y-6"
            >
              {/* Product Preview */}
              {selectedProduct ? (
                <div className="bg-white/80 backdrop-blur-lg rounded-3xl shadow-2xl border border-white/20 overflow-hidden">
                  <div className="p-1 bg-gradient-to-r from-blue-500 to-cyan-500">
                    <div className="bg-white rounded-2xl p-6">
                      <div className="text-center mb-4">
                        <h3 className="text-xl font-bold text-gray-900">Xem trước sản phẩm</h3>
                        <p className="text-gray-600 text-sm">Thông tin sản phẩm được chọn</p>
                      </div>
                      
                      <div className="space-y-4">
                        <div className="bg-gray-50 rounded-2xl p-4 text-center">
                          <div className="w-32 h-32 mx-auto bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden mb-3">
                            <img
                              src={`${IMAGE_URL}${selectedProduct.thumbnail}`}
                              alt={selectedProduct.name}
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <h4 className="font-bold text-gray-900 text-lg mb-2">{selectedProduct.name}</h4>
                          
                          <div className="space-y-2">
                            <div className="flex justify-between items-center">
                              <span className="text-gray-600 text-sm">Giá gốc:</span>
                              <span className="text-gray-500 line-through">
                                {parseFloat(selectedProduct.price_buy).toLocaleString()}₫
                              </span>
                            </div>
                            
                            {formData.price_sale && (
                              <>
                                <div className="flex justify-between items-center">
                                  <span className="text-gray-600 text-sm">Giá khuyến mãi:</span>
                                  <span className="text-emerald-600 font-bold text-lg">
                                    {parseFloat(formData.price_sale).toLocaleString()}₫
                                  </span>
                                </div>
                                
                                {discountPercentage > 0 && (
                                  <div className="flex justify-between items-center">
                                    <span className="text-gray-600 text-sm">Tiết kiệm:</span>
                                    <span className="bg-red-100 text-red-800 px-2 py-1 rounded-full text-sm font-bold">
                                      -{discountPercentage}%
                                    </span>
                                  </div>
                                )}
                              </>
                            )}
                          </div>
                        </div>

                        {/* Promotion Details */}
                        <div className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-2xl p-4 border border-purple-100">
                          <h5 className="font-semibold text-gray-900 mb-3">Thông tin khuyến mãi</h5>
                          
                          <div className="space-y-2 text-sm">
                            <div className="flex justify-between">
                              <span className="text-gray-600">Tên:</span>
                              <span className="font-medium text-gray-900 text-right max-w-[120px] truncate">
                                {formData.name || "Chưa có tên"}
                              </span>
                            </div>
                            
                            <div className="flex justify-between">
                              <span className="text-gray-600">Thời gian:</span>
                              <span className="font-medium text-gray-900 text-right">
                                {formData.date_begin && formData.date_end ? (
                                  <>
                                    {new Date(formData.date_begin).toLocaleDateString('vi-VN')} → {" "}
                                    {new Date(formData.date_end).toLocaleDateString('vi-VN')}
                                  </>
                                ) : (
                                  "Chưa chọn"
                                )}
                              </span>
                            </div>
                            
                            <div className="flex justify-between">
                              <span className="text-gray-600">Trạng thái:</span>
                              <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${
                                formData.status 
                                  ? "bg-emerald-100 text-emerald-800" 
                                  : "bg-gray-100 text-gray-800"
                              }`}>
                                <div className={`w-1.5 h-1.5 rounded-full ${
                                  formData.status ? "bg-emerald-500" : "bg-gray-500"
                                }`}></div>
                                {formData.status ? "Đang áp dụng" : "Tạm ngừng"}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="bg-white/80 backdrop-blur-lg rounded-3xl shadow-2xl border border-white/20 p-8 text-center">
                  <div className="w-16 h-16 bg-indigo-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                    <span className="text-2xl">📱</span>
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">Chưa chọn sản phẩm</h3>
                  <p className="text-gray-600 text-sm">Vui lòng chọn sản phẩm để xem thông tin chi tiết</p>
                </div>
              )}

              {/* Quick Stats */}
              <div className="bg-white/80 backdrop-blur-lg rounded-3xl shadow-2xl border border-white/20 p-6">
                <h4 className="font-semibold text-gray-900 mb-4">Thông tin nhanh</h4>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600 text-sm">Tổng sản phẩm:</span>
                    <span className="font-semibold text-gray-900">{products.length}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600 text-sm">Trạng thái form:</span>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      formData.name && formData.product_id && formData.price_sale && formData.date_begin && formData.date_end
                        ? "bg-emerald-100 text-emerald-800"
                        : "bg-yellow-100 text-yellow-800"
                    }`}>
                      {formData.name && formData.product_id && formData.price_sale && formData.date_begin && formData.date_end
                        ? "Hoàn thành"
                        : "Đang điền"}
                    </span>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>

      {/* Background Decorations */}
      <div className="fixed top-0 left-0 w-72 h-72 bg-purple-200 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob"></div>
      <div className="fixed top-0 right-0 w-72 h-72 bg-indigo-200 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob animation-delay-2000"></div>
      <div className="fixed bottom-0 left-1/2 w-72 h-72 bg-pink-200 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob animation-delay-4000"></div>

      <style jsx>{`
        @keyframes blob {
          0% { transform: translate(0px, 0px) scale(1); }
          33% { transform: translate(30px, -50px) scale(1.1); }
          66% { transform: translate(-20px, 20px) scale(0.9); }
          100% { transform: translate(0px, 0px) scale(1); }
        }
        .animate-blob {
          animation: blob 7s infinite;
        }
        .animation-delay-2000 {
          animation-delay: 2s;
        }
        .animation-delay-4000 {
          animation-delay: 4s;
        }
      `}</style>
    </div>
  );
}