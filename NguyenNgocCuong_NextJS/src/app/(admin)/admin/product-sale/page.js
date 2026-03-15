"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  getProductSales,
  createProductSale,
  updateProductSale,
  deleteProductSale,
  importProductSale,
  getProducts
} from "../../api/apiProSale";
import { useRouter, usePathname } from "next/navigation";
import toast, { Toaster } from "react-hot-toast";

const formatDate = (dateString) => {
  if (!dateString) return "";
  const d = new Date(dateString);
  return `${String(d.getDate()).padStart(2, "0")}/${String(
    d.getMonth() + 1
  ).padStart(2, "0")}/${d.getFullYear()}`;
};

const formatCurrency = (amount) => {
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND'
  }).format(amount);
};

const StatusBadge = ({ status }) => (
  <div className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${status
    ? "bg-emerald-100 text-emerald-800 border border-emerald-200"
    : "bg-rose-100 text-rose-800 border border-rose-200"
    }`}>
    <span className={`w-2 h-2 rounded-full mr-2 ${status ? "bg-emerald-500" : "bg-rose-500"
      }`}></span>
    {status ? "Đang áp dụng" : "Hết hạn"}
  </div>
);

const LoadingSkeleton = () => (
  <>
    {[...Array(6)].map((_, i) => (
      <tr key={i} className="animate-pulse">
        <td className="px-6 py-4"><div className="h-4 bg-gray-200 rounded w-8"></div></td>
        <td className="px-6 py-4"><div className="h-4 bg-gray-200 rounded w-32"></div></td>
        <td className="px-6 py-4"><div className="h-4 bg-gray-200 rounded w-24"></div></td>
        <td className="px-6 py-4"><div className="h-4 bg-gray-200 rounded w-20"></div></td>
        <td className="px-6 py-4"><div className="h-4 bg-gray-200 rounded w-16"></div></td>
        <td className="px-6 py-4"><div className="h-4 bg-gray-200 rounded w-16"></div></td>
        <td className="px-6 py-4"><div className="h-6 bg-gray-200 rounded w-20"></div></td>
        <td className="px-6 py-4"><div className="h-8 bg-gray-200 rounded w-24"></div></td>
      </tr>
    ))}
  </>
);

export default function PromotionPage() {
  const [sales, setSales] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [page, setPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [importModalOpen, setImportModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    id: null,
    name: "",
    product_id: "",
    price_sale: "",
    date_begin: "",
    date_end: "",
    status: 1,
  });
  const [importFile, setImportFile] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const router = useRouter();
  const pathName = usePathname();

  // ================== FETCH DATA ==================
  const fetchSales = async () => {
    setLoading(true);
    try {
      const res = await getProductSales({ page, search, status: statusFilter });
      setSales(res.data);
      setLastPage(res.last_page);
    } catch (err) {
      console.error(err);
      toast.error("Lỗi khi tải dữ liệu khuyến mãi");
    }
    setLoading(false);
  };

  const fetchProducts = async () => {
    try {
      const res = await getProducts();
      setProducts(res.data || res);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchSales();
    fetchProducts();
  }, [page, search, statusFilter]);

  // ================== FORM SUBMIT ==================
  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      if (formData.id) {
        await updateProductSale(formData.id, formData);
        toast.success("Cập nhật khuyến mãi thành công! 🎉");
      } else {
        await createProductSale(formData);
        toast.success("Tạo khuyến mãi thành công! 🎉");
      }
      closeModal();
      fetchSales();
    } catch (err) {
      console.error(err);
      toast.error("Có lỗi xảy ra khi lưu khuyến mãi");
    } finally {
      setIsSubmitting(false);
    }
  };

  const closeModal = () => {
    setModalOpen(false);
    setFormData({
      id: null,
      name: "",
      product_id: "",
      price_sale: "",
      date_begin: "",
      date_end: "",
      status: 1,
    });
  };

  const openEditModal = (sale) => {
    setFormData({
      id: sale.id,
      name: sale.name,
      product_id: sale.product_id,
      price_sale: sale.price_sale,
      date_begin: sale.date_begin.split('T')[0],
      date_end: sale.date_end.split('T')[0],
      status: sale.status,
    });
    setModalOpen(true);
  };

  // ================== DELETE ==================
  const handleDelete = async (id) => {
    if (confirm("Bạn có chắc muốn xóa khuyến mãi này?")) {
      try {
        await deleteProductSale(id);
        toast.success("Xóa khuyến mãi thành công!");
        fetchSales();
      } catch (err) {
        toast.error("Lỗi khi xóa khuyến mãi");
      }
    }
  };

  // ================== IMPORT ==================
  const handleImport = async () => {
    if (!importFile) {
      toast.error("Vui lòng chọn file Excel trước!");
      return;
    }

    try {
      setIsSubmitting(true);
      const result = await importProductSale(importFile);

      if (result.errors && result.errors.length > 0) {
        // Hiển thị lỗi chi tiết
        toast.error(`Import hoàn thành với ${result.errors.length} lỗi`);
        console.log('Chi tiết lỗi:', result.errors);

        // Hiển thị từng lỗi
        result.errors.forEach((error, index) => {
          setTimeout(() => {
            toast.error(error, { duration: 5000 });
          }, index * 1000);
        });
      } else {
        toast.success(result.message || "Import khuyến mãi thành công! 🎉");
      }

      setImportModalOpen(false);
      setImportFile(null);
      fetchSales();
    } catch (err) {
      if (err.response?.data?.errors) {
        // Hiển thị lỗi từ server
        err.response.data.errors.forEach(error => {
          toast.error(error);
        });
      } else {
        toast.error("Import thất bại: " + (err.response?.data?.message || err.message));
      }
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  // ================== PAGINATION ==================
  const Pagination = () => (
    <div className="flex items-center justify-between mt-6">
      <div className="text-sm text-gray-600">
        Trang {page} của {lastPage} • Tổng {sales.length} khuyến mãi
      </div>
      <div className="flex gap-2">
        <button
          onClick={() => setPage(p => Math.max(1, p - 1))}
          disabled={page === 1}
          className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
        >
          <span>←</span>
          Trước
        </button>
        <div className="flex gap-1">
          {[...Array(Math.min(5, lastPage))].map((_, i) => {
            const pageNum = page <= 3 ? i + 1 : page - 2 + i;
            if (pageNum > lastPage) return null;
            return (
              <button
                key={pageNum}
                onClick={() => setPage(pageNum)}
                className={`w-10 h-10 rounded-lg transition-all ${page === pageNum
                  ? "bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-lg"
                  : "border border-gray-300 hover:bg-gray-50"
                  }`}
              >
                {pageNum}
              </button>
            );
          })}
        </div>
        <button
          onClick={() => setPage(p => Math.min(lastPage, p + 1))}
          disabled={page === lastPage}
          className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
        >
          Tiếp
          <span>→</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-6">
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: {
            background: '#363636',
            color: '#fff',
            borderRadius: '12px',
            padding: '16px',
            fontSize: '14px',
            fontWeight: '500',
          },
          success: {
            iconTheme: {
              primary: '#10b981',
              secondary: '#fff',
            },
          },
          error: {
            iconTheme: {
              primary: '#ef4444',
              secondary: '#fff',
            },
          },
        }}
      />

      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-2 h-8 bg-gradient-to-b from-indigo-600 to-purple-600 rounded-full"></div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">
            Quản lý Khuyến mãi
          </h1>
        </div>
        <p className="text-gray-600 ml-5">Quản lý chương trình khuyến mãi và giảm giá sản phẩm</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Tổng khuyến mãi</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">{sales.length}</p>
            </div>
            <div className="w-12 h-12 bg-indigo-100 rounded-xl flex items-center justify-center">
              <span className="text-2xl">🎯</span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Đang áp dụng</p>
              <p className="text-2xl font-bold text-emerald-600 mt-1">
                {sales.filter(s => s.status).length}
              </p>
            </div>
            <div className="w-12 h-12 bg-emerald-100 rounded-xl flex items-center justify-center">
              <span className="text-2xl">🟢</span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Hết hạn</p>
              <p className="text-2xl font-bold text-rose-600 mt-1">
                {sales.filter(s => !s.status).length}
              </p>
            </div>
            <div className="w-12 h-12 bg-rose-100 rounded-xl flex items-center justify-center">
              <span className="text-2xl">🔴</span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Trang hiện tại</p>
              <p className="text-2xl font-bold text-purple-600 mt-1">{page}/{lastPage}</p>
            </div>
            <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center">
              <span className="text-2xl">📄</span>
            </div>
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6 mb-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="flex flex-1 gap-3">
            <div className="flex-1 relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <svg className="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
              <input
                type="text"
                placeholder="Tìm kiếm theo tên khuyến mãi hoặc sản phẩm..."
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all duration-200"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <select
              className="px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all duration-200 min-w-[180px]"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="">Tất cả trạng thái</option>
              <option value="1">🟢 Đang áp dụng</option>
              <option value="0">🔴 Hết hạn</option>
            </select>
          </div>

          <div className="flex gap-3">
            <button
              onClick={() => router.push(`${pathName}/create`)}
              className="px-6 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl shadow-lg hover:shadow-xl transition-all duration-200 flex items-center gap-2 font-medium hover:scale-105 active:scale-95"
            >
              <span>+</span>
              Tạo khuyến mãi
            </button>

            <button
              onClick={() => setImportModalOpen(true)}
              className="px-6 py-3 bg-gradient-to-r from-emerald-500 to-green-600 text-white rounded-xl shadow-lg hover:shadow-xl transition-all duration-200 flex items-center gap-2 font-medium hover:scale-105 active:scale-95"
            >
              <span>📤</span>
              Import Excel
            </button>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-gradient-to-r from-gray-50 to-gray-100 border-b border-gray-200">
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">ID</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Khuyến mãi</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Sản phẩm</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Giá giảm</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Bắt đầu</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Kết thúc</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Trạng thái</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Hành động</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {loading ? (
                <LoadingSkeleton />
              ) : sales.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-6 py-12 text-center">
                    <div className="flex flex-col items-center justify-center">
                      <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                        <span className="text-2xl">📦</span>
                      </div>
                      <p className="text-gray-500 text-lg font-medium">Không có khuyến mãi nào</p>
                      <p className="text-gray-400 mt-1">Hãy tạo khuyến mãi đầu tiên của bạn</p>
                    </div>
                  </td>
                </tr>
              ) : (
                sales.map((sale) => (
                  <tr
                    key={`sale-${sale.id}`}
                    className="hover:bg-gray-50 transition-all duration-200 group"
                  >
                    <td className="px-6 py-4">
                      <span className="inline-flex items-center justify-center w-8 h-8 bg-indigo-100 text-indigo-600 rounded-lg text-sm font-medium">
                        #{sale.id}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div>
                        <div className="font-semibold text-gray-900 group-hover:text-indigo-600 transition-colors">
                          {sale.name}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm text-gray-600">{sale.product?.name}</div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-bold text-emerald-600">
                        {formatCurrency(sale.price_sale)}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm text-gray-600">{formatDate(sale.date_begin)}</div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm text-gray-600">{formatDate(sale.date_end)}</div>
                    </td>
                    <td className="px-6 py-4">
                      <StatusBadge status={sale.status} />
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex gap-2">
                        <button
                          onClick={() => router.push(`${pathName}/update/${sale.id}`)}
                          className="px-4 py-2 bg-indigo-50 text-indigo-600 rounded-lg hover:bg-indigo-100 transition-all duration-200 flex items-center gap-2 text-sm font-medium group/btn"
                        >
                          <span>✏️</span>
                          Sửa
                        </button>
                        <button
                          onClick={() => handleDelete(sale.id)}
                          className="px-4 py-2 bg-rose-50 text-rose-600 rounded-lg hover:bg-rose-100 transition-all duration-200 flex items-center gap-2 text-sm font-medium group/btn"
                        >
                          <span>🗑️</span>
                          Xóa
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {sales.length > 0 && <Pagination />}
      </div>

      {/* Create/Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-60 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold text-gray-900">
                  {formData.id ? "Cập nhật khuyến mãi" : "Tạo khuyến mãi mới"}
                </h2>
                <button
                  onClick={closeModal}
                  className="w-8 h-8 rounded-lg hover:bg-gray-100 flex items-center justify-center transition-colors"
                >
                  <span className="text-2xl text-gray-500">×</span>
                </button>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Tên khuyến mãi *
                  </label>
                  <input
                    type="text"
                    placeholder="Nhập tên khuyến mãi..."
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all duration-200"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Sản phẩm *
                  </label>
                  <select
                    value={formData.product_id}
                    onChange={(e) => setFormData({ ...formData, product_id: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all duration-200"
                    required
                  >
                    <option value="">Chọn sản phẩm</option>
                    {products.map((product) => (
                      <option key={product.id} value={product.id}>
                        {product.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Giá giảm *
                  </label>
                  <input
                    type="number"
                    placeholder="Nhập giá giảm..."
                    value={formData.price_sale}
                    onChange={(e) => setFormData({ ...formData, price_sale: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all duration-200"
                    required
                    min="0"
                  />
                </div>

                <div className="flex items-center space-x-3 pt-6">
                  <label className="flex items-center space-x-3 cursor-pointer">
                    <div className="relative">
                      <input
                        type="checkbox"
                        checked={formData.status}
                        onChange={(e) => setFormData({ ...formData, status: e.target.checked ? 1 : 0 })}
                        className="sr-only"
                      />
                      <div className={`w-12 h-6 rounded-full transition-colors duration-200 ${formData.status ? 'bg-emerald-500' : 'bg-gray-300'
                        }`}>
                        <div className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-transform duration-200 ${formData.status ? 'transform translate-x-7' : 'transform translate-x-1'
                          }`}></div>
                      </div>
                    </div>
                    <span className="text-sm font-medium text-gray-700">
                      {formData.status ? 'Đang áp dụng' : 'Tạm ngừng'}
                    </span>
                  </label>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Ngày bắt đầu *
                  </label>
                  <input
                    type="date"
                    value={formData.date_begin}
                    onChange={(e) => setFormData({ ...formData, date_begin: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all duration-200"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Ngày kết thúc *
                  </label>
                  <input
                    type="date"
                    value={formData.date_end}
                    onChange={(e) => setFormData({ ...formData, date_end: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all duration-200"
                    required
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-6 border-t border-gray-200">
                <button
                  type="button"
                  onClick={closeModal}
                  className="px-6 py-3 border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 transition-all duration-200 font-medium"
                  disabled={isSubmitting}
                >
                  Hủy bỏ
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-6 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl shadow-lg hover:shadow-xl transition-all duration-200 font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                >
                  {isSubmitting ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      Đang xử lý...
                    </>
                  ) : formData.id ? (
                    "Cập nhật khuyến mãi"
                  ) : (
                    "Tạo khuyến mãi"
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Import Modal - Phiên bản Premium */}
      {importModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-lg">
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            className="bg-white rounded-3xl shadow-2xl w-full max-w-2xl overflow-hidden border border-white/20"
          >
            {/* Header với gradient */}
            <div className="relative p-6 bg-gradient-to-r from-emerald-500 to-green-600 text-white">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-sm">
                    <span className="text-2xl">📤</span>
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold">Import Khuyến Mãi</h2>
                    <p className="text-emerald-100 text-sm mt-1">Tải lên file Excel để import dữ liệu</p>
                  </div>
                </div>
                <button
                  onClick={() => {
                    setImportModalOpen(false);
                    setImportFile(null);
                  }}
                  className="w-10 h-10 rounded-xl bg-white/20 hover:bg-white/30 transition-all duration-200 flex items-center justify-center backdrop-blur-sm"
                >
                  <span className="text-lg">×</span>
                </button>
              </div>
            </div>

            {/* Content */}
            <div className="p-8">
              <div className="space-y-6">
                {/* Drop Zone */}
                <div
                  className={`border-3 border-dashed rounded-2xl p-8 text-center transition-all duration-300 cursor-pointer group
              ${importFile
                      ? 'border-emerald-300 bg-emerald-50'
                      : 'border-gray-300 bg-gray-50/50 hover:border-emerald-400 hover:bg-emerald-50/30'
                    }`}
                  onDragOver={(e) => {
                    e.preventDefault();
                    e.currentTarget.classList.add('border-emerald-400', 'bg-emerald-50');
                  }}
                  onDragLeave={(e) => {
                    e.preventDefault();
                    if (!importFile) {
                      e.currentTarget.classList.remove('border-emerald-400', 'bg-emerald-50');
                    }
                  }}
                  onDrop={(e) => {
                    e.preventDefault();
                    const files = e.dataTransfer.files;
                    if (files.length > 0 && (files[0].type.includes('excel') || files[0].type.includes('spreadsheet') || files[0].name.endsWith('.xlsx') || files[0].name.endsWith('.csv'))) {
                      setImportFile(files[0]);
                    } else {
                      toast.error('Vui lòng chọn file Excel hoặc CSV');
                    }
                  }}
                >
                  <input
                    type="file"
                    accept=".xlsx,.xls,.csv"
                    onChange={(e) => setImportFile(e.target.files?.[0] || null)}
                    className="hidden"
                    id="importFile"
                  />
                  <label htmlFor="importFile" className="cursor-pointer">
                    <div className="w-20 h-20 mx-auto mb-4 bg-gradient-to-br from-emerald-100 to-green-100 rounded-3xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                      <span className="text-3xl">📄</span>
                    </div>

                    <div className="space-y-2">
                      <h3 className="text-lg font-semibold text-gray-900">
                        {importFile ? 'File đã sẵn sàng' : 'Kéo thả file vào đây'}
                      </h3>
                      <p className="text-gray-600 text-sm">
                        {importFile
                          ? 'Click để chọn file khác'
                          : 'Hoặc click để chọn file từ máy tính'
                        }
                      </p>
                      <div className="flex items-center justify-center gap-2 text-xs text-gray-500">
                        <span>Định dạng hỗ trợ: .xlsx, .xls, .csv</span>
                      </div>
                    </div>
                  </label>
                </div>

                {/* File Preview */}
                {importFile && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    className="bg-gradient-to-r from-emerald-50 to-green-50 rounded-2xl p-6 border border-emerald-200"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-white rounded-xl shadow-sm border border-emerald-200 flex items-center justify-center">
                          <span className="text-xl">📊</span>
                        </div>
                        <div>
                          <h4 className="font-semibold text-gray-900">{importFile.name}</h4>
                          <div className="flex items-center gap-4 text-sm text-gray-600 mt-1">
                            <span>{(importFile.size / 1024).toFixed(1)} KB</span>
                            <span>•</span>
                            <span>{importFile.type || 'application/octet-stream'}</span>
                          </div>
                        </div>
                      </div>
                      <button
                        onClick={() => setImportFile(null)}
                        className="w-8 h-8 rounded-lg bg-white hover:bg-gray-100 border border-gray-300 flex items-center justify-center transition-colors"
                      >
                        <span className="text-gray-500 hover:text-gray-700">×</span>
                      </button>
                    </div>

                    {/* Progress bar simulation */}
                    <div className="mt-4">
                      <div className="flex justify-between text-sm text-gray-600 mb-2">
                        <span>Đã chọn file</span>
                        <span>100%</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div className="bg-emerald-500 h-2 rounded-full w-full"></div>
                      </div>
                    </div>
                  </motion.div>
                )}

                {/* Instructions */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-blue-50 border border-blue-200 rounded-2xl p-4">
                    <div className="flex items-center gap-3 mb-2">
                      <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                        <span className="text-blue-600">💡</span>
                      </div>
                      <h5 className="font-semibold text-blue-900">Hướng dẫn</h5>
                    </div>
                    <ul className="text-sm text-blue-800 space-y-1">
                      <li>• File cần có cấu trúc cột chuẩn</li>
                      <li>• Đảm bảo định dạng ngày tháng đúng</li>
                      <li>• Kiểm tra dữ liệu trước khi import</li>
                    </ul>
                  </div>

                  <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4">
                    <div className="flex items-center gap-3 mb-2">
                      <div className="w-8 h-8 bg-amber-100 rounded-lg flex items-center justify-center">
                        <span className="text-amber-600">⚠️</span>
                      </div>
                      <h5 className="font-semibold text-amber-900">Lưu ý</h5>
                    </div>
                    <ul className="text-sm text-amber-800 space-y-1">
                      <li>• File không quá 10MB</li>
                      <li>• Tối đa 1000 dòng dữ liệu</li>
                      <li>• Sao lưu dữ liệu trước khi import</li>
                    </ul>
                  </div>
                </div>

                {/* Template Download */}
                <div className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-2xl p-4 border border-purple-200">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-white rounded-xl shadow-sm border border-purple-200 flex items-center justify-center">
                        <span className="text-purple-600">📥</span>
                      </div>
                      <div>
                        <p className="font-semibold text-gray-900">Tải file mẫu</p>
                        <p className="text-sm text-gray-600">Tải template chuẩn để đảm bảo import thành công</p>
                      </div>
                    </div>
                    <button
                      onClick={() => toast.success('Đang tải file mẫu...')}
                      className="px-4 py-2 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-xl hover:shadow-lg transition-all duration-200 font-medium"
                    >
                      Tải về
                    </button>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex justify-end gap-3 mt-8 pt-6 border-t border-gray-200">
                <button
                  onClick={() => {
                    setImportModalOpen(false);
                    setImportFile(null);
                  }}
                  className="px-6 py-3 border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 transition-all duration-200 font-medium flex items-center gap-2"
                >
                  <span>←</span>
                  Hủy bỏ
                </button>
                <button
                  onClick={handleImport}
                  disabled={!importFile || isSubmitting}
                  className="px-6 py-3 bg-gradient-to-r from-emerald-500 to-green-600 text-white rounded-xl shadow-lg hover:shadow-xl transition-all duration-200 font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 relative overflow-hidden group"
                >
                  {/* Animated background */}
                  <div className="absolute inset-0 bg-gradient-to-r from-emerald-600 to-green-700 transform scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left"></div>

                  {/* Content */}
                  <div className="relative z-10 flex items-center gap-2">
                    {isSubmitting ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                        Đang import...
                      </>
                    ) : (
                      <>
                        <span className="text-lg">🚀</span>
                        Bắt đầu Import
                      </>
                    )}
                  </div>
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}