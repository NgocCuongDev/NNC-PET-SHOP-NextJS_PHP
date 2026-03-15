"use client";

import { useState, useEffect } from "react";
import { getTopicById, updateTopic } from "../../../../api/apiTopic";
import { useRouter, useParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Save, 
  XCircle, 
  ArrowLeft,
  FileText,
  Hash,
  Eye,
  EyeOff,
  Sparkles,
  CheckCircle2,
  Loader2,
  Edit3,
  RefreshCw,
  Shield,
  AlertCircle
} from "lucide-react";

export default function EditTopicPage() {
  const router = useRouter();
  const params = useParams();
  const { id } = params;

  const [form, setForm] = useState({
    name: "",
    slug: "",
    description: "",
    sort_order: 0,
    status: 1,
  });

  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [activeField, setActiveField] = useState(null);
  const [hasChanges, setHasChanges] = useState(false);
  const [initialData, setInitialData] = useState(null);
  const [error, setError] = useState(null);

  // Debug function
  const debugData = (data, source) => {
    console.log(`🔍 ${source}:`, data);
    console.log(`📝 Form state after ${source}:`, form);
  };

  // Load dữ liệu ban đầu
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);
        console.log("🔄 Fetching topic with ID:", id);
        
        const result = await getTopicById(id);
        console.log("📥 Raw API response:", result);
        
        if (result.success) {
          // Extract data from the nested structure
          const topicData = result.data?.data || result.data;
          console.log("🎯 Extracted topic data:", topicData);
          
          if (topicData) {
            const formattedData = {
              name: topicData.name || "",
              slug: topicData.slug || "",
              description: topicData.description || "",
              sort_order: topicData.sort_order || 0,
              status: topicData.status ?? 1,
            };
            
            console.log("📋 Formatted form data:", formattedData);
            setForm(formattedData);
            setInitialData(formattedData);
          } else {
            throw new Error("Topic data not found");
          }
        } else {
          throw new Error(result.error?.message || "Failed to load topic");
        }
      } catch (error) {
        console.error("❌ Lỗi load dữ liệu chủ đề:", error);
        setError(error.message || "Không thể tải dữ liệu chủ đề");
      } finally {
        setLoading(false);
      }
    };
    
    if (id) {
      fetchData();
    }
  }, [id]);

  // Check for changes
  useEffect(() => {
    if (initialData) {
      const changed = JSON.stringify(form) !== JSON.stringify(initialData);
      setHasChanges(changed);
      console.log("🔄 Change detection:", { changed, form, initialData });
    }
  }, [form, initialData]);

  // Handle input với real-time validation
  const handleChange = (e) => {
    const { name, value } = e.target;
    let updatedForm = { ...form, [name]: value };

    if (name === "name") {
      const generatedSlug = value
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/\s+/g, "-")
        .replace(/[^a-z0-9-]/g, "");
      updatedForm.slug = generatedSlug;
    }

    console.log("📝 Form change:", { name, value, updatedForm });
    setForm(updatedForm);
  };

  // Reset to original data
  const handleReset = () => {
    console.log("🔄 Resetting form to initial data:", initialData);
    setForm(initialData);
    setHasChanges(false);
  };

  // Submit update với advanced feedback
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!hasChanges) {
      alert("Không có thay đổi nào để cập nhật!");
      return;
    }

    console.log("🚀 Submitting form:", form);
    setIsSubmitting(true);
    
    try {
      const result = await updateTopic(id, form);
      console.log("✅ Update successful:", result);
      setShowSuccess(true);
      
      setTimeout(() => {
        router.push("/admin/topic");
      }, 1800);
    } catch (error) {
      console.error("❌ Lỗi cập nhật chủ đề:", error);
      setError(error.message || "Có lỗi xảy ra khi cập nhật");
      setIsSubmitting(false);
    }
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.15
      }
    }
  };

  const itemVariants = {
    hidden: { 
      opacity: 0, 
      y: 30,
      scale: 0.9
    },
    visible: {
      opacity: 1,
      y: 0,
      scale: 1,
      transition: {
        duration: 0.8,
        ease: [0.23, 1, 0.32, 1]
      }
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/20 to-purple-50/30 flex items-center justify-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center"
        >
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
            className="w-16 h-16 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-2xl flex items-center justify-center mx-auto mb-4"
          >
            <Loader2 className="w-8 h-8 text-white" />
          </motion.div>
          <p className="text-slate-600 font-medium">Đang tải dữ liệu chủ đề...</p>
          <p className="text-sm text-slate-400 mt-2">ID: {id}</p>
        </motion.div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/20 to-purple-50/30 flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white/80 backdrop-blur-xl rounded-3xl shadow-2xl p-8 max-w-md text-center"
        >
          <div className="w-16 h-16 bg-red-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <AlertCircle className="w-8 h-8 text-red-600" />
          </div>
          <h2 className="text-xl font-bold text-slate-800 mb-2">Lỗi tải dữ liệu</h2>
          <p className="text-slate-600 mb-6">{error}</p>
          <button
            onClick={() => router.push("/admin/topic")}
            className="w-full py-3 px-4 bg-slate-600 text-white rounded-xl font-semibold hover:bg-slate-700 transition-colors"
          >
            Quay lại danh sách
          </button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/20 to-purple-50/30 flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background Elements */}
      <div className="absolute inset-0 bg-[linear-gradient(rgba(99,102,241,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(99,102,241,0.03)_1px,transparent_1px)] bg-[size:64px_64px] [mask-image:radial-gradient(ellipse_80%_50%_at_50%_50%,black,transparent)] -z-20" />

      {/* Back Button */}
      <motion.button
        initial={{ opacity: 0, x: -30 }}
        animate={{ opacity: 1, x: 0 }}
        whileHover={{ 
          x: -5,
          backgroundColor: "rgba(255,255,255,0.8)"
        }}
        onClick={() => router.push("/admin/topic")}
        className="absolute top-8 left-8 flex items-center gap-3 text-slate-700 hover:text-slate-900 transition-all group bg-white/60 backdrop-blur-sm px-4 py-2.5 rounded-2xl border border-white/40 shadow-lg shadow-black/5 z-10"
      >
        <motion.div
          whileHover={{ x: -2 }}
          transition={{ type: "spring", stiffness: 400 }}
        >
          <ArrowLeft className="w-4 h-4" />
        </motion.div>
        <span className="font-semibold text-sm">Quay lại</span>
      </motion.button>

      <AnimatePresence mode="wait">
        {showSuccess ? (
          <motion.div
            key="success"
            initial={{ opacity: 0, scale: 0.8, rotateX: 10 }}
            animate={{ opacity: 1, scale: 1, rotateX: 0 }}
            exit={{ opacity: 0, scale: 1.1, rotateY: 10 }}
            className="text-center relative"
          >
            {/* Success Orb */}
            <motion.div
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ 
                type: "spring", 
                stiffness: 200,
                delay: 0.1 
              }}
              className="w-24 h-24 bg-gradient-to-br from-emerald-400 to-green-600 rounded-3xl flex items-center justify-center mx-auto mb-8 shadow-2xl shadow-emerald-500/30 relative"
            >
              <CheckCircle2 className="w-10 h-10 text-white" />
            </motion.div>
            
            <motion.h2
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="text-3xl font-bold bg-gradient-to-r from-slate-800 to-slate-600 bg-clip-text text-transparent mb-3"
            >
              Cập nhật thành công!
            </motion.h2>
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="text-slate-600 text-lg"
            >
              Chủ đề "{form.name}" đã được cập nhật
            </motion.p>
          </motion.div>
        ) : (
          <motion.div
            key="form"
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="w-full max-w-2xl"
          >
            {/* Debug Info - Remove in production */}
            <motion.div
              variants={itemVariants}
              className="mb-4 p-4 bg-blue-50/50 rounded-xl border border-blue-200"
            >
              <div className="flex items-center gap-2 text-sm text-blue-700">
                <span className="font-semibold">DEBUG:</span>
                <span>ID: {id}</span>
                <span>•</span>
                <span>Form loaded: {form.name ? "✅" : "❌"}</span>
                <span>•</span>
                <span>Changes: {hasChanges ? "✅" : "❌"}</span>
              </div>
            </motion.div>

            <motion.div
              variants={itemVariants}
              className="bg-white/70 backdrop-blur-2xl rounded-3xl shadow-2xl shadow-slate-500/10 border border-white/50 overflow-hidden relative"
            >
              {/* Header */}
              <div className="relative p-8 pb-6 border-b border-slate-200/40 bg-gradient-to-r from-white/50 to-amber-50/30">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <motion.div
                      whileHover={{ 
                        scale: 1.1, 
                        rotate: [0, -5, 5, 0],
                        transition: { duration: 0.5 }
                      }}
                      className="relative"
                    >
                      <div className="w-14 h-14 bg-gradient-to-br from-amber-500 via-orange-500 to-red-500 rounded-2xl flex items-center justify-center shadow-lg shadow-amber-500/25">
                        <Edit3 className="w-7 h-7 text-white" />
                      </div>
                      
                      <AnimatePresence>
                        {hasChanges && (
                          <motion.div
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            exit={{ scale: 0 }}
                            className="absolute -top-2 -right-2 w-6 h-6 bg-green-500 rounded-lg flex items-center justify-center shadow-lg"
                          >
                            <motion.div
                              animate={{ scale: [1, 1.2, 1] }}
                              transition={{ duration: 1, repeat: Infinity }}
                              className="w-2 h-2 bg-white rounded-full"
                            />
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </motion.div>
                    
                    <div>
                      <motion.h1 
                        className="text-3xl font-bold bg-gradient-to-r from-slate-800 to-slate-600 bg-clip-text text-transparent"
                        whileHover={{ scale: 1.02 }}
                      >
                        Chỉnh Sửa Chủ Đề
                      </motion.h1>
                      <motion.p 
                        className="text-slate-500 mt-1 flex items-center gap-2"
                        whileHover={{ x: 5 }}
                      >
                        <Shield className="w-4 h-4" />
                        Cập nhật thông tin chủ đề
                        {form.name && (
                          <span className="font-semibold text-amber-600">"{form.name}"</span>
                        )}
                      </motion.p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Form */}
              <form onSubmit={handleSubmit} className="p-8 space-y-8">
                {/* Name Field */}
                <motion.div variants={itemVariants}>
                  <label className="flex items-center gap-3 text-sm font-semibold text-slate-700 mb-4">
                    <div className="w-8 h-8 bg-amber-100 rounded-lg flex items-center justify-center">
                      <FileText className="w-4 h-4 text-amber-600" />
                    </div>
                    Tên chủ đề
                    <span className="text-red-400 ml-1">*</span>
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    className="w-full rounded-2xl border-2 border-slate-200 bg-white/80 px-5 py-4 text-slate-800 placeholder-slate-400 focus:outline-none focus:border-amber-400 focus:bg-white focus:shadow-lg focus:shadow-amber-500/10 transition-all duration-500 font-medium"
                    placeholder="Nhập tên chủ đề..."
                    required
                  />
                </motion.div>

                {/* Slug Field */}
                <motion.div variants={itemVariants}>
                  <label className="flex items-center gap-3 text-sm font-semibold text-slate-700 mb-4">
                    <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center">
                      <Hash className="w-4 h-4 text-purple-600" />
                    </div>
                    Đường dẫn (Slug)
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      name="slug"
                      value={form.slug}
                      onChange={handleChange}
                      className="w-full rounded-2xl border-2 border-slate-200 bg-slate-50/70 px-5 py-4 text-slate-600 focus:outline-none focus:border-purple-400 focus:bg-slate-50 focus:shadow-lg focus:shadow-purple-500/10 transition-all duration-500 font-mono text-sm"
                      placeholder="Đường dẫn URL..."
                    />
                  </div>
                </motion.div>

                {/* Description Field */}
                <motion.div variants={itemVariants}>
                  <label className="flex items-center gap-3 text-sm font-semibold text-slate-700 mb-4">
                    <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                      <FileText className="w-4 h-4 text-blue-600" />
                    </div>
                    Mô tả chủ đề
                  </label>
                  <textarea
                    name="description"
                    value={form.description}
                    onChange={handleChange}
                    className="w-full rounded-2xl border-2 border-slate-200 bg-white/80 px-5 py-4 text-slate-800 placeholder-slate-400 focus:outline-none focus:border-blue-400 focus:bg-white focus:shadow-lg focus:shadow-blue-500/10 transition-all duration-500 resize-none leading-relaxed"
                    rows="4"
                    placeholder="Mô tả về chủ đề này..."
                  />
                </motion.div>

                {/* Sort Order & Status */}
                <motion.div 
                  variants={itemVariants}
                  className="grid grid-cols-1 md:grid-cols-2 gap-8"
                >
                  <div>
                    <label className="flex items-center gap-3 text-sm font-semibold text-slate-700 mb-4">
                      <div className="w-8 h-8 bg-amber-100 rounded-lg flex items-center justify-center">
                        <Hash className="w-4 h-4 text-amber-600" />
                      </div>
                      Thứ tự hiển thị
                    </label>
                    <input
                      type="number"
                      name="sort_order"
                      value={form.sort_order}
                      onChange={handleChange}
                      min="0"
                      className="w-full rounded-2xl border-2 border-slate-200 bg-white px-5 py-4 text-slate-800 text-center font-semibold focus:outline-none focus:border-amber-400 focus:shadow-lg focus:shadow-amber-500/10 transition-all duration-500"
                    />
                  </div>

                  <div>
                    <label className="flex items-center gap-3 text-sm font-semibold text-slate-700 mb-4">
                      <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
                        {form.status === 1 ? (
                          <Eye className="w-4 h-4 text-green-600" />
                        ) : (
                          <EyeOff className="w-4 h-4 text-red-600" />
                        )}
                      </div>
                      Trạng thái
                    </label>
                    <select
                      name="status"
                      value={form.status}
                      onChange={handleChange}
                      className="w-full rounded-2xl border-2 border-slate-200 bg-white px-5 py-4 text-slate-800 focus:outline-none focus:border-slate-400 focus:shadow-lg focus:shadow-slate-500/10 transition-all duration-500 appearance-none font-medium"
                    >
                      <option value={1}>🟢 Hiển thị</option>
                      <option value={0}>🔴 Ẩn</option>
                    </select>
                  </div>
                </motion.div>

                {/* Action Buttons */}
                <motion.div
                  variants={itemVariants}
                  className="flex gap-4 pt-6"
                >
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    type="button"
                    onClick={() => router.push("/admin/topic")}
                    className="flex-1 flex items-center justify-center gap-3 py-4 px-6 rounded-2xl font-semibold text-slate-700 bg-slate-100/80 hover:bg-slate-200 transition-all border-2 border-slate-200"
                  >
                    <XCircle className="w-5 h-5" />
                    Hủy bỏ
                  </motion.button>

                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    type="submit"
                    disabled={isSubmitting || !hasChanges}
                    className={`flex-1 flex items-center justify-center gap-3 py-4 px-6 rounded-2xl font-bold text-lg transition-all duration-500 ${
                      hasChanges 
                        ? "bg-gradient-to-r from-amber-500 to-orange-600 text-white shadow-lg shadow-amber-500/25 hover:shadow-amber-500/40" 
                        : "bg-slate-300 text-slate-500 cursor-not-allowed"
                    }`}
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin" />
                        <span>Đang lưu...</span>
                      </>
                    ) : (
                      <>
                        <Save className="w-5 h-5" />
                        <span>Cập Nhật</span>
                      </>
                    )}
                  </motion.button>
                </motion.div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}