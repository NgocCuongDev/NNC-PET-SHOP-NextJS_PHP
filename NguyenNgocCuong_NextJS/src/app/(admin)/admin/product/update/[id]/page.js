"use client";
import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import toast, { Toaster } from "react-hot-toast";
import { getProductById, updateProductById } from "../../../../api/apiProduct";
import { getCategories } from "../../../../api/apiCategory";
import { getAttributes, addAttribute } from "../../../../api/apiAttribute";
import {
  ArrowLeft,
  Save,
  Image as ImageIcon,
  Tag,
  Settings,
  Info,
  Plus,
  Trash2,
  Sparkles,
  Palette,
  Zap,
  DollarSign,
  FileText,
  Layers,
  AlertCircle
} from "lucide-react";

// Safe array function để xử lý mọi trường hợp dữ liệu
const safeArray = (data) => {
  if (!data) return [];
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.data)) return data.data;
  if (data?.data && typeof data.data === 'object') return Object.values(data.data);
  if (typeof data === 'object') return Object.values(data);
  return [];
};

export default function UpdateProductPage() {
  const router = useRouter();
  const params = useParams();
  const productId = params.id;

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [categories, setCategories] = useState([]);
  const [attributesList, setAttributesList] = useState([]);
  const [showAddAttrModal, setShowAddAttrModal] = useState(false);
  const [newAttrName, setNewAttrName] = useState("");
  const [activeTab, setActiveTab] = useState("basic");
  const [errors, setErrors] = useState({});

  const [form, setForm] = useState({
    name: "",
    category_id: "",
    price_buy: "",
    description: "",
    content: "",
    status: 1,
    thumbnail: null,
    images: [],
    attribute: [],
  });
  const [previewThumbnail, setPreviewThumbnail] = useState("");
  const [previewImages, setPreviewImages] = useState([]);

  // 📦 Load dữ liệu với error handling
  useEffect(() => {
    async function fetchData() {
      try {
        setLoading(true);
        const [cats, attrs, prod] = await Promise.all([
          getCategories().catch(err => {
            console.error("Error loading categories:", err);
            toast.error("❌ Lỗi tải danh mục!");
            return [];
          }),
          getAttributes().catch(err => {
            console.error("Error loading attributes:", err);
            toast.error("❌ Lỗi tải thuộc tính!");
            return [];
          }),
          getProductById(productId).catch(err => {
            console.error("Error loading product:", err);
            toast.error("❌ Lỗi tải thông tin sản phẩm!");
            return null;
          }),
        ]);

        setCategories(safeArray(cats));
        setAttributesList(safeArray(attrs));

        if (prod) {
          setForm({
            name: prod.name || "",
            category_id: prod.category_id || "",
            price_buy: Number(prod.price_buy) || "",
            description: prod.description || "",
            content: prod.content || "",
            status: prod.status || 1,
            thumbnail: null,
            images: [],
            attribute: safeArray(prod.attributes),
          });
          setPreviewThumbnail(prod.thumbnail || "");
          setPreviewImages(safeArray(prod.images));
        }
      } catch (error) {
        console.error("Unexpected error:", error);
        toast.error("❌ Lỗi không xác định khi tải dữ liệu!");
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, [productId]);

  // Form validation
  const validateForm = () => {
    const newErrors = {};

    if (!form.name?.trim()) newErrors.name = "Tên sản phẩm là bắt buộc";
    if (!form.category_id) newErrors.categoryId = "Vui lòng chọn danh mục";
    if (!form.price_buy || parseFloat(form.price_buy) <= 0) newErrors.priceBuy = "Giá bán phải lớn hơn 0";
    if (!form.content?.trim()) newErrors.content = "Nội dung chi tiết là bắt buộc";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: "" }));
    }
  };

  const handleThumbnailChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Validate file type and size
      if (!file.type.startsWith('image/')) {
        toast.error("❌ Vui lòng chọn file ảnh!");
        return;
      }
      if (file.size > 2 * 1024 * 1024) {
        toast.error("❌ Kích thước ảnh không được vượt quá 2MB!");
        return;
      }
      setForm((f) => ({ ...f, thumbnail: file }));
      setPreviewThumbnail(URL.createObjectURL(file));
    }
  };

  const handleImagesChange = (e) => {
    const files = Array.from(e.target.files);

    // Validate files
    const validFiles = files.filter(file => {
      if (!file.type.startsWith('image/')) {
        toast.error(`❌ File ${file.name} không phải là ảnh!`);
        return false;
      }
      if (file.size > 2 * 1024 * 1024) {
        toast.error(`❌ Ảnh ${file.name} vượt quá 2MB!`);
        return false;
      }
      return true;
    });

    if (previewImages.length + validFiles.length > 10) {
      toast.error("❌ Chỉ có thể tải lên tối đa 10 ảnh!");
      return;
    }

    setForm((f) => ({ ...f, images: [...f.images, ...validFiles] }));
    setPreviewImages(prev => [...prev, ...validFiles.map((f) => URL.createObjectURL(f))]);
  };

  const removeImage = (index) => {
    setForm((f) => ({ ...f, images: f.images.filter((_, i) => i !== index) }));
    setPreviewImages(prev => prev.filter((_, i) => i !== index));
    // Revoke object URL to prevent memory leaks
    URL.revokeObjectURL(previewImages[index]);
  };

  const handleAttributeChange = (index, key, value) => {
    const updated = [...form.attribute];
    updated[index][key] = value;
    if (key === "attribute_id") {
      const a = safeArray(attributesList).find((attr) => attr.id == value);
      updated[index]["attribute_name"] = a?.name || "";
    }
    setForm((f) => ({ ...f, attribute: updated }));
  };

  const addAttributes = () =>
    setForm((f) => ({
      ...f,
      attribute: [...f.attribute, { attribute_id: "", value: "", attribute_name: "" }],
    }));

  const removeAttribute = (i) =>
    setForm((f) => ({ ...f, attribute: f.attribute.filter((_, x) => x !== i) }));

  // 🧩 Thêm attribute mới
  const handleAddNewAttribute = async () => {
    if (!newAttrName.trim()) {
      toast.error("Vui lòng nhập tên thuộc tính!");
      return;
    }
    try {
      const newAttr = await addAttribute({ name: newAttrName.trim() });
      setAttributesList((prev) => [...safeArray(prev), newAttr]);
      toast.success("✅ Đã thêm thuộc tính mới!");
      setNewAttrName("");
      setShowAddAttrModal(false);
    } catch {
      toast.error("❌ Lỗi khi thêm thuộc tính!");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      const firstError = Object.keys(errors)[0];
      const element = document.querySelector(`[name="${firstError}"]`);
      element?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }

    setSaving(true);
    try {
      await updateProductById(productId, form);
      toast.success("✅ Cập nhật sản phẩm thành công!");
      setTimeout(() => router.push("/admin/product"), 1500);
    } catch (error) {
      console.error("Update error:", error);
      toast.error("❌ Lỗi khi cập nhật sản phẩm!");
    } finally {
      setSaving(false);
    }
  };

  if (loading)
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 flex justify-center items-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center"
        >
          <div className="w-16 h-16 border-4 border-violet-200 border-t-violet-600 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-slate-600 font-medium">Đang tải dữ liệu sản phẩm...</p>
        </motion.div>
      </div>
    );

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 py-8">
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: {
            background: '#fff',
            color: '#334155',
            boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1)',
            border: '1px solid #e2e8f0',
            borderRadius: '16px',
            padding: '16px',
          },
        }}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* HEADER */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6 mb-8"
        >
          <div className="flex-1">
            <button
              onClick={() => router.back()}
              className="group flex items-center gap-3 text-slate-600 hover:text-slate-800 mb-6 transition-all duration-300 hover:translate-x-1"
            >
              <div className="p-2 bg-white/80 backdrop-blur-sm rounded-2xl shadow-sm border border-slate-200/60 group-hover:bg-white group-hover:shadow-md transition-all">
                <ArrowLeft size={20} className="text-slate-600" />
              </div>
              <span className="font-semibold text-slate-700">Quay lại</span>
            </button>

            <div className="flex items-center gap-4">
              <div className="p-3 bg-gradient-to-br from-amber-500 to-orange-600 rounded-2xl shadow-lg">
                <Sparkles size={28} className="text-white" />
              </div>
              <div>
                <h1 className="text-4xl font-bold bg-gradient-to-r from-slate-800 via-amber-700 to-orange-600 bg-clip-text text-transparent">
                  Cập nhật sản phẩm
                </h1>
                <p className="text-slate-600 text-lg mt-2 font-light">
                  Chỉnh sửa thông tin sản phẩm một cách hoàn hảo
                </p>
              </div>
            </div>
          </div>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleSubmit}
            disabled={saving}
            className="group relative overflow-hidden bg-gradient-to-br from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 text-white px-8 py-4 rounded-2xl shadow-2xl hover:shadow-3xl transition-all duration-500 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -skew-x-12 -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
            <div className="relative flex items-center gap-3">
              <Save size={22} className="group-hover:scale-110 transition-transform" />
              <span className="font-semibold text-lg tracking-wide">
                {saving ? "Đang lưu..." : "Cập nhật sản phẩm"}
              </span>
            </div>
          </motion.button>
        </motion.div>

        {/* MAIN CONTENT */}
        <div className="grid grid-cols-12 gap-8">
          {/* LEFT CONTENT - 8/12 */}
          <div className="col-span-12 xl:col-span-8 space-y-8">
            {/* NAVIGATION TABS */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-white/80 backdrop-blur-sm rounded-3xl shadow-sm border border-slate-200/60 p-3"
            >
              <div className="flex space-x-2">
                {[
                  { id: "basic", label: "Thông tin cơ bản", icon: Info, color: "blue" },
                  { id: "attributes", label: "Thuộc tính", icon: Tag, color: "emerald" },
                  { id: "media", label: "Hình ảnh", icon: ImageIcon, color: "violet" },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex items-center gap-3 px-6 py-4 rounded-2xl font-semibold transition-all duration-300 transform hover:scale-105 ${activeTab === tab.id
                        ? `bg-gradient-to-r from-${tab.color}-500 to-${tab.color}-600 text-white shadow-lg`
                        : "text-slate-600 hover:text-slate-800 hover:bg-white/60"
                      }`}
                  >
                    <tab.icon size={20} />
                    {tab.label}
                  </button>
                ))}
              </div>
            </motion.div>

            <AnimatePresence mode="wait">
              {/* BASIC INFORMATION TAB */}
              {activeTab === "basic" && (
                <motion.div
                  key="basic"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.3 }}
                  className="space-y-8"
                >
                  <div className="bg-white/80 backdrop-blur-sm rounded-3xl shadow-sm border border-slate-200/60 p-8">
                    <div className="flex items-center gap-4 mb-8">
                      <div className="p-3 bg-blue-100 rounded-2xl">
                        <Info size={24} className="text-blue-600" />
                      </div>
                      <div>
                        <h3 className="text-2xl font-bold text-slate-800">Thông tin cơ bản</h3>
                        <p className="text-slate-600 mt-1">Cập nhật thông tin cơ bản về sản phẩm</p>
                      </div>
                    </div>

                    <div className="space-y-6">
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        <div>
                          <label className="block text-sm font-semibold text-slate-700 mb-3">
                            Tên sản phẩm *
                          </label>
                          <input
                            name="name"
                            value={form.name}
                            onChange={handleChange}
                            className={`w-full border-2 rounded-2xl px-5 py-4 text-slate-700 placeholder-slate-400 transition-all duration-300 focus:ring-4 focus:ring-blue-200 focus:border-blue-500 hover:border-slate-300 ${errors.name ? 'border-red-300 bg-red-50' : 'border-slate-200'
                              }`}
                            placeholder="Nhập tên sản phẩm..."
                          />
                          {errors.name && (
                            <p className="mt-2 text-sm text-red-600 flex items-center gap-2">
                              <AlertCircle size={16} />
                              {errors.name}
                            </p>
                          )}
                        </div>

                        <div>
                          <label className="block text-sm font-semibold text-slate-700 mb-3">
                            Danh mục *
                          </label>
                          <select
                            name="category_id"
                            value={form.category_id}
                            onChange={handleChange}
                            className={`w-full border-2 rounded-2xl px-5 py-4 text-slate-700 transition-all duration-300 focus:ring-4 focus:ring-blue-200 focus:border-blue-500 hover:border-slate-300 ${errors.categoryId ? 'border-red-300 bg-red-50' : 'border-slate-200'
                              }`}
                          >
                            <option value="" className="text-slate-400">Chọn danh mục...</option>
                            {safeArray(categories).length > 0 ? (
                              safeArray(categories).map((c) => (
                                <option key={c.id} value={c.id} className="text-slate-700">
                                  {c.name}
                                </option>
                              ))
                            ) : (
                              <option disabled className="text-slate-400">
                                Không có danh mục nào
                              </option>
                            )}
                          </select>
                          {errors.categoryId && (
                            <p className="mt-2 text-sm text-red-600 flex items-center gap-2">
                              <AlertCircle size={16} />
                              {errors.categoryId}
                            </p>
                          )}
                        </div>
                      </div>

                      <div>
                        <label className="block text-sm font-semibold text-slate-700 mb-3">
                          Giá bán *
                        </label>
                        <div className="relative">
                          <span className="absolute left-5 top-1/2 transform -translate-y-1/2 text-slate-500 text-lg">
                            <DollarSign size={20} />
                          </span>
                          <input
                            type="number"
                            name="price_buy"
                            value={form.price_buy}
                            onChange={handleChange}
                            className={`w-full border-2 rounded-2xl pl-12 pr-5 py-4 text-slate-700 transition-all duration-300 focus:ring-4 focus:ring-blue-200 focus:border-blue-500 hover:border-slate-300 ${errors.priceBuy ? 'border-red-300 bg-red-50' : 'border-slate-200'
                              }`}
                            placeholder="0"
                            min="0"
                          />
                        </div>
                        {errors.priceBuy && (
                          <p className="mt-2 text-sm text-red-600 flex items-center gap-2">
                            <AlertCircle size={16} />
                            {errors.priceBuy}
                          </p>
                        )}
                        {form.price_buy && !errors.priceBuy && (
                          <p className="mt-2 text-sm text-emerald-600 font-medium">
                            {Number(form.price_buy).toLocaleString("vi-VN")} VND
                          </p>
                        )}
                      </div>

                      <div>
                        <label className="block text-sm font-semibold text-slate-700 mb-3">
                          Mô tả ngắn
                        </label>
                        <textarea
                          name="description"
                          value={form.description}
                          onChange={handleChange}
                          rows={3}
                          className="w-full border-2 border-slate-200 rounded-2xl px-5 py-4 text-slate-700 placeholder-slate-400 transition-all duration-300 focus:ring-4 focus:ring-blue-200 focus:border-blue-500 hover:border-slate-300 resize-none"
                          placeholder="Mô tả ngắn gọn về sản phẩm..."
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-semibold text-slate-700 mb-3">
                          Nội dung chi tiết *
                        </label>
                        <textarea
                          name="content"
                          value={form.content}
                          onChange={handleChange}
                          rows={6}
                          className={`w-full border-2 rounded-2xl px-5 py-4 text-slate-700 placeholder-slate-400 transition-all duration-300 focus:ring-4 focus:ring-blue-200 focus:border-blue-500 hover:border-slate-300 resize-none ${errors.content ? 'border-red-300 bg-red-50' : 'border-slate-200'
                            }`}
                          placeholder="Mô tả chi tiết về sản phẩm..."
                        />
                        {errors.content && (
                          <p className="mt-2 text-sm text-red-600 flex items-center gap-2">
                            <AlertCircle size={16} />
                            {errors.content}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* ATTRIBUTES TAB */}
              {activeTab === "attributes" && (
                <motion.div
                  key="attributes"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.3 }}
                  className="bg-white/80 backdrop-blur-sm rounded-3xl shadow-sm border border-slate-200/60 p-8"
                >
                  <div className="flex items-center gap-4 mb-8">
                    <div className="p-3 bg-emerald-100 rounded-2xl">
                      <Tag size={24} className="text-emerald-600" />
                    </div>
                    <div>
                      <h3 className="text-2xl font-bold text-slate-800">Thuộc tính sản phẩm</h3>
                      <p className="text-slate-600 mt-1">Quản lý các thuộc tính mô tả sản phẩm</p>
                    </div>
                  </div>

                  <div className="space-y-6">
                    {safeArray(form.attribute).map((attr, i) => (
                      <motion.div
                        key={i}
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="flex gap-4 items-start p-4 bg-slate-50/50 rounded-2xl border border-slate-200"
                      >
                        <div className="flex-1 grid grid-cols-1 lg:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-sm font-medium text-slate-600 mb-2">
                              Thuộc tính
                            </label>
                            <select
                              value={attr.attribute_id}
                              onChange={(e) => handleAttributeChange(i, "attribute_id", e.target.value)}
                              className="w-full border-2 border-slate-200 rounded-xl px-4 py-3 text-slate-700 transition-all duration-300 focus:ring-2 focus:ring-emerald-200 focus:border-emerald-500"
                            >
                              <option value="" className="text-slate-400">Chọn thuộc tính...</option>
                              {safeArray(attributesList).map((a) => (
                                <option key={a.id} value={a.id}>
                                  {a.name}
                                </option>
                              ))}
                            </select>
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-slate-600 mb-2">
                              Giá trị
                            </label>
                            <input
                              type="text"
                              value={attr.value}
                              onChange={(e) => handleAttributeChange(i, "value", e.target.value)}
                              className="w-full border-2 border-slate-200 rounded-xl px-4 py-3 text-slate-700 transition-all duration-300 focus:ring-2 focus:ring-emerald-200 focus:border-emerald-500"
                              placeholder="Nhập giá trị..."
                            />
                          </div>
                        </div>
                        <button
                          onClick={() => removeAttribute(i)}
                          className="p-3 text-red-500 hover:bg-red-50 rounded-xl transition-colors mt-6"
                        >
                          <Trash2 size={18} />
                        </button>
                      </motion.div>
                    ))}

                    <div className="flex gap-4">
                      <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={addAttributes}
                        className="flex-1 bg-gradient-to-r from-emerald-500 to-green-600 text-white py-4 rounded-2xl font-semibold shadow-lg hover:shadow-xl transition-all duration-300 flex items-center justify-center gap-3"
                      >
                        <Plus size={20} />
                        Thêm thuộc tính
                      </motion.button>

                      <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => setShowAddAttrModal(true)}
                        className="px-6 bg-gradient-to-r from-blue-500 to-cyan-600 text-white py-4 rounded-2xl font-semibold shadow-lg hover:shadow-xl transition-all duration-300 flex items-center justify-center gap-3"
                      >
                        <Layers size={20} />
                        Tạo mới
                      </motion.button>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* MEDIA TAB */}
              {activeTab === "media" && (
                <motion.div
                  key="media"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.3 }}
                  className="space-y-8"
                >
                  {/* THUMBNAIL UPLOAD */}
                  <div className="bg-white/80 backdrop-blur-sm rounded-3xl shadow-sm border border-slate-200/60 p-8">
                    <div className="flex items-center gap-4 mb-8">
                      <div className="p-3 bg-violet-100 rounded-2xl">
                        <ImageIcon size={24} className="text-violet-600" />
                      </div>
                      <div>
                        <h3 className="text-2xl font-bold text-slate-800">Ảnh đại diện</h3>
                        <p className="text-slate-600 mt-1">Ảnh chính hiển thị cho sản phẩm</p>
                      </div>
                    </div>

                    <div className="flex flex-col lg:flex-row gap-8 items-start">
                      {previewThumbnail && (
                        <div className="flex-shrink-0">
                          <div className="relative w-64 h-64 rounded-2xl border-4 border-dashed border-violet-200 bg-violet-50 overflow-hidden shadow-lg">
                            <img
                              src={previewThumbnail}
                              alt="preview"
                              className="w-full h-full object-cover"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
                          </div>
                        </div>
                      )}
                      <div className="flex-1">
                        <label className="block text-sm font-semibold text-slate-700 mb-4">
                          Tải lên ảnh đại diện mới
                        </label>
                        <div className="border-4 border-dashed border-slate-200 rounded-2xl p-8 text-center hover:border-violet-300 transition-all duration-300 bg-slate-50/50">
                          <input
                            type="file"
                            accept="image/*"
                            onChange={handleThumbnailChange}
                            className="hidden"
                            id="thumbnail-upload"
                          />
                          <label
                            htmlFor="thumbnail-upload"
                            className="cursor-pointer block"
                          >
                            <ImageIcon size={64} className="mx-auto text-slate-400 mb-4" />
                            <p className="text-slate-600 text-lg font-medium mb-2">
                              Kéo thả ảnh vào đây hoặc nhấn để chọn
                            </p>
                            <p className="text-sm text-slate-500">
                              PNG, JPG, WEBP • Tối đa 2MB
                            </p>
                          </label>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* GALLERY UPLOAD */}
                  <div className="bg-white/80 backdrop-blur-sm rounded-3xl shadow-sm border border-slate-200/60 p-8">
                    <div className="flex items-center gap-4 mb-8">
                      <div className="p-3 bg-purple-100 rounded-2xl">
                        <Palette size={24} className="text-purple-600" />
                      </div>
                      <div>
                        <h3 className="text-2xl font-bold text-slate-800">Thư viện ảnh</h3>
                        <p className="text-slate-600 mt-1">Quản lý ảnh chi tiết sản phẩm</p>
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-4">
                        Thêm ảnh chi tiết
                      </label>
                      <div className="border-4 border-dashed border-slate-200 rounded-2xl p-8 hover:border-purple-300 transition-all duration-300 bg-slate-50/50">
                        <input
                          type="file"
                          multiple
                          accept="image/*"
                          onChange={handleImagesChange}
                          className="hidden"
                          id="gallery-upload"
                        />
                        <label
                          htmlFor="gallery-upload"
                          className="cursor-pointer block"
                        >
                          <div className="flex flex-col items-center justify-center">
                            <Palette size={64} className="text-slate-400 mb-4" />
                            <p className="text-slate-600 text-lg font-medium mb-2">
                              Kéo thả nhiều ảnh vào đây hoặc nhấn để chọn
                            </p>
                            <p className="text-sm text-slate-500">
                              PNG, JPG, WEBP • Tối đa 2MB mỗi ảnh
                            </p>
                          </div>
                        </label>
                      </div>

                      {/* GALLERY PREVIEW */}
                      {previewImages.length > 0 && (
                        <div className="mt-8">
                          <h4 className="text-lg font-semibold text-slate-800 mb-6">
                            Xem trước ({previewImages.length} ảnh)
                          </h4>
                          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
                            {previewImages.map((img, idx) => (
                              <motion.div
                                key={idx}
                                initial={{ opacity: 0, scale: 0.8 }}
                                animate={{ opacity: 1, scale: 1 }}
                                className="relative group"
                              >
                                <div className="aspect-square rounded-xl border-2 border-slate-200 overflow-hidden shadow-sm group-hover:shadow-lg transition-all duration-300">
                                  <img
                                    src={img}
                                    alt={`gallery-${idx}`}
                                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                                  />
                                </div>
                                <button
                                  onClick={() => removeImage(idx)}
                                  className="absolute -top-2 -right-2 w-8 h-8 bg-red-500 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 shadow-lg hover:scale-110"
                                >
                                  <Trash2 size={14} />
                                </button>
                              </motion.div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* RIGHT SIDEBAR - 4/12 */}
          <div className="col-span-12 xl:col-span-4 space-y-8">
            {/* STATUS CARD */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-white/80 backdrop-blur-sm rounded-3xl shadow-sm border border-slate-200/60 p-8"
            >
              <div className="flex items-center gap-4 mb-6">
                <div className="p-3 bg-slate-100 rounded-2xl">
                  <Settings size={24} className="text-slate-600" />
                </div>
                <h3 className="text-xl font-bold text-slate-800">Trạng thái</h3>
              </div>

              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-3">
                    Trạng thái hiển thị
                  </label>
                  <select
                    name="status"
                    value={form.status}
                    onChange={handleChange}
                    className="w-full border-2 border-slate-200 rounded-2xl px-5 py-4 text-slate-700 transition-all duration-300 focus:ring-4 focus:ring-slate-200 focus:border-slate-400 hover:border-slate-300"
                  >
                    <option value={1} className="text-emerald-600">🟢 Hiển thị công khai</option>
                    <option value={0} className="text-red-600">🔴 Ẩn sản phẩm</option>
                  </select>
                </div>

                <div className="pt-6 border-t border-slate-200">
                  <div className="space-y-3 text-sm">
                    <div className="flex justify-between">
                      <span className="text-slate-600 font-medium">Ngày cập nhật:</span>
                      <span className="text-slate-800 font-bold">{new Date().toLocaleDateString('vi-VN')}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-600 font-medium">ID sản phẩm:</span>
                      <span className="text-slate-800 font-mono font-bold">#{productId}</span>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* QUICK ACTIONS */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 }}
              className="bg-gradient-to-br from-amber-500/10 via-orange-500/10 to-red-500/10 rounded-3xl border border-amber-200/60 p-8 backdrop-blur-sm"
            >
              <div className="flex items-center gap-4 mb-6">
                <div className="p-3 bg-amber-100 rounded-2xl">
                  <Zap size={24} className="text-amber-600" />
                </div>
                <h3 className="text-xl font-bold text-slate-800">Mẹo nhanh</h3>
              </div>

              <ul className="space-y-4">
                <li className="flex items-start gap-4 p-4 bg-white/50 rounded-2xl border border-white/60">
                  <FileText size={16} className="text-blue-500 mt-0.5 flex-shrink-0" />
                  <span className="text-slate-700 font-medium">Cập nhật mô tả chi tiết và hấp dẫn</span>
                </li>
                <li className="flex items-start gap-4 p-4 bg-white/50 rounded-2xl border border-white/60">
                  <ImageIcon size={16} className="text-violet-500 mt-0.5 flex-shrink-0" />
                  <span className="text-slate-700 font-medium">Sử dụng ảnh chất lượng cao, đa dạng góc chụp</span>
                </li>
                <li className="flex items-start gap-4 p-4 bg-white/50 rounded-2xl border border-white/60">
                  <Tag size={16} className="text-emerald-500 mt-0.5 flex-shrink-0" />
                  <span className="text-slate-700 font-medium">Khai báo đầy đủ thuộc tính để tìm kiếm tốt hơn</span>
                </li>
              </ul>
            </motion.div>
          </div>
        </div>
      </div>

      {/* MODAL ADD ATTRIBUTE */}
      <AnimatePresence>
        {showAddAttrModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: -20 }}
              className="bg-white rounded-3xl shadow-2xl w-full max-w-md"
            >
              <div className="p-8">
                <div className="flex items-center gap-4 mb-6">
                  <div className="p-3 bg-blue-100 rounded-2xl">
                    <Plus size={24} className="text-blue-600" />
                  </div>
                  <div>
                    <h3 className="text-2xl font-bold text-slate-800">Thêm thuộc tính mới</h3>
                    <p className="text-slate-600 mt-1">Tạo thuộc tính mới cho hệ thống</p>
                  </div>
                </div>

                <input
                  type="text"
                  value={newAttrName}
                  onChange={(e) => setNewAttrName(e.target.value)}
                  className="w-full border-2 border-slate-200 rounded-2xl px-5 py-4 text-slate-700 placeholder-slate-400 transition-all duration-300 focus:ring-4 focus:ring-blue-200 focus:border-blue-500 hover:border-slate-300 mb-6"
                  placeholder="Nhập tên thuộc tính mới..."
                  autoFocus
                />

                <div className="flex justify-end gap-4">
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setShowAddAttrModal(false)}
                    className="px-6 py-3 text-slate-600 hover:text-slate-800 font-semibold transition-all duration-300 hover:bg-slate-100 rounded-2xl"
                  >
                    Hủy bỏ
                  </motion.button>
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={handleAddNewAttribute}
                    className="px-8 py-3 bg-gradient-to-r from-blue-500 to-cyan-600 hover:from-blue-600 hover:to-cyan-700 text-white font-semibold rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300"
                  >
                    Tạo mới
                  </motion.button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}