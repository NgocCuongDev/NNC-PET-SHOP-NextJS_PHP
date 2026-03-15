"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import { getPostById, updatePost } from "../../../../api/apiPost";
import { getTopics } from "../../../../api/apiTopic";
import { IMAGE_URL } from "../../../../../config";

// Hàm tạo slug từ title
const slugify = (str) => {
  return str
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
};

export default function UpdatePostPage() {
  const router = useRouter();
  const { id } = useParams();

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [topics, setTopics] = useState([]);
  const [previewImage, setPreviewImage] = useState(null);
  const [errors, setErrors] = useState({});
  const [activeTab, setActiveTab] = useState("basic");

  const [form, setForm] = useState({
    title: "",
    topic_id: "",
    description: "",
    content: "",
    post_type: "post",
    status: 1,
    image: null,
    slug: "",
  });

  // Lấy dữ liệu ban đầu
  useEffect(() => {
    async function fetchData() {
      try {
        const [postRes, topicRes] = await Promise.all([
          getPostById(id),
          getTopics({ per_page: 100 }),
        ]);

        if (postRes.success && postRes.data) {
          setForm({
            title: postRes.data.title || "",
            topic_id: postRes.data.topic_id || "",
            description: postRes.data.description || "",
            content: postRes.data.content || "",
            post_type: postRes.data.post_type || "post",
            status: postRes.data.status ?? 1,
            image: postRes.data.image || null,
            slug: postRes.data.slug || "",
          });

          if (postRes.data.image) {
            setPreviewImage(
              postRes.data.image.startsWith('http') 
                ? postRes.data.image 
                : `${IMAGE_URL}/${postRes.data.image}`
            );
          }
        }

        if (topicRes.success) {
          setTopics(topicRes.data || []);
        }
      } catch (error) {
        console.error("❌ Lỗi khi load dữ liệu:", error);
      } finally {
        setLoading(false);
      }
    }
    if (id) fetchData();
  }, [id]);

  // Xử lý thay đổi input
  const handleChange = (e) => {
    const { name, value } = e.target;
    let newForm = { ...form, [name]: value };

    if (name === "title") {
      newForm.slug = slugify(value);
    }

    setForm(newForm);
    
    // Clear error khi user bắt đầu nhập
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: "" }));
    }
  };

  // Xử lý upload ảnh
  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Validate file type và size
      const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
      const maxSize = 2 * 1024 * 1024; // 2MB
      
      if (!validTypes.includes(file.type)) {
        setErrors(prev => ({ ...prev, image: "Chỉ chấp nhận file JPG, JPEG, PNG, WebP" }));
        return;
      }
      
      if (file.size > maxSize) {
        setErrors(prev => ({ ...prev, image: "Kích thước file tối đa 2MB" }));
        return;
      }

      setForm((prev) => ({ ...prev, image: file }));
      setPreviewImage(URL.createObjectURL(file));
      setErrors(prev => ({ ...prev, image: "" }));
    }
  };

  // Xóa ảnh
  const handleRemoveImage = () => {
    setForm(prev => ({ ...prev, image: null }));
    setPreviewImage(null);
  };

  // Validate form
  const validateForm = () => {
    const newErrors = {};
    
    if (!form.title.trim()) newErrors.title = "Tiêu đề không được để trống";
    if (!form.topic_id) newErrors.topic_id = "Vui lòng chọn chủ đề";
    if (!form.content.trim()) newErrors.content = "Nội dung không được để trống";
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Submit update
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      setActiveTab("basic");
      return;
    }

    setSubmitting(true);
    try {
      const result = await updatePost(id, form);
      if (result.success) {
        // Hiển thị thông báo thành công
        alert("✅ Cập nhật bài viết thành công!");
        router.push("/admin/post");
      } else {
        throw new Error(result.error?.message || "Cập nhật thất bại");
      }
    } catch (error) {
      console.error("❌ Lỗi cập nhật:", error);
      alert("❌ Cập nhật thất bại! Vui lòng thử lại.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50/30 to-indigo-50/20 flex items-center justify-center">
        <div className="text-center">
          <div className="relative">
            <div className="w-20 h-20 border-4 border-blue-200 rounded-full animate-spin"></div>
            <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-12 h-12 border-4 border-blue-600 rounded-full animate-ping"></div>
          </div>
          <p className="mt-6 text-lg font-semibold  bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            Đang tải dữ liệu...
          </p>
          <p className="mt-2 text-sm text-gray-500">Chuẩn bị mọi thứ cho bạn</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50/30 to-indigo-50/20">
      {/* Header */}
      <div className="bg-white/80 backdrop-blur-lg border-b border-gray-200/60 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <button
                onClick={() => router.push("/admin/post")}
                className="flex items-center space-x-2 px-4 py-2.5 text-gray-600 hover:text-gray-900 bg-white border border-gray-300 rounded-xl hover:border-gray-400 transition-all duration-300 shadow-sm hover:shadow-md"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                </svg>
                <span className="font-medium">Quay lại</span>
              </button>
              
              <div className="w-px h-8 bg-gray-300"></div>
              
              <div>
                <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 bg-clip-text text-transparent">
                  Chỉnh sửa Bài Viết
                </h1>
                <p className="text-gray-600 text-sm mt-1">Cập nhật và hoàn thiện nội dung của bạn</p>
              </div>
            </div>

            <div className="flex items-center space-x-3">
              <div className={`px-3 py-1.5 rounded-full text-sm font-medium ${
                form.status ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
              }`}>
                {form.status ? '🟢 Đang hiển thị' : '🔴 Đã ẩn'}
              </div>
              
              <button
                type="submit"
                form="post-form"
                disabled={submitting}
                className="flex items-center space-x-2 px-6 py-2.5 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl hover:from-blue-700 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 font-semibold shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
              >
                {submitting ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                    <span>Đang lưu...</span>
                  </>
                ) : (
                  <>
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                    <span>Lưu thay đổi</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="grid grid-cols-1 xl:grid-cols-4 gap-8">
          {/* Navigation Sidebar */}
          <div className="xl:col-span-1">
            <div className="bg-white rounded-2xl shadow-sm border border-gray-200/60 p-6 sticky top-24">
              {/* Progress Indicator */}
              <div className="mb-8">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-gray-700">Hoàn thành</span>
                  <span className="text-sm font-bold text-blue-600">60%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div className="bg-gradient-to-r from-blue-500 to-purple-500 h-2 rounded-full w-3/5"></div>
                </div>
              </div>

              {/* Navigation Tabs */}
              <nav className="space-y-2">
                {[
                  { id: "basic", name: "📝 Thông tin cơ bản", icon: "📝" },
                  { id: "content", name: "📄 Nội dung", icon: "📄" },
                  { id: "media", name: "🖼️ Hình ảnh", icon: "🖼️" },
                  { id: "seo", name: "🔍 SEO & Cài đặt", icon: "🔍" }
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl text-left transition-all duration-200 ${
                      activeTab === tab.id
                        ? 'bg-gradient-to-r from-blue-50 to-purple-50 border border-blue-200 text-blue-700 shadow-sm'
                        : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                    }`}
                  >
                    <span className="text-lg">{tab.icon}</span>
                    <span className="font-medium">{tab.name}</span>
                  </button>
                ))}
              </nav>

              {/* Quick Stats */}
              <div className="mt-8 pt-6 border-t border-gray-200">
                <h4 className="font-semibold text-gray-900 mb-4">Thông tin nhanh</h4>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Ký tự tiêu đề:</span>
                    <span className={`text-sm font-medium ${
                      form.title.length > 50 ? 'text-green-600' : 'text-orange-600'
                    }`}>
                      {form.title.length}/60
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Ký tự mô tả:</span>
                    <span className={`text-sm font-medium ${
                      form.description.length > 120 ? 'text-green-600' : 'text-orange-600'
                    }`}>
                      {form.description.length}/160
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Ảnh đại diện:</span>
                    <span className={`text-sm font-medium ${
                      previewImage ? 'text-green-600' : 'text-red-600'
                    }`}>
                      {previewImage ? '✅ Đã tải' : '❌ Chưa có'}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Main Content */}
          <div className="xl:col-span-3">
            <form id="post-form" onSubmit={handleSubmit} className="space-y-6">
              {/* Basic Information Tab */}
              {activeTab === "basic" && (
                <div className="bg-white rounded-2xl shadow-sm border border-gray-200/60 p-8">
                  <div className="flex items-center space-x-3 mb-6">
                    <div className="w-2 h-8 bg-gradient-to-b from-blue-500 to-purple-500 rounded-full"></div>
                    <h2 className="text-xl font-bold text-gray-900">Thông tin cơ bản</h2>
                  </div>

                  <div className="space-y-6">
                    {/* Tiêu đề */}
                    <div>
                      <label className="block text-sm font-semibold text-gray-800 mb-3">
                        Tiêu đề bài viết <span className="text-red-500 ml-1">*</span>
                      </label>
                      <input
                        type="text"
                        name="title"
                        value={form.title}
                        onChange={handleChange}
                        className={`w-full px-4 py-4 border-2 rounded-2xl focus:ring-4 focus:ring-blue-100 focus:border-blue-500 transition-all duration-300 text-lg font-medium ${
                          errors.title ? 'border-red-500 bg-red-50' : 'border-gray-300 hover:border-gray-400'
                        }`}
                        placeholder="Nhập tiêu đề hấp dẫn..."
                      />
                      {errors.title && (
                        <p className="mt-2 text-sm text-red-600 flex items-center space-x-2">
                          <svg className="w-4 h-4 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                          </svg>
                          <span>{errors.title}</span>
                        </p>
                      )}
                    </div>

                    {/* Slug */}
                    <div>
                      <label className="block text-sm font-semibold text-gray-800 mb-3">
                        Đường dẫn (URL)
                      </label>
                      <div className="relative">
                        <input
                          type="text"
                          name="slug"
                          value={form.slug}
                          onChange={handleChange}
                          className="w-full px-4 py-4 border-2 border-gray-300 rounded-2xl bg-gray-50/80 text-gray-600 pr-24 font-mono text-sm hover:border-gray-400 transition-all duration-300"
                          placeholder="tu-dong-tao-tu-tieu-de..."
                        />
                        <div className="absolute inset-y-0 right-0 flex items-center pr-4">
                          <span className="text-xs font-medium text-gray-500 bg-gray-200 px-3 py-1.5 rounded-full">SLUG</span>
                        </div>
                      </div>
                    </div>

                    {/* Chủ đề và Trạng thái */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-sm font-semibold text-gray-800 mb-3">
                          Chủ đề <span className="text-red-500 ml-1">*</span>
                        </label>
                        <select
                          name="topic_id"
                          value={form.topic_id}
                          onChange={handleChange}
                          className={`w-full px-4 py-4 border-2 rounded-2xl focus:ring-4 focus:ring-blue-100 focus:border-blue-500 transition-all duration-300 ${
                            errors.topic_id ? 'border-red-500 bg-red-50' : 'border-gray-300 hover:border-gray-400'
                          }`}
                        >
                          <option value="">-- Chọn chủ đề --</option>
                          {topics.map((topic) => (
                            <option key={topic.id} value={topic.id}>
                              {topic.name}
                            </option>
                          ))}
                        </select>
                        {errors.topic_id && (
                          <p className="mt-2 text-sm text-red-600">{errors.topic_id}</p>
                        )}
                      </div>

                      <div>
                        <label className="block text-sm font-semibold text-gray-800 mb-3">
                          Trạng thái hiển thị
                        </label>
                        <select
                          name="status"
                          value={form.status}
                          onChange={handleChange}
                          className="w-full px-4 py-4 border-2 border-gray-300 rounded-2xl focus:ring-4 focus:ring-blue-100 focus:border-blue-500 transition-all duration-300 hover:border-gray-400"
                        >
                          <option value={1}>🟢 Hiển thị công khai</option>
                          <option value={0}>🔴 Ẩn bài viết</option>
                        </select>
                      </div>
                    </div>

                    {/* Mô tả */}
                    <div>
                      <label className="block text-sm font-semibold text-gray-800 mb-3">
                        Mô tả ngắn
                      </label>
                      <textarea
                        name="description"
                        value={form.description || ""}
                        onChange={handleChange}
                        rows="4"
                        className="w-full px-4 py-4 border-2 border-gray-300 rounded-2xl focus:ring-4 focus:ring-blue-100 focus:border-blue-500 transition-all duration-300 resize-none hover:border-gray-400"
                        placeholder="Mô tả ngắn gọn, hấp dẫn về nội dung bài viết..."
                      />
                      <div className="flex justify-between items-center mt-2 text-sm text-gray-500">
                        <span>Mô tả tốt giúp tăng tỷ lệ click</span>
                        <span>{form.description.length}/160</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Content Tab */}
              {activeTab === "content" && (
                <div className="bg-white rounded-2xl shadow-sm border border-gray-200/60 p-8">
                  <div className="flex items-center space-x-3 mb-6">
                    <div className="w-2 h-8 bg-gradient-to-b from-green-500 to-emerald-500 rounded-full"></div>
                    <h2 className="text-xl font-bold text-gray-900">Nội dung bài viết</h2>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-800 mb-3">
                      Nội dung chi tiết <span className="text-red-500 ml-1">*</span>
                    </label>
                    <textarea
                      name="content"
                      value={form.content || ""}
                      onChange={handleChange}
                      rows="16"
                      className={`w-full px-4 py-4 border-2 rounded-2xl focus:ring-4 focus:ring-blue-100 focus:border-blue-500 transition-all duration-300 resize-none font-sans text-gray-700 leading-relaxed ${
                        errors.content ? 'border-red-500 bg-red-50' : 'border-gray-300 hover:border-gray-400'
                      }`}
                      placeholder="Viết nội dung hấp dẫn tại đây..."
                    />
                    {errors.content && (
                      <p className="mt-2 text-sm text-red-600">{errors.content}</p>
                    )}
                    
                    <div className="flex justify-between items-center mt-4 text-sm text-gray-500">
                      <div className="flex items-center space-x-4">
                        <span>💡 Tip: Sử dụng định dạng rõ ràng</span>
                      </div>
                      <span>{form.content.length} ký tự</span>
                    </div>
                  </div>
                </div>
              )}

              {/* Media Tab */}
              {activeTab === "media" && (
                <div className="bg-white rounded-2xl shadow-sm border border-gray-200/60 p-8">
                  <div className="flex items-center space-x-3 mb-6">
                    <div className="w-2 h-8 bg-gradient-to-b from-orange-500 to-amber-500 rounded-full"></div>
                    <h2 className="text-xl font-bold text-gray-900">Hình ảnh đại diện</h2>
                  </div>

                  <div className="space-y-6">
                    {/* Upload Area */}
                    <div className={`relative border-3 border-dashed rounded-2xl p-12 text-center transition-all duration-500 ${
                      previewImage 
                        ? 'border-green-300 bg-green-50/50 shadow-inner' 
                        : errors.image 
                          ? 'border-red-300 bg-red-50/50' 
                          : 'border-gray-300 bg-gray-50/50 hover:border-blue-400 hover:bg-blue-50/30 hover:shadow-lg'
                    }`}>
                      {previewImage ? (
                        <div className="space-y-6">
                          <div className="relative inline-block group">
                            <img
                              src={previewImage}
                              alt="Preview"
                              className="w-80 h-60 object-cover rounded-2xl shadow-2xl transform group-hover:scale-105 transition-transform duration-500"
                            />
                            <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-20 rounded-2xl transition-all duration-300"></div>
                            <button
                              type="button"
                              onClick={handleRemoveImage}
                              className="absolute -top-3 -right-3 w-10 h-10 bg-red-500 text-white rounded-full hover:bg-red-600 transition-all duration-300 transform hover:scale-110 shadow-lg flex items-center justify-center"
                            >
                              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                              </svg>
                            </button>
                          </div>
                          <div className="space-y-2">
                            <p className="text-lg font-semibold text-green-700 flex items-center justify-center space-x-2">
                              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                              </svg>
                              <span>Ảnh đã được tải lên thành công!</span>
                            </p>
                            <p className="text-sm text-gray-600">Click để thay đổi ảnh khác</p>
                          </div>
                        </div>
                      ) : (
                        <div className="space-y-6">
                          <div className="w-24 h-24 bg-gradient-to-br from-blue-100 to-purple-100 rounded-3xl flex items-center justify-center mx-auto shadow-inner">
                            <svg className="w-12 h-12 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                            </svg>
                          </div>
                          <div className="space-y-3">
                            <p className="text-xl font-semibold text-gray-700">Kéo thả ảnh vào đây</p>
                            <p className="text-gray-600">hoặc</p>
                            <button
                              type="button"
                              className="px-8 py-3 bg-gradient-to-r from-blue-500 to-purple-500 text-white rounded-xl hover:from-blue-600 hover:to-purple-600 transition-all duration-300 font-medium shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
                              onClick={() => document.getElementById('file-input').click()}
                            >
                              Chọn ảnh từ máy tính
                            </button>
                            <p className="text-sm text-gray-500 pt-4">
                              Định dạng: JPG, PNG, WebP • Kích thước tối đa: 2MB
                            </p>
                          </div>
                        </div>
                      )}
                      
                      <input
                        id="file-input"
                        type="file"
                        accept="image/jpeg,image/jpg,image/png,image/webp"
                        onChange={handleImageChange}
                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                      />
                    </div>

                    {errors.image && (
                      <div className="bg-red-50 border border-red-200 rounded-2xl p-4">
                        <p className="text-red-700 flex items-center space-x-2">
                          <svg className="w-5 h-5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                          </svg>
                          <span className="font-medium">{errors.image}</span>
                        </p>
                      </div>
                    )}

                    {/* Image Tips */}
                    <div className="bg-blue-50 border border-blue-200 rounded-2xl p-6">
                      <h4 className="font-semibold text-blue-900 mb-3 flex items-center space-x-2">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <span>Mẹo chọn ảnh đẹp</span>
                      </h4>
                      <ul className="text-sm text-blue-800 space-y-2">
                        <li>• Tỷ lệ ảnh: 16:9 hoặc 4:3 để hiển thị đẹp nhất</li>
                        <li>• Độ phân giải tối thiểu: 1200x630 pixels</li>
                        <li>• Ảnh sáng, rõ nét, không bị mờ</li>
                        <li>• Nên có điểm nhấn và liên quan đến nội dung</li>
                      </ul>
                    </div>
                  </div>
                </div>
              )}

              {/* SEO & Settings Tab */}
              {activeTab === "seo" && (
                <div className="bg-white rounded-2xl shadow-sm border border-gray-200/60 p-8">
                  <div className="flex items-center space-x-3 mb-6">
                    <div className="w-2 h-8 bg-gradient-to-b from-purple-500 to-pink-500 rounded-full"></div>
                    <h2 className="text-xl font-bold text-gray-900">SEO & Cài đặt nâng cao</h2>
                  </div>

                  <div className="space-y-6">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-sm font-semibold text-gray-800 mb-3">
                          Loại bài viết
                        </label>
                        <select
                          name="post_type"
                          value={form.post_type}
                          onChange={handleChange}
                          className="w-full px-4 py-4 border-2 border-gray-300 rounded-2xl focus:ring-4 focus:ring-blue-100 focus:border-blue-500 transition-all duration-300 hover:border-gray-400"
                        >
                          <option value="post">📝 Bài viết thường</option>
                          <option value="page">📄 Trang tĩnh</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-sm font-semibold text-gray-800 mb-3">
                          Độ ưu tiên
                        </label>
                        <select className="w-full px-4 py-4 border-2 border-gray-300 rounded-2xl focus:ring-4 focus:ring-blue-100 focus:border-blue-500 transition-all duration-300 hover:border-gray-400">
                          <option value="high">🔴 Cao</option>
                          <option value="medium">🟡 Trung bình</option>
                          <option value="low">🟢 Thấp</option>
                        </select>
                      </div>
                    </div>

                    {/* SEO Preview */}
                    <div className="bg-gray-50 border border-gray-200 rounded-2xl p-6">
                      <h4 className="font-semibold text-gray-900 mb-4">Xem trước SEO</h4>
                      <div className="space-y-3">
                        <div className="text-blue-600 text-lg font-medium hover:underline cursor-pointer">
                          {form.title || "Tiêu đề bài viết"}
                        </div>
                        <div className="text-green-600 text-sm">
                          https://website.com/{form.slug || "slug-bai-viet"}
                        </div>
                        <div className="text-gray-600 text-sm leading-relaxed">
                          {form.description || "Mô tả ngắn về bài viết sẽ hiển thị tại đây..."}
                        </div>
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex items-center justify-between pt-6 border-t border-gray-200">
                      <button
                        type="button"
                        onClick={() => router.back()}
                        className="px-8 py-3 text-gray-700 bg-gray-100 rounded-xl hover:bg-gray-200 transition-all duration-300 font-medium hover:shadow-lg"
                      >
                        Hủy bỏ
                      </button>
                      
                      <div className="flex items-center space-x-4">
                        <button
                          type="button"
                          onClick={() => setActiveTab("media")}
                          className="px-6 py-3 text-gray-700 bg-white border border-gray-300 rounded-xl hover:border-gray-400 transition-all duration-300 font-medium"
                        >
                          Quay lại
                        </button>
                        
                        <button
                          type="submit"
                          disabled={submitting}
                          className="px-8 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl hover:from-blue-700 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 font-semibold shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 flex items-center space-x-2"
                        >
                          {submitting ? (
                            <>
                              <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                              <span>Đang lưu...</span>
                            </>
                          ) : (
                            <>
                              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                              </svg>
                              <span>Hoàn tất cập nhật</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}