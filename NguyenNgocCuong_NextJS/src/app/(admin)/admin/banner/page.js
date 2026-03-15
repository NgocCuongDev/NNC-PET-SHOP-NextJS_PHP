"use client";
import { useState, useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import {
  Pencil,
  Trash2,
  Eye,
  Plus,
  Search,
  Filter,
  Image as ImageIcon,
  Download,
  Upload,
  SlidersHorizontal
} from "lucide-react";
import { getBanners, deleteBanner } from "../../api/apiBanner";
import toast, { Toaster } from "react-hot-toast";

export default function BannerManager() {
  const [banners, setBanners] = useState([]);
  const [pagination, setPagination] = useState({ current: 1, last: 1 });
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [position, setPosition] = useState("all");
  const [status, setStatus] = useState("all");
  const [loading, setLoading] = useState(true);
  const [showFilters, setShowFilters] = useState(false);

  const router = useRouter();
  const pathName = usePathname();

  const positions = [
    { value: "all", label: "🎯 Tất cả vị trí", color: "bg-gray-100 text-gray-700" },
    { value: "slideshow", label: "📷 Slideshow", color: "bg-purple-100 text-purple-700" },
    { value: "sidebar", label: "📌 Sidebar", color: "bg-blue-100 text-blue-700" },
    { value: "top", label: "🔝 Top Banner", color: "bg-green-100 text-green-700" },
    { value: "bottom", label: "🔻 Bottom Banner", color: "bg-orange-100 text-orange-700" },
  ];

  const statusOptions = [
    { value: "all", label: "📊 Tất cả trạng thái", color: "bg-gray-100 text-gray-700" },
    { value: "1", label: "🟢 Đang hiển thị", color: "bg-emerald-100 text-emerald-700" },
    { value: "0", label: "🔴 Đang ẩn", color: "bg-rose-100 text-rose-700" },
  ];

  const fetchBanners = async () => {
    setLoading(true);
    try {
      const params = {
        page,
        search: search || undefined,
        position: position !== "all" ? position : undefined,
        status: status !== "all" ? status : undefined,
      };

      const result = await getBanners(params);

      // 🎯 FIX LỖI: ĐẢM BẢO banners LUÔN LÀ MẢNG
      setBanners(Array.isArray(result.data) ? result.data : []);
      setPagination({
        current: result.current_page || 1,
        last: result.last_page || 1
      });
    } catch (err) {
      console.error("❌ Lỗi lấy banners:", err);
      toast.error("Không thể tải danh sách banner!");
      setBanners([]); // 🎯 SET MẢNG RỖNG KHI CÓ LỖI
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBanners();
  }, [search, page, position, status]);

  const handleDelete = async (id) => {
    if (!confirm("Bạn có chắc chắn muốn xóa banner này?")) return;

    try {
      await deleteBanner(id);
      toast.success("🎉 Xóa banner thành công!");
      fetchBanners();
    } catch (err) {
      console.error("❌ Lỗi xóa banner:", err);
      toast.error("Xóa banner thất bại!");
    }
  };

  const getPositionBadge = (position) => {
    const pos = positions.find(p => p.value === position) || positions[0];
    return (
      <span className={`px-3 py-1.5 rounded-full text-xs font-medium border ${pos.color} border-current/20`}>
        {pos.label}
      </span>
    );
  };

  const getStatusBadge = (status) => {
    const statusObj = statusOptions.find(s => s.value === status.toString()) || statusOptions[0];
    return (
      <span className={`px-3 py-1.5 rounded-full text-xs font-medium border ${statusObj.color} border-current/20`}>
        {statusObj.label}
      </span>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: {
            background: '#fff',
            color: '#334155',
            boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
            borderRadius: '12px',
            border: '1px solid #e2e8f0',
            padding: '16px',
          },
        }}
      />

      {/* Header Navigation */}
      <div className="bg-white/80 backdrop-blur-xl border-b border-slate-200/60 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="w-10 h-10 bg-gradient-to-br from-amber-500 to-orange-500 rounded-2xl flex items-center justify-center">
                <ImageIcon className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold bg-gradient-to-r from-slate-800 to-indigo-600 bg-clip-text text-transparent">
                  Quản Lý Banner
                </h1>
                <p className="text-slate-500 text-sm mt-1">Quản lý các banner quảng cáo và slideshow</p>
              </div>
            </div>

            <button
              onClick={() => router.push("/admin/banner/create")}
              className="px-6 py-3 rounded-2xl bg-gradient-to-r from-emerald-500 to-cyan-500 text-white font-semibold shadow-lg hover:shadow-xl hover:scale-105 transition-all flex items-center gap-2"
            >
              <Plus size={20} />
              Thêm Banner
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Search & Filters Section */}
        <div className="mb-8 bg-white/90 backdrop-blur-sm rounded-3xl shadow-soft border border-white/60 p-6">
          <div className="flex flex-col lg:flex-row gap-4">
            {/* Search Bar */}
            <div className="flex-1 relative group">
              <input
                placeholder="🔍 Tìm kiếm banner theo tên..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                className="w-full pl-12 pr-4 py-3.5 bg-slate-50/50 border border-slate-200 rounded-2xl 
                         focus:ring-2 focus:ring-indigo-200 focus:border-indigo-400 
                         transition-all duration-300 placeholder-slate-400
                         group-hover:bg-white group-hover:border-slate-300
                         text-slate-700 font-medium"
              />
              <Search className="absolute left-4 top-3.5 text-slate-400" size={20} />
            </div>

            {/* Filter Toggle */}
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="px-6 py-3.5 bg-slate-50 border border-slate-200 text-slate-700 rounded-2xl 
                       hover:bg-white hover:border-slate-300 transition-all duration-300
                       flex items-center gap-2 font-medium"
            >
              <SlidersHorizontal size={18} />
              Bộ lọc
            </button>
          </div>

          {/* Advanced Filters */}
          {showFilters && (
            <div className="mt-6 pt-6 border-t border-slate-100 grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Position Filter */}
              <div className="space-y-3">
                <label className="block text-sm font-semibold text-slate-700">
                  Vị trí hiển thị
                </label>
                <select
                  value={position}
                  onChange={(e) => {
                    setPosition(e.target.value);
                    setPage(1);
                  }}
                  className="w-full px-4 py-3 bg-slate-50/50 border border-slate-200 rounded-2xl 
                           focus:ring-2 focus:ring-indigo-200 focus:border-indigo-400 
                           transition-all duration-300 hover:bg-white hover:border-slate-300
                           text-slate-700"
                >
                  {positions.map((pos) => (
                    <option key={pos.value} value={pos.value}>
                      {pos.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Status Filter */}
              <div className="space-y-3">
                <label className="block text-sm font-semibold text-slate-700">
                  Trạng thái
                </label>
                <select
                  value={status}
                  onChange={(e) => {
                    setStatus(e.target.value);
                    setPage(1);
                  }}
                  className="w-full px-4 py-3 bg-slate-50/50 border border-slate-200 rounded-2xl 
                           focus:ring-2 focus:ring-indigo-200 focus:border-indigo-400 
                           transition-all duration-300 hover:bg-white hover:border-slate-300
                           text-slate-700"
                >
                  {statusOptions.map((stat) => (
                    <option key={stat.value} value={stat.value}>
                      {stat.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}
        </div>

        {/* Banners Grid */}
        <div className="bg-white/90 backdrop-blur-sm rounded-3xl shadow-soft border border-white/60 overflow-hidden">
          {/* Loading State */}
          {loading ? (
            <div className="p-12 text-center">
              <div className="flex justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
              </div>
              <p className="text-slate-500 mt-4 font-medium">Đang tải danh sách banner...</p>
            </div>
          ) : (
            <>
              {/* Empty State */}
              {banners.length === 0 ? (
                <div className="p-12 text-center">
                  <div className="w-20 h-20 bg-slate-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                    <ImageIcon className="w-8 h-8 text-slate-400" />
                  </div>
                  <h3 className="text-lg font-semibold text-slate-700 mb-2">Không có banner nào</h3>
                  <p className="text-slate-500 mb-6">Hãy tạo banner đầu tiên để bắt đầu</p>
                  <button
                    onClick={() => router.push("/admin/banner/create")}
                    className="px-6 py-3 rounded-2xl bg-gradient-to-r from-emerald-500 to-cyan-500 text-white font-semibold shadow-lg hover:shadow-xl transition-all flex items-center gap-2 mx-auto"
                  >
                    <Plus size={18} />
                    Tạo Banner Đầu Tiên
                  </button>
                </div>
              ) : (
                /* Banners Table */
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-gradient-to-r from-indigo-50 to-cyan-50 text-indigo-700">
                      <tr>
                        {["Ảnh Banner", "Thông Tin", "Vị Trí", "Trạng Thái", "Thao Tác"].map((header) => (
                          <th key={header} className="p-4 font-semibold text-left whitespace-nowrap">
                            {header}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {banners.map((banner) => (
                        <tr key={banner.id} className="hover:bg-slate-50/50 transition-colors group">
                          {/* Banner Image */}
                          <td className="p-4">
                            <div className="relative group/image">
                              <img
                                src={banner.image_url || banner.image}
                                alt={banner.name}
                                className="w-24 h-16 object-cover rounded-xl shadow-sm transition-transform group-hover/image:scale-105"
                              />
                              <div className="absolute inset-0 bg-black/0 group-hover/image:bg-black/10 rounded-xl transition-all duration-300 flex items-center justify-center">
                                <Eye className="w-4 h-4 text-white opacity-0 group-hover/image:opacity-100 transition-opacity" />
                              </div>
                            </div>
                          </td>

                          {/* Banner Info */}
                          <td className="p-4">
                            <div>
                              <h3 className="font-semibold text-slate-800 group-hover:text-indigo-600 transition-colors">
                                {banner.name}
                              </h3>
                              {banner.link && (
                                <p className="text-slate-500 text-sm mt-1 truncate max-w-xs">
                                  🔗 {banner.link}
                                </p>
                              )}
                              {banner.description && (
                                <p className="text-slate-400 text-xs mt-1 line-clamp-2">
                                  {banner.description}
                                </p>
                              )}
                            </div>
                          </td>

                          {/* Position */}
                          <td className="p-4">
                            {getPositionBadge(banner.position)}
                            {banner.sort_order && (
                              <p className="text-slate-400 text-xs mt-1">
                                Thứ tự: {banner.sort_order}
                              </p>
                            )}
                          </td>

                          {/* Status */}
                          <td className="p-4">
                            {getStatusBadge(banner.status)}
                            <p className="text-slate-400 text-xs mt-1">
                              {new Date(banner.created_at).toLocaleDateString('vi-VN')}
                            </p>
                          </td>

                          {/* Actions */}
                          <td className="p-4">
                            <div className="flex items-center gap-2">
                              <button
                                onClick={() => router.push(`${pathName}/show/${banner.id}`)}
                                className="p-2 rounded-xl bg-rose-50 text-rose-600 hover:bg-rose-100 transition-all duration-300 group/btn"
                                title="Xemr"
                              >
                                <Eye className="w-4 h-4 group-hover/btn:scale-110 transition-transform" />
                              </button>                              
                              <button
                                onClick={() => router.push(`${pathName}/update/${banner.id}`)}
                                className="p-2 rounded-xl bg-blue-50 text-blue-600 hover:bg-blue-100 transition-all duration-300 group/btn"
                                title="Chỉnh sửa"
                              >
                                <Pencil className="w-4 h-4 group-hover/btn:scale-110 transition-transform" />
                              </button>

                              <button
                                onClick={() => handleDelete(banner.id)}
                                className="p-2 rounded-xl bg-rose-50 text-rose-600 hover:bg-rose-100 transition-all duration-300 group/btn"
                                title="Xóa banner"
                              >
                                <Trash2 className="w-4 h-4 group-hover/btn:scale-110 transition-transform" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </>
          )}
        </div>

        {/* Pagination */}
        {banners.length > 0 && (
          <div className="flex justify-center items-center gap-4 mt-8">
            <button
              onClick={() => setPage(p => Math.max(p - 1, 1))}
              disabled={pagination.current === 1}
              className="px-4 py-2.5 rounded-2xl border border-slate-300 text-slate-600 
                       hover:bg-slate-50 hover:border-slate-400 disabled:opacity-40 
                       disabled:cursor-not-allowed transition-all duration-300 
                       flex items-center gap-2 font-medium"
            >
              ← Trang trước
            </button>

            <div className="flex items-center gap-2">
              <span className="px-3 py-1 bg-indigo-100 text-indigo-700 rounded-full text-sm font-medium">
                {pagination.current}
              </span>
              <span className="text-slate-500">/</span>
              <span className="text-slate-500">{pagination.last}</span>
            </div>

            <button
              onClick={() => setPage(p => Math.min(p + 1, pagination.last))}
              disabled={pagination.current === pagination.last}
              className="px-4 py-2.5 rounded-2xl border border-slate-300 text-slate-600 
                       hover:bg-slate-50 hover:border-slate-400 disabled:opacity-40 
                       disabled:cursor-not-allowed transition-all duration-300 
                       flex items-center gap-2 font-medium"
            >
              Trang sau →
            </button>
          </div>
        )}
      </div>
    </div>
  );
}