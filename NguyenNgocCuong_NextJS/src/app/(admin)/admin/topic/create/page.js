"use client";

import { useState, useRef, useEffect } from "react";
import { createTopic } from "../../../api/apiTopic";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence, useMotionValue, useSpring, useTransform } from "framer-motion";
import { 
  PlusCircle, 
  ArrowLeft, 
  FileText, 
  Hash, 
  Eye,
  EyeOff,
  Sparkles,
  CheckCircle2,
  Loader2,
  Zap,
  Palette,
  Layout,
  Target
} from "lucide-react";

export default function AddTopicPage() {
  const router = useRouter();
  const [form, setForm] = useState({
    name: "",
    slug: "",
    description: "",
    sort_order: 0,
    status: 1,
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [activeField, setActiveField] = useState(null);
  const containerRef = useRef(null);

  // Advanced mouse tracking for parallax effects
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  
  const springConfig = { damping: 30, stiffness: 300 };
  const springX = useSpring(mouseX, springConfig);
  const springY = useSpring(mouseY, springConfig);
  
  const rotateX = useTransform(springY, [-0.5, 0.5], ["5deg", "-5deg"]);
  const rotateY = useTransform(springX, [-0.5, 0.5], ["-5deg", "5deg"]);

  const handleMouseMove = (event) => {
    if (!containerRef.current) return;
    
    const rect = containerRef.current.getBoundingClientRect();
    const width = rect.width;
    const height = rect.height;
    
    const mouseXValue = (event.clientX - rect.left) / width - 0.5;
    const mouseYValue = (event.clientY - rect.top) / height - 0.5;
    
    mouseX.set(mouseXValue);
    mouseY.set(mouseYValue);
  };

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

    setForm(updatedForm);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    try {
      await createTopic(form);
      setShowSuccess(true);
      
      setTimeout(() => {
        router.push("/admin/topic");
      }, 1800);
    } catch (error) {
      console.error("❌ Lỗi thêm chủ đề:", error);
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

  const floatingVariants = {
    float: {
      y: [-10, 10, -10],
      transition: {
        duration: 4,
        repeat: Infinity,
        ease: "easeInOut"
      }
    }
  };

  return (
    <div 
      ref={containerRef}
      className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/20 to-purple-50/30 flex items-center justify-center p-4 relative overflow-hidden"
      onMouseMove={handleMouseMove}
    >
      {/* Animated Background Grid */}
      <div className="absolute inset-0 bg-[linear-gradient(rgba(99,102,241,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(99,102,241,0.03)_1px,transparent_1px)] bg-[size:64px_64px] [mask-image:radial-gradient(ellipse_80%_50%_at_50%_50%,black,transparent)] -z-20" />
      
      {/* Floating Orbs with Parallax */}
      <motion.div
        variants={floatingVariants}
        animate="float"
        className="absolute top-1/4 left-1/4 w-96 h-96 bg-gradient-to-r from-blue-400/10 to-cyan-400/10 rounded-full blur-3xl -z-10"
      />
      <motion.div
        variants={floatingVariants}
        animate="float"
        transition={{ delay: 1 }}
        className="absolute bottom-1/3 right-1/4 w-80 h-80 bg-gradient-to-r from-purple-400/10 to-pink-400/10 rounded-full blur-3xl -z-10"
      />
      <motion.div
        variants={floatingVariants}
        animate="float"
        transition={{ delay: 2 }}
        className="absolute top-1/3 right-1/3 w-64 h-64 bg-gradient-to-r from-amber-400/10 to-orange-400/10 rounded-full blur-3xl -z-10"
      />

      {/* Animated Particles */}
      <div className="absolute inset-0 overflow-hidden -z-10">
        {[...Array(20)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-1 h-1 bg-indigo-400/30 rounded-full"
            initial={{
              x: Math.random() * window.innerWidth,
              y: Math.random() * window.innerHeight,
            }}
            animate={{
              y: [0, -100, 0],
              opacity: [0, 1, 0],
            }}
            transition={{
              duration: 3 + Math.random() * 2,
              repeat: Infinity,
              delay: Math.random() * 2,
            }}
          />
        ))}
      </div>

      {/* Back Button with Enhanced Design */}
      <motion.button
        initial={{ opacity: 0, x: -30 }}
        animate={{ opacity: 1, x: 0 }}
        whileHover={{ 
          x: -5,
          backgroundColor: "rgba(255,255,255,0.8)"
        }}
        onClick={() => router.push("/admin/topic")}
        className="absolute top-8 left-8 flex items-center gap-3 text-slate-700 hover:text-slate-900 transition-all group bg-white/60 backdrop-blur-sm px-4 py-2.5 rounded-2xl border border-white/40 shadow-lg shadow-black/5"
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
              
              {/* Pulsing Ring */}
              <motion.div
                className="absolute inset-0 border-2 border-emerald-400/50 rounded-3xl"
                initial={{ scale: 1, opacity: 1 }}
                animate={{ scale: 1.5, opacity: 0 }}
                transition={{ 
                  duration: 1.5,
                  repeat: Infinity,
                  repeatDelay: 0.5
                }}
              />
            </motion.div>
            
            <motion.h2
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="text-3xl font-bold bg-gradient-to-r from-slate-800 to-slate-600 bg-clip-text text-transparent mb-3"
            >
              Xuất sắc!
            </motion.h2>
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="text-slate-600 text-lg"
            >
              Chủ đề đã được tạo thành công
            </motion.p>
            
            {/* Progress Bar */}
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: "100%" }}
              transition={{ delay: 0.6, duration: 1 }}
              className="mt-6 h-1 bg-gradient-to-r from-emerald-400 to-green-500 rounded-full"
            />
          </motion.div>
        ) : (
          <motion.div
            key="form"
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="w-full max-w-2xl"
          >
            <motion.div
              style={{
                rotateX,
                rotateY,
                transformStyle: "preserve-3d",
              }}
              className="bg-white/70 backdrop-blur-2xl rounded-3xl shadow-2xl shadow-slate-500/10 border border-white/50 overflow-hidden relative"
            >
              {/* Glow Effect */}
              <div className="absolute inset-0 bg-gradient-to-r from-indigo-500/5 to-purple-500/5 rounded-3xl -z-10" />
              
              {/* Header with Enhanced Design */}
              <div className="relative p-8 pb-6 border-b border-slate-200/40 bg-gradient-to-r from-white/50 to-slate-50/30">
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
                      <div className="w-14 h-14 bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 rounded-2xl flex items-center justify-center shadow-lg shadow-indigo-500/25">
                        <PlusCircle className="w-7 h-7 text-white" />
                      </div>
                      
                      {/* Floating Icon */}
                      <motion.div
                        animate={{
                          y: [0, -8, 0],
                          scale: [1, 1.1, 1],
                        }}
                        transition={{
                          duration: 2,
                          repeat: Infinity,
                          ease: "easeInOut"
                        }}
                        className="absolute -top-2 -right-2 w-6 h-6 bg-amber-500 rounded-lg flex items-center justify-center shadow-lg"
                      >
                        <Zap className="w-3 h-3 text-white" />
                      </motion.div>
                    </motion.div>
                    
                    <div>
                      <motion.h1 
                        className="text-3xl font-bold bg-gradient-to-r from-slate-800 to-slate-600 bg-clip-text text-transparent"
                        whileHover={{ scale: 1.02 }}
                      >
                        Tạo Chủ Đề Mới
                      </motion.h1>
                      <motion.p 
                        className="text-slate-500 mt-1 flex items-center gap-2"
                        whileHover={{ x: 5 }}
                      >
                        <Target className="w-4 h-4" />
                        Thêm chủ đề bài viết mới vào hệ thống
                      </motion.p>
                    </div>
                  </div>
                  
                  <motion.div
                    whileHover={{ 
                      scale: 1.2,
                      rotate: 360,
                      transition: { duration: 0.6 }
                    }}
                    className="w-10 h-10 bg-gradient-to-br from-amber-400 to-orange-500 rounded-xl flex items-center justify-center shadow-lg shadow-amber-500/25"
                  >
                    <Sparkles className="w-5 h-5 text-white" />
                  </motion.div>
                </div>
              </div>

              {/* Enhanced Form */}
              <form onSubmit={handleSubmit} className="p-8 space-y-8">
                {/* Name Field with Enhanced Focus */}
                <motion.div variants={itemVariants}>
                  <label className="flex items-center gap-3 text-sm font-semibold text-slate-700 mb-4 group">
                    <motion.div
                      whileHover={{ scale: 1.1 }}
                      className="w-8 h-8 bg-indigo-100 rounded-lg flex items-center justify-center group-hover:bg-indigo-200 transition-colors"
                    >
                      <FileText className="w-4 h-4 text-indigo-600" />
                    </motion.div>
                    Tên chủ đề
                    <span className="text-red-400 ml-1">*</span>
                  </label>
                  <motion.div 
                    whileHover={{ scale: 1.01 }}
                    whileFocus={{ scale: 1.02 }}
                    className="relative"
                  >
                    <input
                      type="text"
                      name="name"
                      value={form.name}
                      onChange={handleChange}
                      onFocus={() => setActiveField('name')}
                      onBlur={() => setActiveField(null)}
                      className="w-full rounded-2xl border-2 border-slate-200 bg-white/80 px-5 py-4 text-slate-800 placeholder-slate-400 focus:outline-none focus:border-indigo-400 focus:bg-white focus:shadow-lg focus:shadow-indigo-500/10 transition-all duration-500 font-medium"
                      placeholder="Nhập tên chủ đề hấp dẫn..."
                      required
                    />
                    
                    {/* Active Field Indicator */}
                    <AnimatePresence>
                      {activeField === 'name' && (
                        <motion.div
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          exit={{ scale: 0 }}
                          className="absolute -inset-1 bg-gradient-to-r from-indigo-500/10 to-purple-500/10 rounded-2xl -z-10"
                        />
                      )}
                    </AnimatePresence>
                  </motion.div>
                </motion.div>

                {/* Slug Field with Real-time Animation */}
                <motion.div variants={itemVariants}>
                  <label className="flex items-center gap-3 text-sm font-semibold text-slate-700 mb-4">
                    <motion.div
                      whileHover={{ scale: 1.1 }}
                      className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center"
                    >
                      <Hash className="w-4 h-4 text-purple-600" />
                    </motion.div>
                    Đường dẫn (Slug)
                  </label>
                  <motion.div 
                    whileHover={{ scale: 1.01 }}
                    className="relative"
                  >
                    <input
                      type="text"
                      name="slug"
                      value={form.slug}
                      onChange={handleChange}
                      className="w-full rounded-2xl border-2 border-slate-200 bg-slate-50/70 px-5 py-4 text-slate-600 focus:outline-none focus:border-purple-400 focus:bg-slate-50 focus:shadow-lg focus:shadow-purple-500/10 transition-all duration-500 font-mono text-sm"
                      placeholder="Slug sẽ được tạo tự động..."
                    />
                    
                    {/* Animated Checkmark */}
                    <AnimatePresence>
                      {form.name && (
                        <motion.div
                          initial={{ scale: 0, rotate: -180 }}
                          animate={{ scale: 1, rotate: 0 }}
                          className="absolute right-4 top-1/2 transform -translate-y-1/2"
                        >
                          <div className="w-6 h-6 bg-green-500 rounded-full flex items-center justify-center shadow-lg shadow-green-500/25">
                            <motion.div
                              initial={{ pathLength: 0 }}
                              animate={{ pathLength: 1 }}
                              transition={{ duration: 0.5, delay: 0.2 }}
                            >
                              <CheckCircle2 className="w-3 h-3 text-white" />
                            </motion.div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                  <motion.p 
                    className="text-xs text-slate-400 mt-3 flex items-center gap-2"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.5 }}
                  >
                    <Layout className="w-3 h-3" />
                    Đường dẫn thân thiện SEO, tự động tạo từ tên chủ đề
                  </motion.p>
                </motion.div>

                {/* Description Field */}
                <motion.div variants={itemVariants}>
                  <label className="flex items-center gap-3 text-sm font-semibold text-slate-700 mb-4">
                    <motion.div
                      whileHover={{ scale: 1.1 }}
                      className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center"
                    >
                      <Palette className="w-4 h-4 text-blue-600" />
                    </motion.div>
                    Mô tả chủ đề
                  </label>
                  <motion.div whileHover={{ scale: 1.01 }} whileFocus={{ scale: 1.01 }}>
                    <textarea
                      name="description"
                      value={form.description}
                      onChange={handleChange}
                      className="w-full rounded-2xl border-2 border-slate-200 bg-white/80 px-5 py-4 text-slate-800 placeholder-slate-400 focus:outline-none focus:border-blue-400 focus:bg-white focus:shadow-lg focus:shadow-blue-500/10 transition-all duration-500 resize-none leading-relaxed"
                      rows="4"
                      placeholder="Mô tả ngắn gọn về chủ đề này..."
                    />
                  </motion.div>
                </motion.div>

                {/* Enhanced Sort Order & Status */}
                <motion.div 
                  variants={itemVariants}
                  className="grid grid-cols-1 md:grid-cols-2 gap-8"
                >
                  {/* Sort Order */}
                  <div>
                    <label className="flex items-center gap-3 text-sm font-semibold text-slate-700 mb-4">
                      <motion.div
                        whileHover={{ scale: 1.1 }}
                        className="w-8 h-8 bg-amber-100 rounded-lg flex items-center justify-center"
                      >
                        <Hash className="w-4 h-4 text-amber-600" />
                      </motion.div>
                      Thứ tự hiển thị
                    </label>
                    <motion.div whileHover={{ scale: 1.02 }} className="relative">
                      <input
                        type="number"
                        name="sort_order"
                        value={form.sort_order}
                        onChange={handleChange}
                        min="0"
                        className="w-full rounded-2xl border-2 border-slate-200 bg-white px-5 py-4 text-slate-800 text-center font-semibold focus:outline-none focus:border-amber-400 focus:shadow-lg focus:shadow-amber-500/10 transition-all duration-500"
                      />
                    </motion.div>
                  </div>

                  {/* Status */}
                  <div>
                    <label className="flex items-center gap-3 text-sm font-semibold text-slate-700 mb-4">
                      <motion.div
                        whileHover={{ scale: 1.1 }}
                        className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center"
                      >
                        {form.status === 1 ? (
                          <Eye className="w-4 h-4 text-green-600" />
                        ) : (
                          <EyeOff className="w-4 h-4 text-red-600" />
                        )}
                      </motion.div>
                      Trạng thái
                    </label>
                    <motion.div whileHover={{ scale: 1.02 }} className="relative">
                      <select
                        name="status"
                        value={form.status}
                        onChange={handleChange}
                        className="w-full rounded-2xl border-2 border-slate-200 bg-white px-5 py-4 text-slate-800 focus:outline-none focus:border-slate-400 focus:shadow-lg focus:shadow-slate-500/10 transition-all duration-500 appearance-none font-medium"
                      >
                        <option value={1}>🟢 Hiển thị</option>
                        <option value={0}>🔴 Ẩn</option>
                      </select>
                    </motion.div>
                  </div>
                </motion.div>

                {/* Ultimate Submit Button */}
                <motion.div
                  variants={itemVariants}
                  className="pt-6"
                >
                  <motion.button
                    whileHover={{ 
                      scale: 1.03,
                      boxShadow: "0 25px 50px rgba(99, 102, 241, 0.4)"
                    }}
                    whileTap={{ scale: 0.97 }}
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full relative overflow-hidden group bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 text-white py-5 px-8 rounded-2xl font-bold text-lg shadow-2xl shadow-indigo-500/30 hover:shadow-indigo-500/50 transition-all duration-700 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {/* Animated Gradient Border */}
                    <div className="absolute inset-0 bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 rounded-2xl -z-10" />
                    <div className="absolute inset-[2px] bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 rounded-2xl -z-10" />
                    
                    {/* Shine Effect */}
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent translate-x-[-200%] group-hover:translate-x-[200%] transition-transform duration-1000" />
                    
                    {/* Button Content */}
                    <div className="relative flex items-center justify-center gap-4">
                      {isSubmitting ? (
                        <>
                          <motion.div
                            animate={{ rotate: 360 }}
                            transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                          >
                            <Loader2 className="w-6 h-6" />
                          </motion.div>
                          <span className="text-lg">Đang tạo chủ đề...</span>
                        </>
                      ) : (
                        <>
                          <motion.div
                            whileHover={{ 
                              scale: 1.2,
                              rotate: 90 
                            }}
                            transition={{ type: "spring", stiffness: 300 }}
                          >
                            <PlusCircle className="w-6 h-6" />
                          </motion.div>
                          <span className="text-lg tracking-wide">Tạo Chủ Đề Mới</span>
                        </>
                      )}
                    </div>

                    {/* Particles on Hover */}
                    <div className="absolute inset-0 overflow-hidden rounded-2xl">
                      {[...Array(8)].map((_, i) => (
                        <motion.div
                          key={i}
                          className="absolute w-1 h-1 bg-white rounded-full"
                          initial={{ 
                            x: "50%", 
                            y: "50%", 
                            scale: 0 
                          }}
                          whileHover={{
                            x: Math.random() * 100 + "%",
                            y: Math.random() * 100 + "%",
                            scale: [0, 1, 0],
                            opacity: [0, 1, 0],
                          }}
                          transition={{
                            duration: 0.8,
                            delay: i * 0.1,
                          }}
                        />
                      ))}
                    </div>
                  </motion.button>
                </motion.div>
              </form>
            </motion.div>

            {/* Enhanced Quick Tips */}
            <motion.div
              variants={itemVariants}
              className="mt-8 text-center"
            >
              <motion.p 
                className="text-sm text-slate-500 flex items-center justify-center gap-3 bg-white/50 backdrop-blur-sm py-3 px-6 rounded-2xl border border-white/40 shadow-lg shadow-black/5"
                whileHover={{ scale: 1.02, y: -2 }}
              >
                <Sparkles className="w-4 h-4 text-amber-500" />
                <span>
                  <strong>Mẹo chuyên gia:</strong> Đặt tên chủ đề rõ ràng và mô tả chi tiết để thu hút người đọc
                </span>
              </motion.p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}