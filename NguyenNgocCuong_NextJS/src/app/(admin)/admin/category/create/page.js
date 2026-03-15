"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Upload, Save, ArrowLeft, Loader2, Image as ImageIcon, FolderOpen } from "lucide-react";
import toast, { Toaster } from "react-hot-toast";
import { createCategory, getAllCategories } from "../../../api/apiCategory";

// Hàm tạo slug tự động từ tiếng Việt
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

export default function CreateCategory() {
  const router = useRouter();

  const [form, setForm] = useState({
    name: "",
    slug: "",
    description: "",
    parent_id: 0, // 🎯 MẶC ĐỊNH LÀ 0 (KHÔNG PHẢI null)
    status: 1,
  });
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [categories, setCategories] = useState([]);
  const [initialLoading, setInitialLoading] = useState(true);
  const [isSlugManual, setIsSlugManual] = useState(false);

  // Load danh mục cha
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        setInitialLoading(true);
        const data = await getAllCategories();
        setCategories(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error("❌ Lỗi tải danh mục:", err);
        toast.error("❌ Không tải được danh sách danh mục!");
        setCategories([]);
      } finally {
        setInitialLoading(false);
      }
    };
    fetchCategories();
  }, []);

  // Auto slug generation
  useEffect(() => {
    if (form.name && !isSlugManual) {
      const newSlug = slugify(form.name);
      setForm(prev => ({ ...prev, slug: newSlug }));
    }
  }, [form.name, isSlugManual]);

  const handleChange = (e) => {
    const { name, value, type } = e.target;

    // 🎯 XỬ LÝ ĐẶC BIỆT - ĐẢM BẢO LUÔN LÀ NUMBER
    let processedValue = value;

    if (name === 'parent_id' || name === 'status') {
      processedValue = parseInt(value) || 0; // 🎯 CHUYỂN THÀNH NUMBER, MẶC ĐỊNH 0
    }

    setForm(prev => ({
      ...prev,
      [name]: processedValue
    }));
  };

  const handleSlugChange = (e) => {
    const value = e.target.value;
    setForm(prev => ({ ...prev, slug: slugify(value) }));
    setIsSlugManual(true);
  };

  const handleImage = (e) => {
    const file = e.target.files?.[0];
    if (file) {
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
      // 🎯 ĐẢM BẢO TẤT CẢ DATA ĐỀU ĐÚNG ĐỊNH DẠNG
      const submitData = {
        name: form.name.trim(),
        slug: form.slug.trim(),
        description: form.description.trim(),
        image: image,
        status: parseInt(form.status) || 1,
        parent_id: parseInt(form.parent_id) || 0 // 🎯 LUÔN LÀ NUMBER >= 0
      };

      console.log("📤 Data trước khi gửi:", submitData);
      console.log("🔍 parent_id type:", typeof submitData.parent_id, "value:", submitData.parent_id);

      await createCategory(submitData);

      toast.success("🎉 Tạo danh mục thành công!");
      setTimeout(() => router.push("/admin/category"), 1200);
    } catch (err) {
      console.error("❌ Lỗi tạo danh mục:", err);
      const errorMessage = err.response?.data?.message || "Tạo danh mục thất bại!";
      toast.error(`❌ ${errorMessage}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      <Toaster position="top-right" />

      {/* Header Navigation */}
      <div className="bg-white/80 backdrop-blur-xl border-b border-slate-200/60 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <button
                onClick={() => router.push("/admin/category")}
                className="group flex items-center space-x-2 text-slate-600 hover:text-indigo-600 transition-all duration-300 p-2 rounded-xl hover:bg-indigo-50"
              >
                <ArrowLeft className="w-5 h-5 transition-transform group-hover:-translate-x-1" />
                <span className="font-medium">Quay lại danh sách</span>
              </button>
              <div className="w-px h-6 bg-slate-300"></div>
              <div>
                <h1 className="text-2xl font-bold bg-gradient-to-r from-slate-800 to-indigo-600 bg-clip-text text-transparent">
                  Tạo Danh Mục Mới
                </h1>
                <p className="text-slate-500 text-sm mt-1">Thêm danh mục sản phẩm mới vào hệ thống</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-6xl mx-auto px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">

          {/* Form Section */}
          <div className="lg:col-span-3">
            <div className="bg-white/90 backdrop-blur-sm rounded-3xl shadow-soft border border-white/60 overflow-hidden">

              {/* Form Header */}
              <div className="px-8 py-6 border-b border-slate-100 bg-gradient-to-r from-white to-slate-50">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-gradient-to-br from-emerald-500 to-cyan-500 rounded-2xl flex items-center justify-center">
                    <FolderOpen className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h2 className="text-xl font-semibold text-slate-800">Thông tin Danh Mục</h2>
                    <p className="text-slate-500 text-sm">Nhập đầy đủ thông tin để tạo danh mục mới</p>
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
                        placeholder="Ví dụ: Điện thoại di động"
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
                        placeholder="tu-dong-tao-tu-ten"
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
                        disabled={initialLoading}
                      >
                        <option value={0}>📁 Danh mục gốc (không có cha)</option>
                        {categories.map((cat) => (
                          <option key={cat.id} value={cat.id}>
                            {cat.name}
                          </option>
                        ))}
                      </select>
                      <div className="absolute right-4 top-1/2 transform -translate-y-1/2 pointer-events-none">
                        <div className="w-2 h-2 border-r-2 border-b-2 border-slate-400 rotate-45"></div>
                      </div>
                    </div>
                    {initialLoading && (
                      <p className="text-xs text-slate-500">Đang tải danh mục...</p>
                    )}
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
                      className="px-8 py-3.5 rounded-2xl bg-gradient-to-r from-emerald-500 to-cyan-500 
                               text-white font-semibold transition-all duration-300 
                               hover:from-emerald-600 hover:to-cyan-600 hover:shadow-lg 
                               transform hover:scale-105 active:scale-95
                               disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none
                               flex items-center space-x-2"
                    >
                      {loading ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span>Đang tạo...</span>
                        </>
                      ) : (
                        <>
                          <Save className="w-4 h-4" />
                          <span>Tạo danh mục</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </form>
            </div>
          </div>

          {/* Image Upload Section */}
          <div className="lg:col-span-1">
            <div className="bg-white/90 backdrop-blur-sm rounded-3xl shadow-soft border border-white/60 p-6 sticky top-24">
              <div className="space-y-6">

                {/* Image Upload Header */}
                <div className="text-center">
                  <div className="w-12 h-12 bg-gradient-to-br from-amber-100 to-orange-100 rounded-2xl flex items-center justify-center mx-auto mb-3">
                    <ImageIcon className="w-6 h-6 text-amber-600" />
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
                        : 'border-slate-300 bg-gradient-to-br from-slate-50 to-slate-100 group-hover:from-amber-50 group-hover:to-orange-50 group-hover:border-amber-300'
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
                          <Upload className="w-8 h-8 text-slate-400 mb-3 group-hover:text-amber-500 transition-colors duration-300" />
                          <p className="text-slate-500 text-sm font-medium group-hover:text-amber-600 transition-colors duration-300">
                            Nhấn để tải ảnh lên
                          </p>
                          <p className="text-slate-400 text-xs mt-2">
                            Kéo thả hoặc click để chọn
                          </p>
                        </div>
                      )}
                    </div>

                    {/* Glow effect on hover */}
                    <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-amber-400/0 via-orange-400/0 to-red-400/0 
                                  group-hover:from-amber-400/10 group-hover:via-orange-400/5 group-hover:to-red-400/10 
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
                  {preview && (
                    <div className="bg-emerald-50/80 border border-emerald-200 rounded-xl p-3">
                      <p className="text-emerald-700 text-xs font-medium flex items-center space-x-2">
                        <span>🖼️</span>
                        <span>Ảnh đã sẵn sàng</span>
                      </p>
                    </div>
                  )}
                </div>

                {/* Quick Tips */}
                <div className="bg-slate-50/80 border border-slate-200 rounded-xl p-4">
                  <h4 className="text-sm font-semibold text-slate-700 mb-2">💡 Mẹo hay</h4>
                  <ul className="text-xs text-slate-600 space-y-1">
                    <li>• Tên nên ngắn gọn, dễ hiểu</li>
                    <li>• Slug sẽ tự động tạo từ tên</li>
                    <li>• Ảnh tỷ lệ 1:1 sẽ đẹp nhất</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}