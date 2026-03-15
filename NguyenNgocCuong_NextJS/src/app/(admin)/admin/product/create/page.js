"use client";

import React, { useState, useEffect } from "react";
import { getCategories } from "../../../api/apiCategory";
import { getAttributes, addAttribute } from "../../../api/apiAttribute";
import { addProduct } from "../../../api/apiProduct";
import { Plus, Trash, ArrowLeft, Save, Image as ImageIcon, Tag, Settings, Info, AlertCircle, Sparkles, Zap, Palette } from "lucide-react";
import { useRouter } from "next/navigation";

const toSlug = (str) =>
  str
    ?.toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-") || "";

export default function AddProductPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [description, setDescription] = useState("");
  const [content, setContent] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [priceBuy, setPriceBuy] = useState("");
  const [status, setStatus] = useState(1);
  const [thumbnail, setThumbnail] = useState(null);
  const [gallery, setGallery] = useState([]);
  const [thumbnailPreview, setThumbnailPreview] = useState("");
  const [categories, setCategories] = useState([]);
  const [attributes, setAttributes] = useState([]);
  const [productAttributes, setProductAttributes] = useState([]);

  const [showModal, setShowModal] = useState(false);
  const [newAttrName, setNewAttrName] = useState("");
  const [selectedAttr, setSelectedAttr] = useState("");
  const [attrValue, setAttrValue] = useState("");
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState("basic");
  const [errors, setErrors] = useState({});
  const [loadingData, setLoadingData] = useState(true);

  // Safe array access function
  const safeArray = (data) => {
    if (!data) return [];
    if (Array.isArray(data)) return data;
    if (Array.isArray(data?.data)) return data.data;
    if (data?.data && typeof data.data === 'object') return Object.values(data.data);
    return [];
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoadingData(true);
        const [catsData, attrsData] = await Promise.all([
          getCategories(),
          getAttributes()
        ]);
        
        setCategories(safeArray(catsData));
        setAttributes(safeArray(attrsData));
      } catch (error) {
        console.error("❌ Lỗi tải dữ liệu:", error);
        setCategories([]);
        setAttributes([]);
      } finally {
        setLoadingData(false);
      }
    };

    fetchData();
  }, []);

  useEffect(() => {
    if (name) setSlug(toSlug(name));
  }, [name]);

  useEffect(() => {
    if (thumbnail) {
      const url = URL.createObjectURL(thumbnail);
      setThumbnailPreview(url);
      return () => URL.revokeObjectURL(url);
    } else {
      setThumbnailPreview("");
    }
  }, [thumbnail]);

  const validateForm = () => {
    const newErrors = {};

    if (!name.trim()) newErrors.name = "Tên sản phẩm là bắt buộc";
    if (!categoryId) newErrors.categoryId = "Vui lòng chọn danh mục";
    if (!priceBuy || parseFloat(priceBuy) <= 0) newErrors.priceBuy = "Giá bán phải lớn hơn 0";
    if (!content.trim()) newErrors.content = "Nội dung chi tiết là bắt buộc";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const addAttrToTable = () => {
    if (!selectedAttr || !attrValue.trim()) {
      setErrors(prev => ({ ...prev, attribute: "Vui lòng chọn thuộc tính và nhập giá trị" }));
      return;
    }
    
    const attrName = attributes.find((a) => a.id == selectedAttr)?.name || "";
    setProductAttributes([
      ...productAttributes,
      { 
        attribute_id: selectedAttr, 
        name: attrName, 
        value: attrValue.trim(),
        id: Date.now()
      },
    ]);
    setAttrValue("");
    setSelectedAttr("");
    setErrors(prev => ({ ...prev, attribute: "" }));
  };

  const removeAttr = (i) =>
    setProductAttributes(productAttributes.filter((_, idx) => idx !== i));

  const handleAddNewAttribute = async () => {
    if (!newAttrName.trim()) {
      alert("Vui lòng nhập tên thuộc tính");
      return;
    }
    
    try {
      const newAttr = await addAttribute({ name: newAttrName.trim() });
      setAttributes(prev => [...safeArray(prev), newAttr]);
      setShowModal(false);
      setNewAttrName("");
    } catch (err) {
      console.error("❌ Lỗi thêm thuộc tính:", err);
      alert("❌ Không thêm được thuộc tính. Vui lòng thử lại.");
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

    setLoading(true);

    const formData = new FormData();
    formData.append("category_id", categoryId);
    formData.append("name", name.trim());
    formData.append("slug", slug || toSlug(name));
    formData.append("content", content.trim());
    formData.append("description", description.trim());
    formData.append("price_buy", priceBuy);
    formData.append("status", status);

    if (thumbnail) formData.append("thumbnail", thumbnail);

    gallery.forEach((file) => {
      formData.append("images[]", file);
    });

    productAttributes.forEach((attr, i) => {
      formData.append(`attribute[${i}][attribute_id]`, attr.attribute_id);
      formData.append(`attribute[${i}][name]`, attr.name || "");
      formData.append(`attribute[${i}][value]`, attr.value);
    });

    try {
      await addProduct(formData);
      alert("✅ Thêm sản phẩm thành công!");
      router.push("/admin/product");
    } catch (err) {
      console.error("❌ Lỗi khi thêm sản phẩm:", err);
      alert("❌ Có lỗi xảy ra khi thêm sản phẩm. Vui lòng thử lại.");
    } finally {
      setLoading(false);
    }
  };

  const handleGalleryUpload = (e) => {
    const files = Array.from(e.target.files);
    if (gallery.length + files.length > 10) {
      alert("Chỉ có thể tải lên tối đa 10 ảnh");
      return;
    }
    setGallery(prev => [...prev, ...files]);
  };

  const removeGalleryImage = (index) => {
    setGallery(prev => prev.filter((_, i) => i !== index));
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 py-8">
      <form onSubmit={handleSubmit} className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* HEADER - Ultra Premium */}
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6 mb-12">
          <div className="flex-1">
            <button
              type="button"
              onClick={() => router.back()}
              className="group flex items-center gap-3 text-slate-600 hover:text-slate-800 mb-6 transition-all duration-300 hover:translate-x-1"
            >
              <div className="p-2 bg-white/80 backdrop-blur-sm rounded-2xl shadow-sm border border-slate-200/60 group-hover:bg-white group-hover:shadow-md transition-all">
                <ArrowLeft size={20} className="text-slate-600" />
              </div>
              <span className="font-semibold text-slate-700">Quay lại</span>
            </button>
            
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-gradient-to-br from-violet-500 to-purple-600 rounded-2xl shadow-lg">
                  <Sparkles size={28} className="text-white" />
                </div>
                <div>
                  <h1 className="text-4xl font-bold bg-gradient-to-r from-slate-800 via-violet-700 to-purple-600 bg-clip-text text-transparent">
                    Tạo sản phẩm mới
                  </h1>
                  <p className="text-slate-600 text-lg mt-2 font-light">
                    Thiết kế sản phẩm hoàn hảo cho cửa hàng của bạn
                  </p>
                </div>
              </div>
            </div>
          </div>
          
          <button
            type="submit"
            disabled={loading}
            className="group relative overflow-hidden bg-gradient-to-br from-violet-600 via-purple-600 to-indigo-700 hover:from-violet-700 hover:via-purple-700 hover:to-indigo-800 text-white px-8 py-4 rounded-2xl shadow-2xl hover:shadow-3xl transition-all duration-500 disabled:opacity-50 disabled:cursor-not-allowed transform hover:scale-105"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -skew-x-12 -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
            <div className="relative flex items-center gap-3">
              <Save size={22} className="group-hover:scale-110 transition-transform" />
              <span className="font-semibold text-lg tracking-wide">
                {loading ? "Đang tạo..." : "Tạo sản phẩm"}
              </span>
            </div>
          </button>
        </div>

        {/* MAIN CONTENT */}
        <div className="grid grid-cols-12 gap-8">
          {/* LEFT CONTENT - 8/12 */}
          <div className="col-span-12 xl:col-span-8 space-y-8">
            {/* Premium Navigation Tabs */}
            <div className="bg-white/80 backdrop-blur-sm rounded-3xl shadow-sm border border-slate-200/60 p-3">
              <div className="flex space-x-2">
                {[
                  { id: "basic", label: "Thông tin cơ bản", icon: Info, color: "blue" },
                  { id: "attributes", label: "Thuộc tính", icon: Tag, color: "emerald" },
                  { id: "media", label: "Hình ảnh", icon: ImageIcon, color: "violet" },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex items-center gap-3 px-6 py-4 rounded-2xl font-semibold transition-all duration-300 transform hover:scale-105 ${
                      activeTab === tab.id
                        ? `bg-gradient-to-r from-${tab.color}-500 to-${tab.color}-600 text-white shadow-lg`
                        : "text-slate-600 hover:text-slate-800 hover:bg-white/60"
                    }`}
                  >
                    <tab.icon size={20} />
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Basic Information Tab */}
            {activeTab === "basic" && (
              <div className="space-y-8">
                <div className="bg-white/80 backdrop-blur-sm rounded-3xl shadow-sm border border-slate-200/60 p-8">
                  <div className="flex items-center gap-4 mb-8">
                    <div className="p-3 bg-blue-100 rounded-2xl">
                      <Info size={24} className="text-blue-600" />
                    </div>
                    <div>
                      <h3 className="text-2xl font-bold text-slate-800">Thông tin sản phẩm</h3>
                      <p className="text-slate-600 mt-1">Nhập thông tin cơ bản về sản phẩm</p>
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
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          className={`w-full border-2 rounded-2xl px-5 py-4 text-slate-700 placeholder-slate-400 transition-all duration-300 focus:ring-4 focus:ring-blue-200 focus:border-blue-500 ${
                            errors.name ? 'border-red-300 bg-red-50' : 'border-slate-200 hover:border-slate-300'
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
                          Đường dẫn (Slug)
                        </label>
                        <input
                          value={slug}
                          onChange={(e) => setSlug(e.target.value)}
                          className="w-full border-2 border-slate-200 rounded-2xl px-5 py-4 bg-slate-50 text-slate-600 placeholder-slate-400 transition-all duration-300 focus:ring-4 focus:ring-blue-200 focus:border-blue-500 hover:border-slate-300"
                          placeholder="slug-tu-dong-tao"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-sm font-semibold text-slate-700 mb-3">
                          Danh mục *
                        </label>
                        <select
                          name="categoryId"
                          value={categoryId}
                          onChange={(e) => setCategoryId(e.target.value)}
                          className={`w-full border-2 rounded-2xl px-5 py-4 text-slate-700 transition-all duration-300 focus:ring-4 focus:ring-blue-200 focus:border-blue-500 ${
                            errors.categoryId ? 'border-red-300 bg-red-50' : 'border-slate-200 hover:border-slate-300'
                          }`}
                        >
                          <option value="" className="text-slate-400">Chọn danh mục...</option>
                          {loadingData ? (
                            <option disabled className="text-slate-400">Đang tải danh mục...</option>
                          ) : (
                            safeArray(categories).map((c) => (
                              <option key={c.id} value={c.id} className="text-slate-700">
                                {c.name}
                              </option>
                            ))
                          )}
                        </select>
                        {errors.categoryId && (
                          <p className="mt-2 text-sm text-red-600 flex items-center gap-2">
                            <AlertCircle size={16} />
                            {errors.categoryId}
                          </p>
                        )}
                      </div>

                      <div>
                        <label className="block text-sm font-semibold text-slate-700 mb-3">
                          Giá bán *
                        </label>
                        <div className="relative">
                          <span className="absolute left-5 top-1/2 transform -translate-y-1/2 text-slate-500 text-lg">
                            ₫
                          </span>
                          <input
                            name="priceBuy"
                            type="number"
                            value={priceBuy}
                            onChange={(e) => setPriceBuy(e.target.value)}
                            className={`w-full border-2 rounded-2xl pl-12 pr-5 py-4 text-slate-700 transition-all duration-300 focus:ring-4 focus:ring-blue-200 focus:border-blue-500 ${
                              errors.priceBuy ? 'border-red-300 bg-red-50' : 'border-slate-200 hover:border-slate-300'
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
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-3">
                        Mô tả ngắn
                      </label>
                      <textarea
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        className="w-full border-2 border-slate-200 rounded-2xl px-5 py-4 text-slate-700 placeholder-slate-400 transition-all duration-300 focus:ring-4 focus:ring-blue-200 focus:border-blue-500 hover:border-slate-300 resize-none"
                        rows={3}
                        placeholder="Mô tả ngắn gọn về sản phẩm..."
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-3">
                        Nội dung chi tiết *
                      </label>
                      <textarea
                        name="content"
                        value={content}
                        onChange={(e) => setContent(e.target.value)}
                        className={`w-full border-2 rounded-2xl px-5 py-4 text-slate-700 placeholder-slate-400 transition-all duration-300 focus:ring-4 focus:ring-blue-200 focus:border-blue-500 resize-none min-h-[200px] ${
                          errors.content ? 'border-red-300 bg-red-50' : 'border-slate-200 hover:border-slate-300'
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
              </div>
            )}

            {/* Attributes Tab */}
            {activeTab === "attributes" && (
              <div className="bg-white/80 backdrop-blur-sm rounded-3xl shadow-sm border border-slate-200/60 p-8">
                <div className="flex items-center gap-4 mb-8">
                  <div className="p-3 bg-emerald-100 rounded-2xl">
                    <Tag size={24} className="text-emerald-600" />
                  </div>
                  <div>
                    <h3 className="text-2xl font-bold text-slate-800">Thuộc tính sản phẩm</h3>
                    <p className="text-slate-600 mt-1">Thêm các thuộc tính mô tả sản phẩm</p>
                  </div>
                </div>
                
                <div className="space-y-6">
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                    <div className="lg:col-span-2">
                      <label className="block text-sm font-semibold text-slate-700 mb-3">
                        Chọn thuộc tính
                      </label>
                      <select
                        value={selectedAttr}
                        onChange={(e) => setSelectedAttr(e.target.value)}
                        className="w-full border-2 border-slate-200 rounded-2xl px-5 py-4 text-slate-700 transition-all duration-300 focus:ring-4 focus:ring-emerald-200 focus:border-emerald-500 hover:border-slate-300"
                      >
                        <option value="" className="text-slate-400">Chọn thuộc tính có sẵn...</option>
                        {safeArray(attributes).map((a) => (
                          <option key={a.id} value={a.id} className="text-slate-700">
                            {a.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="flex items-end">
                      <button
                        type="button"
                        onClick={() => setShowModal(true)}
                        className="w-full bg-gradient-to-r from-blue-500 to-cyan-600 hover:from-blue-600 hover:to-cyan-700 text-white px-5 py-4 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105 flex items-center justify-center gap-3"
                      >
                        <Plus size={20} />
                        Thêm mới
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                    <div className="lg:col-span-2">
                      <label className="block text-sm font-semibold text-slate-700 mb-3">
                        Giá trị thuộc tính
                      </label>
                      <input
                        value={attrValue}
                        onChange={(e) => setAttrValue(e.target.value)}
                        placeholder="Nhập giá trị thuộc tính..."
                        className="w-full border-2 border-slate-200 rounded-2xl px-5 py-4 text-slate-700 placeholder-slate-400 transition-all duration-300 focus:ring-4 focus:ring-emerald-200 focus:border-emerald-500 hover:border-slate-300"
                      />
                    </div>
                    <div className="flex items-end">
                      <button
                        type="button"
                        onClick={addAttrToTable}
                        className="w-full bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-600 hover:to-green-700 text-white px-5 py-4 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105 flex items-center justify-center gap-3"
                      >
                        <Plus size={20} />
                        Thêm giá trị
                      </button>
                    </div>
                  </div>
                  
                  {errors.attribute && (
                    <p className="text-sm text-red-600 flex items-center gap-2 bg-red-50 border border-red-200 rounded-xl px-4 py-3">
                      <AlertCircle size={16} />
                      {errors.attribute}
                    </p>
                  )}
                </div>

                {/* Premium Attributes Table */}
                <div className="mt-8">
                  <div className="overflow-hidden rounded-2xl border border-slate-200 shadow-sm">
                    <table className="w-full">
                      <thead className="bg-gradient-to-r from-slate-50 to-slate-100">
                        <tr>
                          <th className="px-6 py-4 text-left text-sm font-bold text-slate-700">#</th>
                          <th className="px-6 py-4 text-left text-sm font-bold text-slate-700">Thuộc tính</th>
                          <th className="px-6 py-4 text-left text-sm font-bold text-slate-700">Giá trị</th>
                          <th className="px-6 py-4 text-center text-sm font-bold text-slate-700">Thao tác</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200">
                        {productAttributes.map((attr, i) => (
                          <tr key={attr.id || i} className="hover:bg-slate-50/80 transition-colors">
                            <td className="px-6 py-4 text-sm text-slate-600 font-medium">{i + 1}</td>
                            <td className="px-6 py-4">
                              <span className="inline-flex items-center px-4 py-2 rounded-full text-sm font-bold bg-blue-100 text-blue-700 border border-blue-200">
                                {attr.name}
                              </span>
                            </td>
                            <td className="px-6 py-4 text-sm text-slate-800 font-semibold">{attr.value}</td>
                            <td className="px-6 py-4 text-center">
                              <button
                                type="button"
                                onClick={() => removeAttr(i)}
                                className="inline-flex items-center justify-center w-10 h-10 text-red-500 hover:bg-red-50 rounded-xl transition-all duration-300 hover:scale-110 border border-red-200"
                              >
                                <Trash size={18} />
                              </button>
                            </td>
                          </tr>
                        ))}
                        {productAttributes.length === 0 && (
                          <tr>
                            <td colSpan={4} className="px-6 py-12 text-center">
                              <div className="flex flex-col items-center justify-center text-slate-400">
                                <Tag size={48} className="mb-4 opacity-50" />
                                <p className="text-lg font-medium text-slate-500">Chưa có thuộc tính nào</p>
                                <p className="text-sm mt-1">Thêm thuộc tính để mô tả sản phẩm tốt hơn</p>
                              </div>
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* Media Tab */}
            {activeTab === "media" && (
              <div className="space-y-8">
                {/* Premium Thumbnail Upload */}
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
                    {thumbnailPreview && (
                      <div className="flex-shrink-0">
                        <div className="relative w-64 h-64 rounded-2xl border-4 border-dashed border-violet-200 bg-violet-50 overflow-hidden shadow-lg">
                          <img
                            src={thumbnailPreview}
                            alt="preview"
                            className="w-full h-full object-cover"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
                        </div>
                      </div>
                    )}
                    <div className="flex-1">
                      <label className="block text-sm font-semibold text-slate-700 mb-4">
                        Tải lên ảnh đại diện
                      </label>
                      <div className="border-4 border-dashed border-slate-200 rounded-2xl p-8 text-center hover:border-violet-300 transition-all duration-300 bg-slate-50/50">
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => setThumbnail(e.target.files[0])}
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

                {/* Premium Gallery Upload */}
                <div className="bg-white/80 backdrop-blur-sm rounded-3xl shadow-sm border border-slate-200/60 p-8">
                  <div className="flex items-center gap-4 mb-8">
                    <div className="p-3 bg-purple-100 rounded-2xl">
                      <Palette size={24} className="text-purple-600" />
                    </div>
                    <div>
                      <h3 className="text-2xl font-bold text-slate-800">Thư viện ảnh</h3>
                      <p className="text-slate-600 mt-1">Thêm nhiều ảnh để showcase sản phẩm</p>
                    </div>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-4">
                      Tải lên ảnh phụ (tối đa 10 ảnh)
                    </label>
                    <div className="border-4 border-dashed border-slate-200 rounded-2xl p-8 hover:border-purple-300 transition-all duration-300 bg-slate-50/50">
                      <input
                        type="file"
                        multiple
                        accept="image/*"
                        onChange={handleGalleryUpload}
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
                    
                    {/* Premium Gallery Preview */}
                    {gallery.length > 0 && (
                      <div className="mt-8">
                        <h4 className="text-lg font-semibold text-slate-800 mb-6">
                          Xem trước ({gallery.length}/10 ảnh)
                        </h4>
                        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
                          {gallery.map((img, idx) => (
                            <div key={idx} className="relative group">
                              <div className="aspect-square rounded-xl border-2 border-slate-200 overflow-hidden shadow-sm group-hover:shadow-lg transition-all duration-300">
                                <img
                                  src={URL.createObjectURL(img)}
                                  alt={`gallery-${idx}`}
                                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                                />
                              </div>
                              <button
                                type="button"
                                onClick={() => removeGalleryImage(idx)}
                                className="absolute -top-2 -right-2 w-8 h-8 bg-red-500 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 shadow-lg hover:scale-110"
                              >
                                <Trash size={14} />
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* RIGHT SIDEBAR - 4/12 */}
          <div className="col-span-12 xl:col-span-4 space-y-8">
            {/* Premium Status Card */}
            <div className="bg-white/80 backdrop-blur-sm rounded-3xl shadow-sm border border-slate-200/60 p-8">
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
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                    className="w-full border-2 border-slate-200 rounded-2xl px-5 py-4 text-slate-700 transition-all duration-300 focus:ring-4 focus:ring-slate-200 focus:border-slate-400 hover:border-slate-300"
                  >
                    <option value={1} className="text-emerald-600">🟢 Hiển thị công khai</option>
                    <option value={0} className="text-red-600">🔴 Ẩn sản phẩm</option>
                  </select>
                </div>
                
                <div className="pt-6 border-t border-slate-200">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-slate-600 font-medium">Ngày tạo:</span>
                    <span className="text-slate-800 font-bold">{new Date().toLocaleDateString('vi-VN')}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Premium Quick Actions */}
            <div className="bg-gradient-to-br from-violet-500/10 via-purple-500/10 to-indigo-500/10 rounded-3xl border border-violet-200/60 p-8 backdrop-blur-sm">
              <div className="flex items-center gap-4 mb-6">
                <div className="p-3 bg-violet-100 rounded-2xl">
                  <Zap size={24} className="text-violet-600" />
                </div>
                <h3 className="text-xl font-bold text-slate-800">Mẹo nhanh</h3>
              </div>
              
              <ul className="space-y-4">
                <li className="flex items-start gap-4 p-4 bg-white/50 rounded-2xl border border-white/60">
                  <div className="w-3 h-3 bg-blue-500 rounded-full mt-2 flex-shrink-0"></div>
                  <span className="text-slate-700 font-medium">Điền đầy đủ thông tin cơ bản với mô tả hấp dẫn</span>
                </li>
                <li className="flex items-start gap-4 p-4 bg-white/50 rounded-2xl border border-white/60">
                  <div className="w-3 h-3 bg-emerald-500 rounded-full mt-2 flex-shrink-0"></div>
                  <span className="text-slate-700 font-medium">Sử dụng ảnh chất lượng cao để thu hút khách hàng</span>
                </li>
                <li className="flex items-start gap-4 p-4 bg-white/50 rounded-2xl border border-white/60">
                  <div className="w-3 h-3 bg-amber-500 rounded-full mt-2 flex-shrink-0"></div>
                  <span className="text-slate-700 font-medium">Khai báo thuộc tính chi tiết giúp tìm kiếm tốt hơn</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </form>

      {/* Premium Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md transform transition-all duration-500 scale-95 hover:scale-100">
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
                value={newAttrName}
                onChange={(e) => setNewAttrName(e.target.value)}
                className="w-full border-2 border-slate-200 rounded-2xl px-5 py-4 text-slate-700 placeholder-slate-400 transition-all duration-300 focus:ring-4 focus:ring-blue-200 focus:border-blue-500 hover:border-slate-300 mb-6"
                placeholder="Nhập tên thuộc tính mới..."
                autoFocus
              />
              
              <div className="flex justify-end gap-4">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-6 py-3 text-slate-600 hover:text-slate-800 font-semibold transition-all duration-300 hover:bg-slate-100 rounded-2xl"
                >
                  Hủy bỏ
                </button>
                <button
                  type="button"
                  onClick={handleAddNewAttribute}
                  className="px-8 py-3 bg-gradient-to-r from-blue-500 to-cyan-600 hover:from-blue-600 hover:to-cyan-700 text-white font-semibold rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105"
                >
                  Tạo mới
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}