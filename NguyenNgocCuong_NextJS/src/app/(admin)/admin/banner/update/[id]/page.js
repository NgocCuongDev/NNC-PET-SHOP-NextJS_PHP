"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import { updateBanner, getBannerById } from "../../../../api/apiBanner";
import { ArrowLeft, Upload, ImageIcon, Eye, EyeOff, Loader2, CheckCircle2 } from "lucide-react";

export default function EditBannerPage() {
  const router = useRouter();
  const { id } = useParams();

  const [banner, setBanner] = useState({
    name: "",
    link: "",
    position: "slideshow",
    sort_order: 0,
    description: "",
    status: 1,
    image: null
  });
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [preview, setPreview] = useState(null);
  const [errors, setErrors] = useState({});
  const [success, setSuccess] = useState(false);

  // Lấy banner hiện tại
  useEffect(() => {
    const fetchBanner = async () => {
      try {
        setFetching(true);
        const data = await getBannerById(id);
        setBanner(data);
        setPreview(data.image_url);
      } catch (error) {
        console.error("Lỗi khi lấy dữ liệu banner:", error);
        alert("Không thể tải dữ liệu banner");
      } finally {
        setFetching(false);
      }
    };

    if (id) fetchBanner();
  }, [id]);

  const handleChange = (e) => {
    const { name, value, type } = e.target;
    
    setErrors(prev => ({ ...prev, [name]: "" }));
    
    let processedValue = value;
    
    if (name === "sort_order") {
      processedValue = value === "" ? "" : parseInt(value, 10);
      if (isNaN(processedValue)) processedValue = "";
    } else if (type === "number") {
      processedValue = value === "" ? "" : Number(value);
    }

    setBanner(prev => ({ 
      ...prev, 
      [name]: processedValue 
    }));
  };

  const handleImage = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Validate file type
      const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
      if (!validTypes.includes(file.type)) {
        setErrors(prev => ({ 
          ...prev, 
          image: "Chỉ chấp nhận file ảnh JPG, PNG, WebP" 
        }));
        return;
      }

      // Validate file size (2MB)
      if (file.size > 2 * 1024 * 1024) {
        setErrors(prev => ({ 
          ...prev, 
          image: "Kích thước file tối đa 2MB" 
        }));
        return;
      }

      setErrors(prev => ({ ...prev, image: "" }));
      setPreview(URL.createObjectURL(file));
      setBanner(prev => ({ ...prev, image: file }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!banner.name.trim()) {
      newErrors.name = "Tên banner là bắt buộc";
    } else if (banner.name.length > 255) {
      newErrors.name = "Tên banner không được vượt quá 255 ký tự";
    }

    if (banner.link && banner.link.length > 255) {
      newErrors.link = "Link không được vượt quá 255 ký tự";
    }

    if (!banner.position) {
      newErrors.position = "Vị trí là bắt buộc";
    }

    if (banner.sort_order < 0) {
      newErrors.sort_order = "Thứ tự không được âm";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    setLoading(true);
    setSuccess(false);

    try {
      const formData = new FormData();
      formData.append("name", banner.name.trim());
      formData.append("link", banner.link?.trim() || "");
      formData.append("position", banner.position);
      formData.append("sort_order", banner.sort_order || 0);
      formData.append("description", banner.description?.trim() || "");
      formData.append("status", banner.status);
      
      if (banner.image instanceof File) {
        formData.append("image", banner.image);
      }

      await updateBanner(id, formData);
      
      setSuccess(true);
      setTimeout(() => {
        router.push("/admin/banner");
      }, 1500);
      
    } catch (err) {
      console.error("Lỗi khi cập nhật banner:", err);
      const errorMessage = err.response?.data?.message || "Có lỗi xảy ra khi cập nhật banner";
      alert(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    if (window.confirm("Bạn có chắc muốn hủy? Các thay đổi chưa lưu sẽ bị mất.")) {
      router.push("/admin/banner");
    }
  };

  // Hàm kiểm tra link là đường dẫn tương đối
  const isRelativePath = (path) => {
    return typeof path === 'string' && path.startsWith('/');
  };

  // Hàm tạo link hoàn chỉnh để hiển thị
  const getDisplayLink = (link) => {
    if (!link) return '';
    if (isRelativePath(link)) {
      // Nếu là đường dẫn tương đối, thêm domain hiện tại
      return `${window.location.origin}${link}`;
    }
    return link;
  };

  if (fetching) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 text-indigo-600 animate-spin mx-auto mb-4" />
          <p className="text-gray-600 text-lg font-medium">Đang tải dữ liệu banner...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <button
            onClick={() => router.push("/admin/banner")}
            className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors mb-6 group"
          >
            <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
            <span className="font-medium">Quay lại danh sách</span>
          </button>

          <div className="flex items-center gap-4">
            <div className="p-3 bg-white rounded-2xl shadow-lg">
              <Upload className="w-8 h-8 text-indigo-600" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Cập nhật Banner</h1>
              <p className="text-gray-600 mt-1">Chỉnh sửa và cập nhật thông tin banner</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
          {/* Form Section */}
          <div className="space-y-6">
            <div className="bg-white rounded-2xl shadow-xl p-6 sm:p-8">
              <div className="flex items-center gap-3 mb-6 pb-6 border-b border-gray-100">
                <div className="p-2 bg-indigo-50 rounded-lg">
                  <ImageIcon className="w-5 h-5 text-indigo-600" />
                </div>
                <h2 className="text-xl font-semibold text-gray-900">Thông tin Banner</h2>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Tên Banner */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Tên Banner <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={banner.name}
                    onChange={handleChange}
                    className={`w-full rounded-xl border px-4 py-3 focus:outline-none focus:ring-2 transition-all ${
                      errors.name 
                        ? "border-red-300 focus:ring-red-500 focus:border-red-500" 
                        : "border-gray-300 focus:ring-indigo-500 focus:border-indigo-500"
                    }`}
                    placeholder="Nhập tên banner..."
                  />
                  {errors.name && (
                    <p className="mt-2 text-sm text-red-600 flex items-center gap-1">
                      <span>⚠</span> {errors.name}
                    </p>
                  )}
                </div>

                {/* Link và Vị trí */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Link
                    </label>
                    <input
                      type="text"
                      name="link"
                      value={banner.link}
                      onChange={handleChange}
                      className={`w-full rounded-xl border px-4 py-3 focus:outline-none focus:ring-2 transition-all ${
                        errors.link 
                          ? "border-red-300 focus:ring-red-500 focus:border-red-500" 
                          : "border-gray-300 focus:ring-indigo-500 focus:border-indigo-500"
                      }`}
                      placeholder="https://... hoặc /path"
                    />
                    <p className="mt-1 text-xs text-gray-500">
                      Nhập đường dẫn đầy đủ (https://...) hoặc đường dẫn tương đối (/san-pham)
                    </p>
                    {errors.link && (
                      <p className="mt-2 text-sm text-red-600 flex items-center gap-1">
                        <span>⚠</span> {errors.link}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Vị trí <span className="text-red-500">*</span>
                    </label>
                    <select
                      name="position"
                      value={banner.position}
                      onChange={handleChange}
                      className={`w-full rounded-xl border px-4 py-3 focus:outline-none focus:ring-2 transition-all ${
                        errors.position 
                          ? "border-red-300 focus:ring-red-500 focus:border-red-500" 
                          : "border-gray-300 focus:ring-indigo-500 focus:border-indigo-500"
                      }`}
                    >
                      <option value="slideshow">Slideshow</option>
                      <option value="ads">Quảng cáo</option>                      
                    </select>
                    {errors.position && (
                      <p className="mt-2 text-sm text-red-600 flex items-center gap-1">
                        <span>⚠</span> {errors.position}
                      </p>
                    )}
                  </div>
                </div>

                {/* Thứ tự và Trạng thái */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Thứ tự
                    </label>
                    <input
                      type="number"
                      name="sort_order"
                      value={banner.sort_order}
                      onChange={handleChange}
                      min="0"
                      className={`w-full rounded-xl border px-4 py-3 focus:outline-none focus:ring-2 transition-all ${
                        errors.sort_order 
                          ? "border-red-300 focus:ring-red-500 focus:border-red-500" 
                          : "border-gray-300 focus:ring-indigo-500 focus:border-indigo-500"
                      }`}
                      placeholder="0"
                    />
                    {errors.sort_order && (
                      <p className="mt-2 text-sm text-red-600 flex items-center gap-1">
                        <span>⚠</span> {errors.sort_order}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Trạng thái
                    </label>
                    <div className="flex gap-4">
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="radio"
                          name="status"
                          value={1}
                          checked={banner.status == 1}
                          onChange={handleChange}
                          className="w-4 h-4 text-indigo-600 focus:ring-indigo-500"
                        />
                        <span className="flex items-center gap-2 text-green-600">
                          <Eye className="w-4 h-4" />
                          Hoạt động
                        </span>
                      </label>
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="radio"
                          name="status"
                          value={0}
                          checked={banner.status == 0}
                          onChange={handleChange}
                          className="w-4 h-4 text-indigo-600 focus:ring-indigo-500"
                        />
                        <span className="flex items-center gap-2 text-red-600">
                          <EyeOff className="w-4 h-4" />
                          Tắt
                        </span>
                      </label>
                    </div>
                  </div>
                </div>

                {/* Mô tả */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Mô tả
                  </label>
                  <textarea
                    name="description"
                    rows="4"
                    value={banner.description}
                    onChange={handleChange}
                    className="w-full rounded-xl border border-gray-300 px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all resize-none"
                    placeholder="Nhập mô tả cho banner..."
                  />
                </div>

                {/* Upload ảnh */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Ảnh Banner
                  </label>
                  <label
                    htmlFor="bannerImage"
                    className={`flex flex-col items-center justify-center w-full h-32 border-2 border-dashed rounded-2xl cursor-pointer transition-all duration-300 ${
                      errors.image 
                        ? "border-red-300 bg-red-50 hover:bg-red-100" 
                        : "border-indigo-300 bg-indigo-50 hover:bg-indigo-100"
                    }`}
                  >
                    <Upload className={`w-8 h-8 mb-2 ${errors.image ? 'text-red-400' : 'text-indigo-400'}`} />
                    <span className={`font-medium ${errors.image ? 'text-red-500' : 'text-indigo-500'}`}>
                      {errors.image ? errors.image : "Chọn hoặc kéo thả ảnh"}
                    </span>
                    <span className="text-sm text-gray-500 mt-1">JPG, PNG, WebP (tối đa 2MB)</span>
                  </label>
                  <input
                    id="bannerImage"
                    type="file"
                    onChange={handleImage}
                    accept="image/jpeg,image/jpg,image/png,image/webp"
                    className="hidden"
                  />
                </div>

                {/* Action Buttons */}
                <div className="flex gap-4 pt-6 border-t border-gray-100">
                  <button
                    type="button"
                    onClick={handleCancel}
                    disabled={loading}
                    className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 font-medium rounded-xl hover:bg-gray-50 transition-all disabled:opacity-50"
                  >
                    Hủy bỏ
                  </button>
                  <button
                    type="submit"
                    disabled={loading}
                    className="flex-1 px-6 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-medium rounded-xl shadow-lg hover:shadow-xl hover:scale-[1.02] transform transition-all disabled:opacity-50 disabled:transform-none disabled:hover:shadow-lg flex items-center justify-center gap-2"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin" />
                        Đang cập nhật...
                      </>
                    ) : success ? (
                      <>
                        <CheckCircle2 className="w-5 h-5" />
                        Thành công!
                      </>
                    ) : (
                      "Cập nhật Banner"
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>

          {/* Preview Section */}
          <div className="space-y-6">
            <div className="bg-white rounded-2xl shadow-xl p-6 sm:p-8 h-fit sticky top-8">
              <div className="flex items-center gap-3 mb-6 pb-6 border-b border-gray-100">
                <div className="p-2 bg-purple-50 rounded-lg">
                  <Eye className="w-5 h-5 text-purple-600" />
                </div>
                <h2 className="text-xl font-semibold text-gray-900">Xem trước</h2>
              </div>

              {preview ? (
                <div className="space-y-6">
                  <div className="relative rounded-2xl overflow-hidden bg-gray-100 aspect-video flex items-center justify-center">
                    <img
                      src={preview}
                      alt="Preview"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  
                  <div className="space-y-4 p-4 bg-gray-50 rounded-xl">
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 mb-2">
                        {banner.name || "Chưa có tên"}
                      </h3>
                      {banner.description && (
                        <p className="text-gray-600 text-sm leading-relaxed">
                          {banner.description}
                        </p>
                      )}
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="font-medium text-gray-500">Vị trí:</span>
                        <span className="ml-2 text-gray-900 capitalize">{banner.position}</span>
                      </div>
                      <div>
                        <span className="font-medium text-gray-500">Thứ tự:</span>
                        <span className="ml-2 text-gray-900">{banner.sort_order || 0}</span>
                      </div>
                      <div>
                        <span className="font-medium text-gray-500">Trạng thái:</span>
                        <span className={`ml-2 font-medium ${
                          banner.status == 1 ? 'text-green-600' : 'text-red-600'
                        }`}>
                          {banner.status == 1 ? 'Hoạt động' : 'Tắt'}
                        </span>
                      </div>
                      {banner.link && (
                        <div className="col-span-2">
                          <span className="font-medium text-gray-500">Link:</span>
                          <a 
                            href={getDisplayLink(banner.link)} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="ml-2 text-indigo-600 hover:text-indigo-500 truncate block"
                            title={getDisplayLink(banner.link)}
                          >
                            {banner.link}
                          </a>
                          {isRelativePath(banner.link) && (
                            <p className="text-xs text-gray-400 mt-1">
                              Đường dẫn tương đối → {getDisplayLink(banner.link)}
                            </p>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-center py-12">
                  <ImageIcon className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-500 font-medium">Chưa có ảnh để xem trước</p>
                  <p className="text-gray-400 text-sm mt-1">Hãy chọn một ảnh để xem trước</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}