"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Upload, Image as ImageIcon, Save, Loader2 } from "lucide-react";
import toast, { Toaster } from "react-hot-toast";
import {
  updateCategoryBySlug,
  getCategoryBySlug,
  getAllCategories
} from "../../../../api/apiCategory";

// Hàm chuyển tiếng Việt -> slug với độ chính xác cao
function slugify(str) {
  return str
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/đ/g, "d")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

export default function CategoryUpdatePage({ params }) {
  const { slug } = React.use(params);
  const router = useRouter();

  const [form, setForm] = useState({
    name: "",
    slug: "",
    description: "",
    parent_id: 0,
    status: 1,
  });
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [allCategories, setAllCategories] = useState([]);
  const [initialLoading, setInitialLoading] = useState(true);
  const [isSlugManual, setIsSlugManual] = useState(false);

  // Lấy dữ liệu category theo slug
  useEffect(() => {
    async function fetchData() {
      try {
        setInitialLoading(true);
        console.log("📡 Đang tải category với slug:", slug);

        const response = await getCategoryBySlug(slug);
        console.log("✅ Dữ liệu category nhận được:", response);

        // 🎯 SỬA LỖI: LẤY DATA TỪ RESPONSE.data (nested structure)
        const categoryData = response.data || response;
        console.log("🎯 Category data sau khi xử lý:", categoryData);

        setForm({
          name: categoryData.name ?? "",
          slug: categoryData.slug ?? "",
          description: categoryData.description ?? "",
          parent_id: categoryData.parent_id ?? 0,
          status: categoryData.status ?? 1,
        });

        // 🎯 SỬA LỖI: DÙNG categoryData.image THAY VÌ thumbnail
        if (categoryData.image) {
          const imageUrl = categoryData.image.startsWith("http")
            ? categoryData.image
            : `http://127.0.0.1:8000/storage/${categoryData.image}`;
          setPreview(imageUrl);
          console.log("🖼️ Đã set preview từ image:", imageUrl);
        } else if (response.thumbnail) {
          setPreview(response.thumbnail);
          console.log("🖼️ Đã set preview từ thumbnail:", response.thumbnail);
        }

      } catch (err) {
        console.error("❌ Lỗi tải category:", err);
        console.error("❌ Chi tiết lỗi:", err.response?.data || err.message);
        toast.error("❌ Không tải được dữ liệu danh mục!");
      } finally {
        setInitialLoading(false);
      }
    }

    if (slug) fetchData();
  }, [slug]);

  // Lấy danh sách tất cả category để chọn parent
  useEffect(() => {
    async function fetchAllCategories() {
      try {
        console.log("📡 Đang tải danh sách categories...");
        const data = await getAllCategories();
        console.log("✅ Danh sách categories nhận được:", data);

        const filteredCategories = data.filter(cat => cat.slug !== slug);
        console.log("✅ Danh sách categories sau khi lọc:", filteredCategories);

        setAllCategories(filteredCategories);
      } catch (err) {
        console.error("❌ Lỗi tải danh mục cha:", err);
        console.error("❌ Chi tiết lỗi:", err.response?.data || err.message);
        toast.error("❌ Không tải được danh sách danh mục!");
      }
    }

    if (slug) fetchAllCategories();
  }, [slug]);

  // Tự động cập nhật slug khi name thay đổi (chỉ khi chưa chỉnh sửa thủ công)
  useEffect(() => {
    if (form.name && !isSlugManual) {
      const newSlug = slugify(form.name);
      setForm(prev => ({ ...prev, slug: newSlug }));
    }
  }, [form.name, isSlugManual]);

  const handleChange = (e) => {
    const { name, value, type } = e.target;
    setForm(prev => ({
      ...prev,
      [name]: type === 'number' ? parseInt(value) : value
    }));
  };

  const handleSlugChange = (e) => {
    const value = e.target.value;
    setForm(prev => ({ ...prev, slug: slugify(value) }));
    setIsSlugManual(true);
  };

  const handleImage = (e) => {
    if (e.target.files?.[0]) {
      const file = e.target.files[0];
      if (file.size > 2 * 1024 * 1024) {
        toast.error("❌ Kích thước ảnh không được vượt quá 2MB");
        return;
      }
      setImage(file);
      setPreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      console.log("📤 Data gửi lên server:", {
        name: form.name,
        newSlug: form.slug,
        description: form.description,
        parent_id: form.parent_id,
        status: form.status,
        hasImage: !!image
      });

      await updateCategoryBySlug(slug, {
        name: form.name,
        newSlug: form.slug,
        description: form.description,
        image: image,
        parent_id: form.parent_id,
        status: form.status
      });

      toast.success("🎉 Cập nhật danh mục thành công!");
      setTimeout(() => router.push("/admin/category"), 1200);
    } catch (err) {
      console.error("❌ Lỗi cập nhật:", err);
      const errorMessage = err.response?.data?.message || "Cập nhật thất bại!";
      toast.error(`❌ ${errorMessage}`);
    } finally {
      setLoading(false);
    }
  };

  // 🎯 THÊM DEBUG FORM DATA
  useEffect(() => {
    console.log("🔄 Form data hiện tại:", form);
  }, [form]);

  if (initialLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 flex items-center justify-center">
        <div className="text-center">
          <div className="relative">
            <div className="w-16 h-16 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin mx-auto"></div>
            <div className="w-8 h-8 border-4 border-indigo-100 border-t-indigo-400 rounded-full animate-spin mx-auto absolute top-4 left-4"></div>
          </div>
          <p className="mt-4 text-slate-600 font-medium">Đang tải dữ liệu danh mục...</p>
        </div>
      </div>
    );
  }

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

      {/* Header với gradient tinh tế */}
      <div className="bg-white/80 backdrop-blur-xl border-b border-slate-200/60 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <button
                onClick={() => router.push("/admin/category")}
                className="group flex items-center space-x-2 text-slate-600 hover:text-indigo-600 transition-all duration-300 p-2 rounded-xl hover:bg-indigo-50"
              >
                <ArrowLeft className="w-5 h-5 transition-transform group-hover:-translate-x-1" />
                <span className="font-medium">Quay lại</span>
              </button>
              <div className="w-px h-6 bg-slate-300"></div>
              <div>
                <h1 className="text-2xl font-bold bg-gradient-to-r from-slate-800 to-indigo-600 bg-clip-text text-transparent">
                  Chỉnh sửa Danh Mục: {form.name || "Đang tải..."}
                </h1>
                <p className="text-slate-500 text-sm mt-1">Cập nhật thông tin danh mục sản phẩm</p>
              </div>
            </div>

            <div className="flex items-center space-x-3">
              <div className={`px-3 py-1 rounded-full text-sm font-medium ${form.status === 1
                  ? 'bg-emerald-100 text-emerald-700 border border-emerald-200'
                  : 'bg-amber-100 text-amber-700 border border-amber-200'
                }`}>
                {form.status === 1 ? '🟢 Đang hiển thị' : '🟡 Đang ẩn'}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">

          {/* Form Section - 3/4 width */}
          <div className="lg:col-span-3">
            <div className="bg-white/90 backdrop-blur-sm rounded-3xl shadow-soft border border-white/60 overflow-hidden">

              {/* Form Header */}
              <div className="px-8 py-6 border-b border-slate-100 bg-gradient-to-r from-white to-slate-50">
                <div className="flex items-center space-x-3">
                  <div className="w-2 h-8 bg-gradient-to-b from-indigo-500 to-purple-500 rounded-full"></div>
                  <div>
                    <h2 className="text-xl font-semibold text-slate-800">Thông tin Danh Mục</h2>
                    <p className="text-slate-500 text-sm">Cập nhật thông tin cơ bản của danh mục</p>
                  </div>
                </div>
              </div>

              {/* Form Content */}
              <form onSubmit={handleSubmit} className="p-8 space-y-8">

                {/* Name & Slug Row */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Name Field */}
                  <div className="space-y-3">
                    <label className="flex items-center space-x-2 text-sm font-semibold text-slate-700">
                      <span>Tên danh mục</span>
                      <span className="text-red-400">*</span>
                    </label>
                    <div className="relative group">
                      <input
                        type="text"
                        name="name"
                        value={form.name}
                        onChange={handleChange}
                        required
                        className="w-full px-4 py-3.5 bg-slate-50/50 border border-slate-200 rounded-2xl 
                                 focus:ring-2 focus:ring-indigo-200 focus:border-indigo-400 
                                 transition-all duration-300 placeholder-slate-400
                                 group-hover:bg-white group-hover:border-slate-300
                                 text-slate-700 font-medium"
                        placeholder="Nhập tên danh mục..."
                      />
                    </div>
                  </div>

                  {/* Slug Field */}
                  <div className="space-y-3">
                    <label className="flex items-center space-x-2 text-sm font-semibold text-slate-700">
                      <span>Đường dẫn SEO</span>
                      <span className="text-red-400">*</span>
                    </label>
                    <div className="relative group">
                      <input
                        type="text"
                        name="slug"
                        value={form.slug}
                        onChange={handleSlugChange}
                        required
                        className="w-full px-4 py-3.5 bg-slate-50/50 border border-slate-200 rounded-2xl 
                                 focus:ring-2 focus:ring-indigo-200 focus:border-indigo-400 
                                 transition-all duration-300 placeholder-slate-400
                                 group-hover:bg-white group-hover:border-slate-300
                                 text-slate-700 font-mono text-sm"
                        placeholder="tu-dong-tao-slug"
                      />
                    </div>
                    <p className="text-xs text-slate-500 flex items-center space-x-1">
                      <span>🔗</span>
                      <span>Tự động tạo từ tên, có thể tùy chỉnh</span>
                    </p>
                  </div>
                </div>

                {/* Description Field */}
                <div className="space-y-3">
                  <label className="flex items-center space-x-2 text-sm font-semibold text-slate-700">
                    <span>Mô tả danh mục</span>
                  </label>
                  <div className="relative group">
                    <textarea
                      name="description"
                      value={form.description}
                      onChange={handleChange}
                      rows={4}
                      className="w-full px-4 py-3.5 bg-slate-50/50 border border-slate-200 rounded-2xl 
                               focus:ring-2 focus:ring-indigo-200 focus:border-indigo-400 
                               transition-all duration-300 placeholder-slate-400 resize-none
                               group-hover:bg-white group-hover:border-slate-300
                               text-slate-700 leading-relaxed"
                      placeholder="Mô tả chi tiết về danh mục sản phẩm..."
                    />
                  </div>
                </div>

                {/* Parent & Status Row */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Parent Category */}
                  <div className="space-y-3">
                    <label className="flex items-center space-x-2 text-sm font-semibold text-slate-700">
                      <span>Danh mục cha</span>
                    </label>
                    <div className="relative group">
                      <select
                        name="parent_id"
                        value={form.parent_id}
                        onChange={handleChange}
                        className="w-full px-4 py-3.5 bg-slate-50/50 border border-slate-200 rounded-2xl 
                                 focus:ring-2 focus:ring-indigo-200 focus:border-indigo-400 
                                 transition-all duration-300 appearance-none cursor-pointer
                                 group-hover:bg-white group-hover:border-slate-300
                                 text-slate-700"
                      >
                        <option value={0}>📁 Không có danh mục cha</option>
                        {allCategories.map((cat) => (
                          <option key={cat.id} value={cat.id}>
                            {cat.name}
                          </option>
                        ))}
                      </select>
                      <div className="absolute right-4 top-1/2 transform -translate-y-1/2 pointer-events-none">
                        <div className="w-2 h-2 border-r-2 border-b-2 border-slate-400 rotate-45"></div>
                      </div>
                    </div>
                    <p className="text-xs text-slate-500">
                      Đã tải {allCategories.length} danh mục
                    </p>
                  </div>

                  {/* Status Field */}
                  <div className="space-y-3">
                    <label className="flex items-center space-x-2 text-sm font-semibold text-slate-700">
                      <span>Trạng thái hiển thị</span>
                    </label>
                    <div className="relative group">
                      <select
                        name="status"
                        value={form.status}
                        onChange={handleChange}
                        className="w-full px-4 py-3.5 bg-slate-50/50 border border-slate-200 rounded-2xl 
                                 focus:ring-2 focus:ring-indigo-200 focus:border-indigo-400 
                                 transition-all duration-300 appearance-none cursor-pointer
                                 group-hover:bg-white group-hover:border-slate-300
                                 text-slate-700"
                      >
                        <option value={1}>🌿 Hiển thị công khai</option>
                        <option value={0}>🍂 Tạm ẩn</option>
                      </select>
                      <div className="absolute right-4 top-1/2 transform -translate-y-1/2 pointer-events-none">
                        <div className="w-2 h-2 border-r-2 border-b-2 border-slate-400 rotate-45"></div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Submit Button */}
                <div className="flex justify-end pt-6 border-t border-slate-100">
                  <div className="flex space-x-3">
                    <button
                      type="button"
                      onClick={() => router.push("/admin/category")}
                      disabled={loading}
                      className="px-8 py-3.5 rounded-2xl border border-slate-300 text-slate-600 
                               font-semibold transition-all duration-300 hover:bg-slate-50 
                               hover:border-slate-400 disabled:opacity-50 disabled:cursor-not-allowed
                               hover:shadow-soft"
                    >
                      Hủy bỏ
                    </button>
                    <button
                      type="submit"
                      disabled={loading || !form.name || !form.slug}
                      className="px-8 py-3.5 rounded-2xl bg-gradient-to-r from-indigo-500 to-purple-500 
                               text-white font-semibold transition-all duration-300 
                               hover:from-indigo-600 hover:to-purple-600 hover:shadow-lg 
                               transform hover:scale-105 active:scale-95
                               disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none
                               flex items-center space-x-2"
                    >
                      {loading ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span>Đang lưu...</span>
                        </>
                      ) : (
                        <>
                          <Save className="w-4 h-4" />
                          <span>Lưu thay đổi</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </form>
            </div>
          </div>

          {/* Image Upload Section - 1/4 width */}
          <div className="lg:col-span-1">
            <div className="bg-white/90 backdrop-blur-sm rounded-3xl shadow-soft border border-white/60 p-6 sticky top-24">
              <div className="space-y-6">

                {/* Image Upload Header */}
                <div className="text-center">
                  <div className="w-12 h-12 bg-gradient-to-br from-indigo-100 to-purple-100 rounded-2xl flex items-center justify-center mx-auto mb-3">
                    <ImageIcon className="w-6 h-6 text-indigo-600" />
                  </div>
                  <h3 className="font-semibold text-slate-800">Ảnh đại diện</h3>
                  <p className="text-slate-500 text-sm mt-1">PNG, JPG, WEBP (tối đa 2MB)</p>
                </div>

                {/* Image Upload Area */}
                <div className="space-y-4">
                  <div
                    onClick={() => document.getElementById('image-upload').click()}
                    className="relative group cursor-pointer transition-all duration-500"
                  >
                    <div className={`aspect-square rounded-2xl border-2 border-dashed transition-all duration-500
                      ${preview
                        ? 'border-transparent bg-white'
                        : 'border-slate-300 bg-gradient-to-br from-slate-50 to-slate-100 group-hover:from-indigo-50 group-hover:to-purple-50 group-hover:border-indigo-300'
                      } overflow-hidden`}
                    >
                      {preview ? (
                        <div className="relative w-full h-full">
                          <img
                            src={preview}
                            alt="Preview"
                            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                          />
                          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-all duration-500 flex items-center justify-center">
                            <div className="opacity-0 group-hover:opacity-100 transform translate-y-2 group-hover:translate-y-0 transition-all duration-500">
                              <Upload className="w-8 h-8 text-white drop-shadow-lg" />
                            </div>
                          </div>
                        </div>
                      ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center">
                          <Upload className="w-8 h-8 text-slate-400 mb-3 group-hover:text-indigo-500 transition-colors duration-300" />
                          <p className="text-slate-500 text-sm font-medium group-hover:text-indigo-600 transition-colors duration-300">
                            Nhấn để tải ảnh lên
                          </p>
                          <p className="text-slate-400 text-xs mt-2">
                            Kéo thả hoặc click để chọn
                          </p>
                        </div>
                      )}
                    </div>

                    {/* Glow effect on hover */}
                    <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-indigo-400/0 via-purple-400/0 to-pink-400/0 
                                  group-hover:from-indigo-400/10 group-hover:via-purple-400/5 group-hover:to-pink-400/10 
                                  transition-all duration-700 pointer-events-none"></div>
                  </div>

                  <input
                    id="image-upload"
                    type="file"
                    onChange={handleImage}
                    accept="image/*"
                    className="hidden"
                  />

                  {/* Image Status */}
                  {preview && !image && (
                    <div className="bg-blue-50/80 border border-blue-200 rounded-xl p-3">
                      <p className="text-blue-700 text-xs font-medium flex items-center space-x-2">
                        <span>💡</span>
                        <span>Đang sử dụng ảnh hiện tại</span>
                      </p>
                    </div>
                  )}

                  {image && (
                    <div className="bg-emerald-50/80 border border-emerald-200 rounded-xl p-3">
                      <p className="text-emerald-700 text-xs font-medium flex items-center space-x-2">
                        <span>🔄</span>
                        <span>Ảnh mới đã sẵn sàng</span>
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}