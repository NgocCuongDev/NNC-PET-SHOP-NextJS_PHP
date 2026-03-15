"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { 
  ArrowLeft, 
  Save, 
  Upload, 
  Eye, 
  EyeOff, 
  FileText, 
  Image as ImageIcon,
  Tag,
  Settings,
  Zap,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  Loader2,
  RefreshCw,
  X
} from "lucide-react";
import { getTopics } from "../../../api/apiTopic";
import { createPost } from "../../../api/apiPost";

export default function AddPostPage() {
    const router = useRouter();

    const [topics, setTopics] = useState([]);
    const [loadingTopics, setLoadingTopics] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [charCount, setCharCount] = useState({ title: 0, description: 0, content: 0 });
    const [topicsError, setTopicsError] = useState("");
    const [uploadProgress, setUploadProgress] = useState(0);

    const [form, setForm] = useState({
        title: "",
        slug: "",
        description: "",
        content: "",
        topic_id: "",
        image: null,
        status: 1,
    });
    const [preview, setPreview] = useState(null);
    const [errors, setErrors] = useState({});
    const [isSlugManual, setIsSlugManual] = useState(false);
    const [success, setSuccess] = useState(false);

    const contentRef = useRef(null);
    const fileInputRef = useRef(null);

    // Lấy danh sách topic với error handling
    const fetchTopicsData = async () => {
        try {
            setLoadingTopics(true);
            setTopicsError("");
            const result = await getTopics();
            
            if (result.success) {
                setTopics(result.data);
            } else {
                setTopicsError(result.error?.message || "Không thể tải danh sách chủ đề");
                setTopics([]);
            }
        } catch (err) {
            console.error("Lỗi load topics:", err);
            setTopicsError("Lỗi kết nối đến server");
            setTopics([]);
        } finally {
            setLoadingTopics(false);
        }
    };

    useEffect(() => {
        fetchTopicsData();
    }, []);

    // Generate slug function
    const generateSlug = (text) =>
        text
            .toString()
            .toLowerCase()
            .trim()
            .replace(/\s+/g, "-")
            .replace(/[^\w\-]+/g, "")
            .replace(/\-\-+/g, "-");

    // Character count tracking
    useEffect(() => {
        setCharCount({
            title: form.title.length,
            description: form.description.length,
            content: form.content.length
        });
    }, [form.title, form.description, form.content]);

    // Handle input changes
    const handleChange = (e) => {
        const { name, value } = e.target;
        setErrors(prev => ({ ...prev, [name]: "" }));
        
        if (name === "title") {
            setForm((prev) => ({
                ...prev,
                title: value,
                slug: !isSlugManual ? generateSlug(value) : prev.slug,
            }));
        } else {
            setForm((prev) => ({ ...prev, [name]: value }));
        }
    };

    // Handle slug input separately
    const handleSlugChange = (e) => {
        const value = generateSlug(e.target.value);
        setForm(prev => ({ ...prev, slug: value }));
        setIsSlugManual(true);
    };

    // Auto-resize content textarea
    const handleContentChange = (e) => {
        const val = e.target.value;
        setForm((prev) => ({ ...prev, content: val }));
        const ta = contentRef.current;
        if (ta) {
            ta.style.height = "auto";
            ta.style.height = Math.min(ta.scrollHeight, 400) + "px";
        }
    };

    // Image handling - ĐÃ SỬA
    const handleImageChange = (e) => {
        const file = e.target.files?.[0] ?? null;
        console.log("File selected:", file); // Debug log
        
        if (file) {
            // Validate file type
            const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
            if (!validTypes.includes(file.type)) {
                setErrors(prev => ({ ...prev, image: "Chỉ chấp nhận file ảnh (JPEG, PNG, WebP)" }));
                return;
            }
            // Validate file size (5MB)
            if (file.size > 5 * 1024 * 1024) {
                setErrors(prev => ({ ...prev, image: "File ảnh không được vượt quá 5MB" }));
                return;
            }
            setErrors(prev => ({ ...prev, image: "" }));
            
            // Tạo preview
            const url = URL.createObjectURL(file);
            setPreview(url);
            
            // Set file vào form - ĐẢM BẢO ĐÂY LÀ File object
            setForm((prev) => ({ ...prev, image: file }));
        } else {
            setPreview(null);
            setForm((prev) => ({ ...prev, image: null }));
        }
    };

    const handleImageRemove = () => {
        setForm(prev => ({ ...prev, image: null }));
        setPreview(null);
        if (fileInputRef.current) {
            fileInputRef.current.value = "";
        }
        setErrors(prev => ({ ...prev, image: "" }));
    };

    // Drag and drop handlers
    const handleDragOver = (e) => {
        e.preventDefault();
        e.currentTarget.classList.add("border-blue-500", "bg-blue-50");
    };

    const handleDragLeave = (e) => {
        e.preventDefault();
        e.currentTarget.classList.remove("border-blue-500", "bg-blue-50");
    };

    const handleDrop = (e) => {
        e.preventDefault();
        e.currentTarget.classList.remove("border-blue-500", "bg-blue-50");
        const files = e.dataTransfer.files;
        if (files.length > 0) {
            const file = files[0];
            // Tạo synthetic event
            const event = { 
                target: { 
                    files: [file] 
                } 
            };
            handleImageChange(event);
        }
    };

    // Form validation
    const validateForm = () => {
        const newErrors = {};
        
        if (!form.title.trim()) {
            newErrors.title = "Tiêu đề không được để trống";
        } else if (form.title.length < 5) {
            newErrors.title = "Tiêu đề phải có ít nhất 5 ký tự";
        }
        
        if (!form.topic_id) {
            newErrors.topic_id = "Vui lòng chọn chủ đề";
        }
        
        if (!form.slug.trim()) {
            newErrors.slug = "Slug không được để trống";
        } else if (!/^[a-z0-9\-]+$/.test(form.slug)) {
            newErrors.slug = "Slug chỉ được chứa chữ thường, số và dấu gạch ngang";
        }
        
        if (form.description.length > 300) {
            newErrors.description = "Mô tả không được vượt quá 300 ký tự";
        }
        
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    // Submit handler - ĐÃ SỬA
    const handleSubmit = async (e) => {
        e.preventDefault();
        
        if (!validateForm()) {
            return;
        }

        setSubmitting(true);
        setUploadProgress(0);
        setErrors(prev => ({ ...prev, submit: "" }));

        try {
            console.log("Submitting form data:", {
                title: form.title,
                slug: form.slug,
                topic_id: form.topic_id,
                image: form.image,
                imageType: form.image?.constructor?.name
            });

            const result = await createPost({
                title: form.title,
                slug: form.slug,
                description: form.description,
                content: form.content,
                topic_id: form.topic_id,
                status: form.status,
                post_type: "post",
                image: form.image // File object
            });

            console.log("Create post result:", result);

            if (result.success) {
                setSuccess(true);
                setUploadProgress(100);
                
                // Success notification
                setTimeout(() => {
                    router.push("/admin/post");
                }, 1500);
            } else {
                setErrors(prev => ({ 
                    ...prev, 
                    submit: result.error?.message || result.error || "Lỗi khi tạo bài viết" 
                }));
            }
            
        } catch (err) {
            console.error("Lỗi khi thêm bài viết:", err);
            setErrors(prev => ({ 
                ...prev, 
                submit: err.message || "Lỗi không xác định" 
            }));
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/30 p-4 lg:p-6">
            <div className="max-w-4xl mx-auto">
                {/* Header */}
                <div className="flex items-center gap-4 mb-8">
                    <button
                        onClick={() => router.push("/admin/post")}
                        className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/80 backdrop-blur-lg border border-gray-200 text-gray-700 hover:bg-white hover:shadow-lg transition-all duration-300"
                    >
                        <ArrowLeft size={20} />
                        <span className="font-medium">Quay lại</span>
                    </button>
                    <div className="flex-1">
                        <h1 className="text-3xl lg:text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                            Tạo Bài Viết Mới
                        </h1>
                        <p className="text-gray-600 mt-2">Viết nội dung hấp dẫn và chia sẻ với độc giả</p>
                    </div>
                </div>

                {/* Success Message */}
                {success && (
                    <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-2xl">
                        <div className="flex items-center gap-3">
                            <CheckCircle2 className="text-green-500" size={24} />
                            <div>
                                <h3 className="font-semibold text-green-800">Thành công!</h3>
                                <p className="text-green-700 text-sm">Bài viết đã được tạo thành công. Đang chuyển hướng...</p>
                            </div>
                        </div>
                        <div className="mt-2 w-full bg-green-200 rounded-full h-2">
                            <div 
                                className="bg-green-500 h-2 rounded-full transition-all duration-300"
                                style={{ width: `${uploadProgress}%` }}
                            ></div>
                        </div>
                    </div>
                )}

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Main Form */}
                    <div className="lg:col-span-2">
                        <div className="bg-white/80 backdrop-blur-lg rounded-2xl shadow-xl border border-white/50 overflow-hidden">
                            <div className="p-6 lg:p-8">
                                {/* Form Header */}
                                <div className="flex items-center gap-3 mb-6 pb-6 border-b border-gray-100">
                                    <div className="p-3 bg-gradient-to-r from-blue-500 to-purple-500 rounded-xl">
                                        <FileText className="text-white" size={24} />
                                    </div>
                                    <div>
                                        <h2 className="text-xl font-bold text-gray-900">Thông tin Bài viết</h2>
                                        <p className="text-gray-500 text-sm">Điền đầy đủ thông tin bên dưới</p>
                                    </div>
                                </div>

                                <form onSubmit={handleSubmit} className="space-y-6">
                                    {/* Title & Slug */}
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div>
                                            <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-3">
                                                <Zap size={16} className="text-blue-500" />
                                                Tiêu đề bài viết *
                                            </label>
                                            <div className="relative">
                                                <input
                                                    name="title"
                                                    value={form.title}
                                                    onChange={handleChange}
                                                    placeholder="Nhập tiêu đề hấp dẫn..."
                                                    className={`w-full rounded-xl border px-4 py-3.5 text-sm outline-none transition-all duration-200 ${
                                                        errors.title 
                                                            ? "border-red-300 focus:ring-2 focus:ring-red-400 bg-red-50" 
                                                            : "border-gray-200 focus:ring-2 focus:ring-blue-400 focus:border-transparent"
                                                    }`}
                                                />
                                                <div className="absolute right-3 top-3.5">
                                                    <span className={`text-xs ${
                                                        charCount.title > 60 ? 'text-red-500' : 'text-gray-400'
                                                    }`}>
                                                        {charCount.title}/60
                                                    </span>
                                                </div>
                                            </div>
                                            {errors.title && (
                                                <p className="text-red-500 text-xs mt-2 flex items-center gap-1">
                                                    <AlertCircle size={12} />
                                                    {errors.title}
                                                </p>
                                            )}
                                        </div>

                                        <div>
                                            <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-3">
                                                <Settings size={16} className="text-purple-500" />
                                                Đường dẫn (Slug)
                                            </label>
                                            <input
                                                name="slug"
                                                value={form.slug}
                                                onChange={handleSlugChange}
                                                placeholder="duong-dan-bai-viet"
                                                className={`w-full rounded-xl border px-4 py-3.5 text-sm outline-none transition-all duration-200 ${
                                                    errors.slug 
                                                        ? "border-red-300 focus:ring-2 focus:ring-red-400 bg-red-50" 
                                                        : "border-gray-200 focus:ring-2 focus:ring-purple-400 focus:border-transparent"
                                                }`}
                                            />
                                            {errors.slug && (
                                                <p className="text-red-500 text-xs mt-2 flex items-center gap-1">
                                                    <AlertCircle size={12} />
                                                    {errors.slug}
                                                </p>
                                            )}
                                        </div>
                                    </div>

                                    {/* Topic + Status */}
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div>
                                            <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-3">
                                                <Tag size={16} className="text-green-500" />
                                                Chủ đề *
                                            </label>
                                            <div className="relative">
                                                <select
                                                    name="topic_id"
                                                    value={form.topic_id}
                                                    onChange={handleChange}
                                                    className={`w-full rounded-xl border px-4 py-3.5 text-sm outline-none transition-all duration-200 ${
                                                        errors.topic_id 
                                                            ? "border-red-300 focus:ring-2 focus:ring-red-400 bg-red-50" 
                                                            : "border-gray-200 focus:ring-2 focus:ring-green-400 focus:border-transparent"
                                                    } bg-white`}
                                                    disabled={loadingTopics || topicsError}
                                                >
                                                    <option value="">-- Chọn chủ đề --</option>
                                                    {loadingTopics ? (
                                                        <option value="">🔄 Đang tải chủ đề...</option>
                                                    ) : topicsError ? (
                                                        <option value="">❌ Lỗi tải chủ đề</option>
                                                    ) : (
                                                        topics.map((t) => (
                                                            <option key={t.id} value={t.id}>
                                                                {t.name}
                                                            </option>
                                                        ))
                                                    )}
                                                </select>
                                                {topicsError && !loadingTopics && (
                                                    <div className="absolute right-10 top-1/2 transform -translate-y-1/2">
                                                        <button
                                                            type="button"
                                                            onClick={fetchTopicsData}
                                                            className="p-1 text-gray-400 hover:text-gray-600 transition-colors"
                                                            title="Thử lại"
                                                        >
                                                            <RefreshCw size={16} />
                                                        </button>
                                                    </div>
                                                )}
                                            </div>
                                            {errors.topic_id && (
                                                <p className="text-red-500 text-xs mt-2 flex items-center gap-1">
                                                    <AlertCircle size={12} />
                                                    {errors.topic_id}
                                                </p>
                                            )}
                                            {topicsError && (
                                                <p className="text-red-500 text-xs mt-2 flex items-center gap-1">
                                                    <AlertCircle size={12} />
                                                    {topicsError}
                                                </p>
                                            )}
                                        </div>

                                        <div>
                                            <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-3">
                                                <Sparkles size={16} className="text-orange-500" />
                                                Trạng thái
                                            </label>
                                            <div className="relative">
                                                <select
                                                    name="status"
                                                    value={String(form.status)}
                                                    onChange={(e) =>
                                                        setForm((prev) => ({ ...prev, status: Number(e.target.value) }))
                                                    }
                                                    className="w-full rounded-xl border border-gray-200 px-4 py-3.5 text-sm outline-none focus:ring-2 focus:ring-orange-400 focus:border-transparent bg-white appearance-none"
                                                >
                                                    <option value="1">🌱 Hiển thị</option>
                                                    <option value="0">🌙 Ẩn</option>
                                                </select>
                                                <div className="absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none">
                                                    {form.status === 1 ? (
                                                        <Eye size={16} className="text-green-500" />
                                                    ) : (
                                                        <EyeOff size={16} className="text-gray-400" />
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Description */}
                                    <div>
                                        <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-3">
                                            <FileText size={16} className="text-blue-500" />
                                            Mô tả ngắn
                                        </label>
                                        <div className="relative">
                                            <textarea
                                                name="description"
                                                value={form.description}
                                                onChange={handleChange}
                                                placeholder="Mô tả ngắn gọn, hấp dẫn về bài viết..."
                                                rows={3}
                                                className={`w-full rounded-xl border px-4 py-3.5 text-sm outline-none transition-all duration-200 resize-none ${
                                                    errors.description 
                                                        ? "border-red-300 focus:ring-2 focus:ring-red-400 bg-red-50" 
                                                        : "border-gray-200 focus:ring-2 focus:ring-blue-400 focus:border-transparent"
                                                }`}
                                            />
                                            <div className="absolute right-3 bottom-3">
                                                <span className={`text-xs ${
                                                    charCount.description > 300 ? 'text-red-500' : 
                                                    charCount.description > 250 ? 'text-orange-500' : 'text-gray-400'
                                                }`}>
                                                    {charCount.description}/300
                                                </span>
                                            </div>
                                        </div>
                                        {errors.description && (
                                            <p className="text-red-500 text-xs mt-2 flex items-center gap-1">
                                                <AlertCircle size={12} />
                                                {errors.description}
                                            </p>
                                        )}
                                    </div>

                                    {/* Content */}
                                    <div>
                                        <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-3">
                                            <FileText size={16} className="text-purple-500" />
                                            Nội dung chi tiết
                                        </label>
                                        <div className="relative">
                                            <textarea
                                                ref={contentRef}
                                                name="content"
                                                value={form.content}
                                                onChange={handleContentChange}
                                                placeholder="Viết nội dung đầy đủ và hấp dẫn..."
                                                rows={6}
                                                className="w-full rounded-xl border border-gray-200 px-4 py-3.5 text-sm outline-none focus:ring-2 focus:ring-purple-400 focus:border-transparent resize-none transition-all duration-200"
                                                style={{ maxHeight: '400px' }}
                                            />
                                            <div className="absolute right-3 bottom-3">
                                                <span className="text-xs text-gray-400">
                                                    {charCount.content} ký tự
                                                </span>
                                            </div>
                                        </div>
                                        <p className="text-xs text-gray-500 mt-2 flex items-center gap-1">
                                            <Sparkles size={12} />
                                            Tip: Viết nội dung chất lượng để thu hút độc giả
                                        </p>
                                    </div>

                                    {/* Image Upload - ĐÃ SỬA */}
                                    <div>
                                        <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-3">
                                            <ImageIcon size={16} className="text-green-500" />
                                            Ảnh đại diện
                                            {form.image && (
                                                <span className="text-xs text-green-600 bg-green-100 px-2 py-1 rounded-full">
                                                    ✓ Đã chọn: {form.image.name}
                                                </span>
                                            )}
                                        </label>
                                        
                                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                                            {/* Upload Area */}
                                            <div>
                                                <div
                                                    onDragOver={handleDragOver}
                                                    onDragLeave={handleDragLeave}
                                                    onDrop={handleDrop}
                                                    onClick={() => fileInputRef.current?.click()}
                                                    className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-all duration-300 hover:border-blue-400 hover:bg-blue-50/50 ${
                                                        errors.image ? 'border-red-300 bg-red-50' : 'border-gray-300'
                                                    }`}
                                                >
                                                    <input
                                                        ref={fileInputRef}
                                                        type="file"
                                                        accept="image/*"
                                                        onChange={handleImageChange}
                                                        className="hidden"
                                                    />
                                                    <Upload size={32} className="mx-auto text-gray-400 mb-3" />
                                                    <p className="text-sm font-medium text-gray-700 mb-1">
                                                        Kéo thả ảnh vào đây hoặc click để chọn
                                                    </p>
                                                    <p className="text-xs text-gray-500">
                                                        PNG, JPG, WebP (tối đa 5MB)
                                                    </p>
                                                </div>
                                                {errors.image && (
                                                    <p className="text-red-500 text-xs mt-2 flex items-center gap-1">
                                                        <AlertCircle size={12} />
                                                        {errors.image}
                                                    </p>
                                                )}
                                            </div>

                                            {/* Preview Area */}
                                            <div className="flex flex-col items-center justify-center">
                                                {preview ? (
                                                    <div className="relative group">
                                                        <img
                                                            src={preview}
                                                            alt="Preview"
                                                            className="w-48 h-48 object-cover rounded-xl shadow-lg"
                                                        />
                                                        <button
                                                            type="button"
                                                            onClick={handleImageRemove}
                                                            className="absolute -top-2 -right-2 bg-red-500 text-white p-1.5 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-200 hover:bg-red-600"
                                                            title="Xóa ảnh"
                                                        >
                                                            <X size={14} />
                                                        </button>
                                                        <div className="absolute bottom-2 left-2 right-2 bg-black/50 text-white text-xs py-1 px-2 rounded opacity-0 group-hover:opacity-100 transition-opacity">
                                                            {form.image?.name}
                                                        </div>
                                                    </div>
                                                ) : (
                                                    <div className="w-48 h-48 rounded-xl border-2 border-dashed border-gray-300 flex flex-col items-center justify-center text-gray-400">
                                                        <ImageIcon size={32} />
                                                        <p className="text-sm mt-2">Preview ảnh</p>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </div>

                                    {/* Submit Button */}
                                    <div className="flex items-center justify-between pt-6 border-t border-gray-100">
                                        <div className="flex items-center gap-2 text-sm text-gray-500">
                                            <CheckCircle2 size={16} className="text-green-500" />
                                            {form.image ? '✓ Có ảnh đại diện' : 'Tất cả thông tin đã sẵn sàng'}
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <button
                                                type="button"
                                                onClick={() => router.push("/admin/post")}
                                                className="px-6 py-3 rounded-xl border border-gray-300 text-gray-700 bg-white hover:bg-gray-50 hover:shadow-lg transition-all duration-300 font-medium"
                                                disabled={submitting}
                                            >
                                                Hủy bỏ
                                            </button>
                                            <button
                                                type="submit"
                                                disabled={submitting || loadingTopics || topicsError}
                                                className="group flex items-center gap-3 px-8 py-3.5 rounded-xl bg-gradient-to-r from-blue-500 to-purple-500 text-white font-semibold shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-300 disabled:opacity-60 disabled:cursor-not-allowed"
                                            >
                                                {submitting ? (
                                                    <>
                                                        <Loader2 size={18} className="animate-spin" />
                                                        Đang upload...
                                                    </>
                                                ) : (
                                                    <>
                                                        <Save size={18} />
                                                        Lưu Bài viết
                                                    </>
                                                )}
                                            </button>
                                        </div>
                                    </div>

                                    {errors.submit && (
                                        <div className="p-4 bg-red-50 border border-red-200 rounded-xl">
                                            <p className="text-red-700 text-sm flex items-center gap-2">
                                                <AlertCircle size={16} />
                                                {errors.submit}
                                            </p>
                                        </div>
                                    )}
                                </form>
                            </div>
                        </div>
                    </div>

                    {/* Sidebar */}
                    <div className="space-y-6">
                        {/* Quick Stats */}
                        <div className="bg-white/80 backdrop-blur-lg rounded-2xl shadow-xl border border-white/50 p-6">
                            <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                                <Sparkles size={18} className="text-purple-500" />
                                Thống kê nhanh
                            </h3>
                            <div className="space-y-3">
                                <div className="flex justify-between items-center">
                                    <span className="text-sm text-gray-600">Tiêu đề</span>
                                    <span className={`text-sm font-medium ${
                                        charCount.title >= 10 ? 'text-green-600' : 'text-orange-600'
                                    }`}>
                                        {charCount.title}/60
                                    </span>
                                </div>
                                <div className="flex justify-between items-center">
                                    <span className="text-sm text-gray-600">Mô tả</span>
                                    <span className={`text-sm font-medium ${
                                        charCount.description <= 300 ? 'text-green-600' : 'text-red-600'
                                    }`}>
                                        {charCount.description}/300
                                    </span>
                                </div>
                                <div className="flex justify-between items-center">
                                    <span className="text-sm text-gray-600">Nội dung</span>
                                    <span className="text-sm font-medium text-blue-600">
                                        {charCount.content} ký tự
                                    </span>
                                </div>
                                <div className="flex justify-between items-center">
                                    <span className="text-sm text-gray-600">Ảnh</span>
                                    <span className={`text-sm font-medium ${
                                        form.image ? 'text-green-600' : 'text-gray-400'
                                    }`}>
                                        {form.image ? '✓ Đã chọn' : 'Chưa có'}
                                    </span>
                                </div>
                                <div className="flex justify-between items-center">
                                    <span className="text-sm text-gray-600">Chủ đề</span>
                                    <span className={`text-sm font-medium ${
                                        form.topic_id ? 'text-green-600' : 'text-red-400'
                                    }`}>
                                        {form.topic_id ? '✓ Đã chọn' : 'Chưa chọn'}
                                    </span>
                                </div>
                            </div>
                        </div>

                        {/* Tips */}
                        <div className="bg-gradient-to-br from-blue-50 to-indigo-100 rounded-2xl border border-blue-200 p-6">
                            <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                                <Zap size={18} className="text-blue-500" />
                                Mẹo viết bài hay
                            </h3>
                            <ul className="space-y-2 text-sm text-gray-700">
                                <li className="flex items-start gap-2">
                                    <span className="text-blue-500 mt-0.5">•</span>
                                    Tiêu đề ngắn gọn, hấp dẫn (5-10 từ)
                                </li>
                                <li className="flex items-start gap-2">
                                    <span className="text-blue-500 mt-0.5">•</span>
                                    Mô tả nên có từ khóa chính
                                </li>
                                <li className="flex items-start gap-2">
                                    <span className="text-blue-500 mt-0.5">•</span>
                                    Ảnh chất lượng cao thu hút hơn
                                </li>
                                <li className="flex items-start gap-2">
                                    <span className="text-blue-500 mt-0.5">•</span>
                                    Nội dung chia thành đoạn nhỏ
                                </li>
                            </ul>
                        </div>

                        {/* Authentication Status */}
                        {topicsError && (
                            <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4">
                                <h3 className="font-semibold text-amber-800 mb-2 flex items-center gap-2">
                                    <AlertCircle size={16} />
                                    Lưu ý xác thực
                                </h3>
                                <p className="text-amber-700 text-sm">
                                    Có thể bạn cần đăng nhập lại. Vui lòng kiểm tra token xác thực.
                                </p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}