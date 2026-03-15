"use client";

import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { createBanner } from "../../../api/apiBanner";
import { Upload, ImageIcon, X, Eye, EyeOff, ArrowLeft, Sparkles, Plus, Minus, Settings, Layout } from "lucide-react";
import toast from "react-hot-toast";

export default function AddBannerPage() {
  const router = useRouter();

  const [form, setForm] = useState({
    name: "",
    link: "",
    position: "slideshow",
    sort_order: "",
    description: "",
    status: 1,
  });
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [dragActive, setDragActive] = useState(false);

  const handleChange = (e) => {
    const { name, value, type } = e.target;
    setForm(prev => ({
      ...prev,
      [name]: type === 'number' ? value : value // Giữ nguyên string để cho phép xóa
    }));
  };

  const handleStatusChange = (value) => {
    setForm(prev => ({
      ...prev,
      status: value
    }));
  };

  const handleSortOrderChange = (value) => {
    // Cho phép xóa hoàn toàn và chỉ nhập số
    if (value === '' || /^\d*$/.test(value)) {
      setForm(prev => ({
        ...prev,
        sort_order: value
      }));
    }
  };

  const getSortOrderValue = () => {
    // Trả về 0 nếu rỗng, ngược lại trả về số
    return form.sort_order === '' ? 0 : parseInt(form.sort_order) || 0;
  };

  const incrementSortOrder = () => {
    const currentValue = getSortOrderValue();
    setForm(prev => ({
      ...prev,
      sort_order: (currentValue + 1).toString()
    }));
  };

  const decrementSortOrder = () => {
    const currentValue = getSortOrderValue();
    if (currentValue > 0) {
      setForm(prev => ({
        ...prev,
        sort_order: (currentValue - 1).toString()
      }));
    }
  };

  const quickSetSortOrder = (value) => {
    setForm(prev => ({
      ...prev,
      sort_order: value.toString()
    }));
  };

  const handleDrag = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  }, []);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      if (file.type.startsWith('image/')) {
        handleFileSelection(file);
      } else {
        toast.error('Vui lòng chọn file ảnh');
      }
    }
  }, []);

  const handleFileSelection = (file) => {
    if (file.size > 2 * 1024 * 1024) {
      toast.error('Kích thước ảnh không được vượt quá 2MB');
      return;
    }
    
    setImage(file);
    const previewUrl = URL.createObjectURL(file);
    setPreview(previewUrl);
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    handleFileSelection(file);
  };

  const removeImage = () => {
    setImage(null);
    if (preview) {
      URL.revokeObjectURL(preview);
    }
    setPreview(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!form.name.trim()) {
      toast.error('Vui lòng nhập tên banner');
      return;
    }
    
    if (!image) {
      toast.error('Vui lòng chọn ảnh banner');
      return;
    }

    setLoading(true);
    
    const formData = new FormData();
    const finalForm = {
      ...form,
      sort_order: getSortOrderValue() // Đảm bảo luôn có giá trị số
    };
    
    Object.entries(finalForm).forEach(([key, value]) => {
      formData.append(key, value.toString());
    });
    formData.append("image", image);

    try {
      await createBanner(formData);
      toast.success('🎉 Thêm banner thành công!', {
        style: {
          background: '#10b981',
          color: 'white',
        },
        iconTheme: {
          primary: 'white',
          secondary: '#10b981',
        },
      });
      
      setForm({
        name: "",
        link: "",
        position: "slideshow",
        sort_order: "",
        description: "",
        status: 1,
      });
      removeImage();
      
      setTimeout(() => router.push("/admin/banner"), 1500);
    } catch (err) {
      console.error(err);
      toast.error('❌ Có lỗi xảy ra khi thêm banner!');
    } finally {
      setLoading(false);
    }
  };

  const displaySortOrder = form.sort_order === '' ? '0' : form.sort_order;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={() => router.push("/admin/banner")}
              className="flex items-center gap-2 text-slate-600 hover:text-slate-800 transition-colors group bg-white/80 backdrop-blur-sm px-4 py-2 rounded-xl border border-white/20 shadow-sm hover:shadow-md"
            >
              <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
              <span>Quay lại danh sách</span>
            </button>
          </div>
          <div className="flex items-center gap-3">
            <Sparkles className="w-6 h-6 text-indigo-500" />
            <h1 className="text-3xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
              Tạo Banner Mới
            </h1>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Thông tin cơ bản */}
          <div className="lg:col-span-2 space-y-6">
            {/* Thông tin chính */}
            <div className="bg-white/80 backdrop-blur-xl rounded-2xl shadow-2xl p-8 border border-white/20">
              <div className="flex items-center gap-3 mb-8 pb-6 border-b border-slate-100">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <Layout className="w-6 h-6 text-blue-600" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-slate-800">Thông tin Banner</h2>
                  <p className="text-slate-500 text-sm mt-1">Nhập thông tin cơ bản của banner</p>
                </div>
              </div>

              <div className="space-y-6">
                {/* Tên Banner */}
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Tên Banner <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    placeholder="Ví dụ: Siêu sale tháng 12 - Giảm đến 50%"
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200 bg-white/50"
                    required
                  />
                </div>

                {/* Link */}
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Đường dẫn khi click
                  </label>
                  <input
                    type="text"
                    name="link"
                    value={form.link}
                    onChange={handleChange}
                    placeholder="/san-pham/khuyen-mai"
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200 bg-white/50"
                  />
                </div>

                {/* Mô tả */}
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Mô tả banner
                  </label>
                  <textarea
                    name="description"
                    value={form.description}
                    onChange={handleChange}
                    rows="4"
                    placeholder="Nhập mô tả chi tiết về banner (không bắt buộc)..."
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200 bg-white/50 resize-none"
                  ></textarea>
                </div>
              </div>
            </div>

            {/* Upload Ảnh với Preview */}
            <div className="bg-white/80 backdrop-blur-xl rounded-2xl shadow-2xl p-8 border border-white/20">
              <div className="flex items-center gap-3 mb-8 pb-6 border-b border-slate-100">
                <div className="p-2 bg-green-100 rounded-lg">
                  <ImageIcon className="w-6 h-6 text-green-600" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-slate-800">Ảnh Banner</h2>
                  <p className="text-slate-500 text-sm mt-1">Tải lên hình ảnh và xem trước</p>
                </div>
              </div>

              <div className="space-y-6">
                {/* Khu vực Upload */}
                {!preview ? (
                  <div
                    className={`relative border-2 border-dashed rounded-2xl p-12 text-center transition-all duration-300 ${
                      dragActive 
                        ? 'border-indigo-400 bg-indigo-50 scale-[1.02]' 
                        : 'border-slate-300 bg-slate-50/50 hover:border-indigo-300 hover:bg-indigo-50/30'
                    }`}
                    onDragEnter={handleDrag}
                    onDragLeave={handleDrag}
                    onDragOver={handleDrag}
                    onDrop={handleDrop}
                  >
                    <input
                      id="bannerImage"
                      type="file"
                      onChange={handleImageChange}
                      accept="image/*"
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    />
                    <div className="space-y-6">
                      <div className="w-20 h-20 mx-auto bg-indigo-100 rounded-2xl flex items-center justify-center">
                        <Upload className="w-10 h-10 text-indigo-600" />
                      </div>
                      <div>
                        <p className="text-slate-700 font-medium text-xl mb-2">
                          Kéo thả ảnh vào đây
                        </p>
                        <p className="text-slate-500 text-lg">
                          hoặc <span className="text-indigo-600 font-semibold">chọn từ máy tính</span>
                        </p>
                        <p className="text-slate-400 text-sm mt-4">
                          Định dạng: PNG, JPG, WEBP • Kích thước tối đa: 2MB
                        </p>
                      </div>
                    </div>
                  </div>
                ) : (
                  /* Khu vực Preview */
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="text-lg font-semibold text-slate-700">Xem trước ảnh</h3>
                      <button
                        onClick={removeImage}
                        className="flex items-center gap-2 px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors"
                      >
                        <X className="w-4 h-4" />
                        <span>Chọn ảnh khác</span>
                      </button>
                    </div>
                    
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                      {/* Preview ảnh lớn */}
                      <div className="space-y-3">
                        <div className="text-sm text-slate-600 font-medium">Ảnh đầy đủ:</div>
                        <div className="relative bg-slate-100 rounded-2xl p-4 border-2 border-dashed border-slate-200">
                          <img
                            src={preview}
                            alt="Preview"
                            className="w-full h-64 object-contain rounded-xl"
                          />
                        </div>
                      </div>

                      {/* Thông tin ảnh */}
                      <div className="space-y-4">
                        <div>
                          <div className="text-sm text-slate-600 font-medium mb-2">Thông tin ảnh:</div>
                          <div className="bg-slate-50 rounded-xl p-4 space-y-3">
                            <div className="flex justify-between items-center">
                              <span className="text-slate-600">Tên file:</span>
                              <span className="font-medium text-slate-800 truncate max-w-[200px]">
                                {image?.name}
                              </span>
                            </div>
                            <div className="flex justify-between items-center">
                              <span className="text-slate-600">Kích thước:</span>
                              <span className="font-medium text-slate-800">
                                {(image?.size / 1024 / 1024).toFixed(2)} MB
                              </span>
                            </div>
                            <div className="flex justify-between items-center">
                              <span className="text-slate-600">Định dạng:</span>
                              <span className="font-medium text-slate-800 uppercase">
                                {image?.type.split('/')[1]}
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Preview tỷ lệ slideshow */}
                        <div>
                          <div className="text-sm text-slate-600 font-medium mb-2">Tỷ lệ slideshow (16:9):</div>
                          <div className="relative bg-slate-900 rounded-xl overflow-hidden border-2 border-slate-700">
                            <div className="aspect-w-16 aspect-h-9">
                              <img
                                src={preview}
                                alt="Slideshow Preview"
                                className="w-full h-32 object-cover"
                              />
                            </div>
                            <div className="absolute bottom-2 right-2 bg-black/70 text-white text-xs px-2 py-1 rounded">
                              16:9
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Cảnh báo nếu ảnh không phù hợp */}
                    <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
                      <div className="flex items-start gap-3">
                        <div className="w-5 h-5 bg-amber-500 rounded-full flex items-center justify-center mt-0.5">
                          <span className="text-white text-xs">!</span>
                        </div>
                        <div className="flex-1">
                          <div className="text-amber-800 font-medium text-sm mb-1">
                            Đề xuất kích thước ảnh
                          </div>
                          <div className="text-amber-700 text-xs">
                            Để hiển thị tốt nhất, nên sử dụng ảnh có tỷ lệ 16:9 với kích thước tối thiểu 1200x675px
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Right Column - Cài đặt */}
          <div className="space-y-6">
            {/* Cài đặt hiển thị */}
            <div className="bg-white/80 backdrop-blur-xl rounded-2xl shadow-2xl p-8 border border-white/20">
              <div className="flex items-center gap-3 mb-8 pb-6 border-b border-slate-100">
                <div className="p-2 bg-purple-100 rounded-lg">
                  <Settings className="w-6 h-6 text-purple-600" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-slate-800">Cài đặt hiển thị</h2>
                  <p className="text-slate-500 text-sm mt-1">Tùy chỉnh vị trí và trạng thái</p>
                </div>
              </div>

              <div className="space-y-6">
                {/* Vị trí hiển thị */}
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-3">
                    Vị trí hiển thị
                  </label>
                  <select
                    name="position"
                    value={form.position}
                    onChange={handleChange}
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200 bg-white/50"
                  >
                    <option value="slideshow">Slideshow Trang Chủ</option>
                    <option value="ads">Quảng Cáo Sidebar</option>                    
                  </select>
                </div>

                {/* Thứ tự sắp xếp - Phiên bản tích hợp hoàn chỉnh */}
                <div className="bg-slate-50/80 rounded-2xl p-6 border border-slate-200">
                  <label className="block text-sm font-semibold text-slate-700 mb-4">
                    Thứ tự sắp xếp
                  </label>
                  
                  {/* Input và nút điều chỉnh tích hợp */}
                  <div className="flex items-center gap-3 mb-4">
                    <button
                      type="button"
                      onClick={decrementSortOrder}
                      className="p-3 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 transition-all duration-200 disabled:opacity-30 disabled:cursor-not-allowed shadow-sm"
                      disabled={getSortOrderValue() <= 0}
                    >
                      <Minus className="w-5 h-5 text-slate-600" />
                    </button>
                    
                    <div className="flex-1 text-center relative">
                      <input
                        type="text"
                        inputMode="numeric"
                        pattern="[0-9]*"
                        value={form.sort_order}
                        onChange={(e) => handleSortOrderChange(e.target.value)}
                        placeholder="0"
                        className="w-full rounded-xl border border-slate-300 px-4 py-3 text-2xl font-bold text-center focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200 bg-white"
                      />
                      {form.sort_order === '' && (
                        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                          <span className="text-2xl font-bold text-slate-800 opacity-50">0</span>
                        </div>
                      )}
                    </div>
                    
                    <button
                      type="button"
                      onClick={incrementSortOrder}
                      className="p-3 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 transition-all duration-200 shadow-sm"
                    >
                      <Plus className="w-5 h-5 text-slate-600" />
                    </button>
                  </div>

                  {/* Các giá trị thông dụng */}
                  <div className="mb-4">
                    <div className="text-sm text-slate-600 mb-2 font-medium text-center">Giá trị nhanh:</div>
                    <div className="grid grid-cols-4 gap-2">
                      {[0, 1, 5, 10].map((value) => (
                        <button
                          key={value}
                          type="button"
                          onClick={() => quickSetSortOrder(value)}
                          className={`p-2 rounded-lg border transition-all duration-200 text-sm font-medium ${
                            getSortOrderValue() === value
                              ? 'border-indigo-500 bg-indigo-50 text-indigo-700 shadow-sm'
                              : 'border-slate-200 bg-white text-slate-600 hover:border-indigo-300 hover:bg-indigo-50/50'
                          }`}
                        >
                          {value}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Hiển thị giá trị hiện tại và hướng dẫn */}
                  <div className="text-center space-y-2">
                    <div className="text-sm text-slate-600">
                      Giá trị hiện tại: <span className="font-bold text-slate-800">{displaySortOrder}</span>
                    </div>
                    <div className="text-xs text-slate-500 space-y-1">
                      <div>• Số nhỏ hơn → Hiển thị trước</div>
                      <div>• Số 0 → Ưu tiên cao nhất</div>
                      <div>• Có thể xóa và nhập số mới</div>
                    </div>
                  </div>
                </div>

                {/* Trạng thái */}
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-3">
                    Trạng thái
                  </label>
                  <div className="grid grid-cols-1 gap-3">
                    <button
                      type="button"
                      onClick={() => handleStatusChange(1)}
                      className={`p-4 rounded-xl border-2 transition-all duration-200 flex items-center gap-4 ${
                        form.status === 1
                          ? 'border-green-500 bg-green-50 shadow-sm'
                          : 'border-slate-200 bg-white hover:border-green-300 hover:bg-green-50/50'
                      }`}
                    >
                      <div className={`p-2 rounded-lg ${
                        form.status === 1 ? 'bg-green-100' : 'bg-slate-100'
                      }`}>
                        <Eye className={`w-5 h-5 ${
                          form.status === 1 ? 'text-green-600' : 'text-slate-400'
                        }`} />
                      </div>
                      <div className="text-left">
                        <div className={`font-semibold ${
                          form.status === 1 ? 'text-green-700' : 'text-slate-600'
                        }`}>
                          Hiển thị
                        </div>
                        <div className="text-xs text-slate-500 mt-1">
                          Banner sẽ xuất hiện trên website
                        </div>
                      </div>
                    </button>
                    
                    <button
                      type="button"
                      onClick={() => handleStatusChange(0)}
                      className={`p-4 rounded-xl border-2 transition-all duration-200 flex items-center gap-4 ${
                        form.status === 0
                          ? 'border-red-500 bg-red-50 shadow-sm'
                          : 'border-slate-200 bg-white hover:border-red-300 hover:bg-red-50/50'
                      }`}
                    >
                      <div className={`p-2 rounded-lg ${
                        form.status === 0 ? 'bg-red-100' : 'bg-slate-100'
                      }`}>
                        <EyeOff className={`w-5 h-5 ${
                          form.status === 0 ? 'text-red-600' : 'text-slate-400'
                        }`} />
                      </div>
                      <div className="text-left">
                        <div className={`font-semibold ${
                          form.status === 0 ? 'text-red-700' : 'text-slate-600'
                        }`}>
                          Ẩn
                        </div>
                        <div className="text-xs text-slate-500 mt-1">
                          Banner sẽ tạm thời ẩn đi
                        </div>
                      </div>
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Nút Submit */}
            <button
              type="submit"
              onClick={handleSubmit}
              disabled={loading || !image || !form.name.trim()}
              className={`w-full py-4 px-6 rounded-xl font-semibold text-white transition-all duration-300 ${
                loading || !image || !form.name.trim()
                  ? 'bg-slate-400 cursor-not-allowed'
                  : 'bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 shadow-lg hover:shadow-xl transform hover:scale-[1.02]'
              }`}
            >
              {loading ? (
                <div className="flex items-center justify-center gap-3">
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span className="text-lg">Đang tạo banner...</span>
                </div>
              ) : (
                <span className="text-lg">Tạo Banner Mới</span>
              )}
            </button>

            {/* Thông tin hướng dẫn */}
            <div className="bg-blue-50/80 rounded-2xl p-6 border border-blue-200">
              <h3 className="font-semibold text-blue-800 mb-3 flex items-center gap-2">
                <Sparkles className="w-4 h-4" />
                Mẹo sử dụng
              </h3>
              <ul className="text-sm text-blue-700 space-y-2">
                <li>• Chọn ảnh có tỷ lệ phù hợp với vị trí hiển thị</li>
                <li>• Đặt thứ tự 0 cho banner quan trọng nhất</li>
                <li>• Có thể xóa số và nhập số mới hoàn toàn</li>
                <li>• Có thể ẩn banner mà không cần xóa</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}