"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { motion } from "framer-motion";
import { getUserById, updateUser } from "../../../../api/apiUser";
import { IMAGE_URL } from "../../../../../config";
import { 
  User, 
  Mail, 
  Phone, 
  UserCircle, 
  Lock, 
  Shield, 
  Activity,
  Camera,
  ArrowLeft,
  Save,
  Eye,
  EyeOff,
  AlertCircle,
  RefreshCw,
  Upload,
  X
} from "lucide-react";

export default function UserUpdatePage() {
  const router = useRouter();
  const params = useParams();
  const userId = params.id;

  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [user, setUser] = useState(null);
  const [preview, setPreview] = useState(null);
  const [showPassword, setShowPassword] = useState(false);
  const [avatarFile, setAvatarFile] = useState(null);

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors, isDirty },
  } = useForm();

  const watchedFields = watch();

  useEffect(() => {
    const fetchUser = async () => {
      try {
        setLoading(true);
        const data = await getUserById(userId);
        if (data) {
          setUser(data);
          // Sử dụng IMAGE_URL từ config
          const avatarUrl = data.avatar 
            ? data.avatar.startsWith('http') 
              ? data.avatar 
              : `${IMAGE_URL}${data.avatar}`
            : '/default-avatar.png';
          setPreview(avatarUrl);
          
          reset({
            name: data.name,
            email: data.email,
            username: data.username,
            phone: data.phone || "",
            roles: data.roles,
            status: data.status.toString(),
            address: data.address || "",
          });
        }
      } catch (error) {
        toast.error("Không thể tải thông tin người dùng");
        console.error("Fetch user error:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchUser();
  }, [userId, reset]);

  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Validate file type
      const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
      if (!allowedTypes.includes(file.type)) {
        toast.error("❌ Chỉ chấp nhận file ảnh: JPG, JPEG, PNG, WEBP");
        return;
      }
      
      // Validate file size (2MB)
      if (file.size > 2 * 1024 * 1024) {
        toast.error("❌ Kích thước ảnh không được vượt quá 2MB!");
        return;
      }
      
      setAvatarFile(file);
      setPreview(URL.createObjectURL(file));
      toast.success("✅ Ảnh đã được chọn thành công!");
    }
  };

  const removeAvatar = () => {
    setAvatarFile(null);
    // Reset về avatar cũ
    if (user?.avatar) {
      const avatarUrl = user.avatar.startsWith('http') 
        ? user.avatar 
        : `${IMAGE_URL}${user.avatar}`;
      setPreview(avatarUrl);
    } else {
      setPreview('/default-avatar.png');
    }
    const fileInput = document.querySelector('input[type="file"]');
    if (fileInput) fileInput.value = '';
  };

  const onSubmit = async (formData) => {
    try {
      setUpdating(true);
      
      // Luôn sử dụng FormData để tránh lỗi mixed content
      const submitData = new FormData();
      
      // Thêm tất cả các field vào FormData
      Object.keys(formData).forEach(key => {
        if (formData[key] !== undefined && formData[key] !== null && formData[key] !== '') {
          submitData.append(key, formData[key]);
        }
      });

      // Thêm avatar file nếu có
      if (avatarFile) {
        submitData.append('avatar', avatarFile);
      }

      // Debug: log dữ liệu gửi đi
      console.log('📤 Sending FormData với các fields:');
      for (let [key, value] of submitData.entries()) {
        if (key === 'avatar') {
          console.log(`${key}:`, 'File object');
        } else {
          console.log(`${key}:`, value);
        }
      }

      await updateUser(userId, submitData);
      toast.success("🎉 Cập nhật thành viên thành công!");
      router.push("/admin/user");
    } catch (err) {
      const errorMsg = err.response?.data?.message || "Có lỗi xảy ra khi cập nhật";
      const backendErrors = err.response?.data?.errors || {};
      
      // Hiển thị lỗi chi tiết từ backend
      if (backendErrors.name) {
        toast.error(`❌ Họ tên: ${backendErrors.name[0]}`);
      } else if (backendErrors.email) {
        toast.error(`❌ Email: ${backendErrors.email[0]}`);
      } else if (backendErrors.username) {
        toast.error(`❌ Username: ${backendErrors.username[0]}`);
      } else if (backendErrors.phone) {
        toast.error(`❌ Số điện thoại: ${backendErrors.phone[0]}`);
      } else if (backendErrors.avatar) {
        toast.error(`❌ Ảnh đại diện: ${backendErrors.avatar[0]}`);
      } else {
        toast.error(`❌ ${errorMsg}`);
      }
      
      console.error("Update error details:", {
        status: err.response?.status,
        data: err.response?.data,
        message: err.message
      });
    } finally {
      setUpdating(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/20 flex items-center justify-center p-6">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center"
        >
          <div className="w-16 h-16 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-slate-600 text-lg">Đang tải thông tin người dùng...</p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/20 p-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <div className="flex items-center gap-4 mb-6">
          <button
            onClick={() => router.push('/admin/user')}
            className="flex items-center gap-2 px-4 py-2 text-slate-600 hover:text-slate-800 hover:bg-white rounded-xl transition-all duration-300"
          >
            <ArrowLeft size={20} />
            <span>Quay lại</span>
          </button>
        </div>
        
        <div className="text-center">
          <motion.h1 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-4xl font-bold bg-gradient-to-r from-slate-800 to-indigo-600 bg-clip-text text-transparent mb-3"
          >
            Cập Nhật Thành Viên
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-slate-600 text-lg max-w-2xl mx-auto"
          >
            Chỉnh sửa thông tin và cập nhật quyền hạn cho {user?.name}
          </motion.p>
        </div>
      </motion.div>

      {/* Form Container */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="max-w-4xl mx-auto"
      >
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl border border-white/20 overflow-hidden">
          <form onSubmit={handleSubmit(onSubmit)}>
            <div className="p-8">
              {/* Avatar Section */}
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.4 }}
                className="flex flex-col items-center mb-8"
              >
                <div className="relative group mb-4">
                  <div className="w-32 h-32 rounded-full border-4 border-white shadow-2xl overflow-hidden">
                    <img
                      src={preview || "/default-avatar.png"}
                      alt="Avatar"
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        e.target.src = "/default-avatar.png";
                      }}
                    />
                  </div>
                  <div className="absolute inset-0 bg-black/40 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                    <Camera size={24} className="text-white" />
                  </div>
                  {avatarFile && (
                    <button
                      type="button"
                      onClick={removeAvatar}
                      className="absolute -top-2 -right-2 w-8 h-8 bg-rose-500 rounded-full border-2 border-white flex items-center justify-center shadow-lg hover:scale-110 transition-transform duration-200"
                    >
                      <X size={14} className="text-white" />
                    </button>
                  )}
                </div>
                
                <label className="cursor-pointer">
                  <input
                    type="file"
                    accept=".jpg,.jpeg,.png,.webp"
                    onChange={handleAvatarChange}
                    className="hidden"
                  />
                  <div className="flex items-center gap-2 px-4 py-2 bg-indigo-500 text-white rounded-xl hover:bg-indigo-600 transition-colors duration-300">
                    <Upload size={16} />
                    <span>Thay đổi ảnh đại diện</span>
                  </div>
                </label>
                <p className="text-xs text-slate-500 mt-2">
                  Hỗ trợ: JPG, JPEG, PNG, WEBP (tối đa 2MB)
                </p>
              </motion.div>

              {/* Form Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Name */}
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.5 }}
                  className="space-y-2"
                >
                  <label className="flex items-center gap-2 text-sm font-medium text-slate-700">
                    <User size={16} />
                    Họ và Tên *
                  </label>
                  <input
                    type="text"
                    {...register("name", { 
                      required: "Vui lòng nhập họ tên",
                      minLength: {
                        value: 2,
                        message: "Họ tên phải có ít nhất 2 ký tự"
                      }
                    })}
                    className={`w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-indigo-400 transition-all duration-300 ${
                      errors.name 
                        ? "border-rose-500 bg-rose-50 focus:border-rose-500" 
                        : "border-slate-200 bg-slate-50 focus:border-indigo-400"
                    }`}
                    placeholder="Nguyễn Văn A"
                  />
                  {errors.name && (
                    <motion.p 
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="text-rose-500 text-sm flex items-center gap-1"
                    >
                      <AlertCircle size={14} />
                      {errors.name.message}
                    </motion.p>
                  )}
                </motion.div>

                {/* Email */}
                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.6 }}
                  className="space-y-2"
                >
                  <label className="flex items-center gap-2 text-sm font-medium text-slate-700">
                    <Mail size={16} />
                    Email *
                  </label>
                  <input
                    type="email"
                    {...register("email", { 
                      required: "Vui lòng nhập email",
                      pattern: {
                        value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                        message: "Email không hợp lệ"
                      }
                    })}
                    className={`w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-indigo-400 transition-all duration-300 ${
                      errors.email 
                        ? "border-rose-500 bg-rose-50 focus:border-rose-500" 
                        : "border-slate-200 bg-slate-50 focus:border-indigo-400"
                    }`}
                    placeholder="user@example.com"
                  />
                  {errors.email && (
                    <motion.p className="text-rose-500 text-sm flex items-center gap-1">
                      <AlertCircle size={14} />
                      {errors.email.message}
                    </motion.p>
                  )}
                </motion.div>

                {/* Username */}
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.7 }}
                  className="space-y-2"
                >
                  <label className="flex items-center gap-2 text-sm font-medium text-slate-700">
                    <UserCircle size={16} />
                    Tên đăng nhập *
                  </label>
                  <input
                    type="text"
                    {...register("username", { 
                      required: "Vui lòng nhập tên đăng nhập",
                      minLength: {
                        value: 3,
                        message: "Tên đăng nhập phải có ít nhất 3 ký tự"
                      },
                      pattern: {
                        value: /^[a-zA-Z0-9_]+$/,
                        message: "Tên đăng nhập chỉ được chứa chữ cái, số và dấu gạch dưới"
                      }
                    })}
                    className={`w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-indigo-400 transition-all duration-300 ${
                      errors.username 
                        ? "border-rose-500 bg-rose-50 focus:border-rose-500" 
                        : "border-slate-200 bg-slate-50 focus:border-indigo-400"
                    }`}
                    placeholder="username"
                  />
                  {errors.username && (
                    <motion.p className="text-rose-500 text-sm flex items-center gap-1">
                      <AlertCircle size={14} />
                      {errors.username.message}
                    </motion.p>
                  )}
                </motion.div>

                {/* Phone */}
                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.8 }}
                  className="space-y-2"
                >
                  <label className="flex items-center gap-2 text-sm font-medium text-slate-700">
                    <Phone size={16} />
                    Số điện thoại
                  </label>
                  <input
                    type="text"
                    {...register("phone", {
                      pattern: {
                        value: /^0\d{9,10}$/,
                        message: "Số điện thoại không hợp lệ (10-11 số, bắt đầu bằng 0)"
                      }
                    })}
                    className={`w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-indigo-400 transition-all duration-300 ${
                      errors.phone 
                        ? "border-rose-500 bg-rose-50 focus:border-rose-500" 
                        : "border-slate-200 bg-slate-50 focus:border-indigo-400"
                    }`}
                    placeholder="0912345678"
                  />
                  {errors.phone && (
                    <motion.p className="text-rose-500 text-sm flex items-center gap-1">
                      <AlertCircle size={14} />
                      {errors.phone.message}
                    </motion.p>
                  )}
                </motion.div>

                {/* Address */}
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.9 }}
                  className="md:col-span-2 space-y-2"
                >
                  <label className="flex items-center gap-2 text-sm font-medium text-slate-700">
                    <User size={16} />
                    Địa chỉ
                  </label>
                  <input
                    type="text"
                    {...register("address")}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-400 transition-all duration-300"
                    placeholder="Nhập địa chỉ"
                  />
                </motion.div>

                {/* Password */}
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 1.0 }}
                  className="space-y-2"
                >
                  <label className="flex items-center gap-2 text-sm font-medium text-slate-700">
                    <Lock size={16} />
                    Mật khẩu mới
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? "text" : "password"}
                      {...register("password", {
                        minLength: {
                          value: 6,
                          message: "Mật khẩu phải có ít nhất 6 ký tự"
                        }
                      })}
                      className={`w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-indigo-400 transition-all duration-300 pr-12 ${
                        errors.password 
                          ? "border-rose-500 bg-rose-50 focus:border-rose-500" 
                          : "border-slate-200 bg-slate-50 focus:border-indigo-400"
                      }`}
                      placeholder="Để trống nếu không đổi"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors duration-300"
                    >
                      {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                  {errors.password && (
                    <motion.p className="text-rose-500 text-sm flex items-center gap-1">
                      <AlertCircle size={14} />
                      {errors.password.message}
                    </motion.p>
                  )}
                </motion.div>

                {/* Roles */}
                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 1.1 }}
                  className="space-y-2"
                >
                  <label className="flex items-center gap-2 text-sm font-medium text-slate-700">
                    <Shield size={16} />
                    Vai trò
                  </label>
                  <select
                    {...register("roles", { required: "Vui lòng chọn vai trò" })}
                    className={`w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-indigo-400 transition-all duration-300 ${
                      errors.roles 
                        ? "border-rose-500 bg-rose-50 focus:border-rose-500" 
                        : "border-slate-200 bg-slate-50 focus:border-indigo-400"
                    }`}
                  >
                    <option value="customer">Khách hàng</option>
                    <option value="admin">Quản trị viên</option>
                  </select>
                  {errors.roles && (
                    <motion.p className="text-rose-500 text-sm flex items-center gap-1">
                      <AlertCircle size={14} />
                      {errors.roles.message}
                    </motion.p>
                  )}
                </motion.div>

                {/* Status */}
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 1.2 }}
                  className="space-y-2"
                >
                  <label className="flex items-center gap-2 text-sm font-medium text-slate-700">
                    <Activity size={16} />
                    Trạng thái
                  </label>
                  <select
                    {...register("status", { required: "Vui lòng chọn trạng thái" })}
                    className={`w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-indigo-400 transition-all duration-300 ${
                      errors.status 
                        ? "border-rose-500 bg-rose-50 focus:border-rose-500" 
                        : "border-slate-200 bg-slate-50 focus:border-indigo-400"
                    }`}
                  >
                    <option value="1">🟢 Hoạt động</option>
                    <option value="0">🔴 Khóa</option>
                  </select>
                  {errors.status && (
                    <motion.p className="text-rose-500 text-sm flex items-center gap-1">
                      <AlertCircle size={14} />
                      {errors.status.message}
                    </motion.p>
                  )}
                </motion.div>
              </div>
            </div>

            {/* Action Buttons */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1.3 }}
              className="px-8 py-6 bg-slate-50/50 border-t border-slate-200/60"
            >
              <div className="flex justify-between items-center">
                <div className="text-sm text-slate-500">
                  {isDirty && (
                    <motion.span
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="flex items-center gap-2 text-amber-600"
                    >
                      <AlertCircle size={14} />
                      Có thay đổi chưa lưu
                    </motion.span>
                  )}
                </div>
                
                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => router.push('/admin/user')}
                    className="flex items-center gap-2 px-6 py-3 text-slate-600 hover:text-slate-800 hover:bg-white rounded-xl font-medium transition-all duration-300"
                  >
                    Hủy bỏ
                  </button>
                  
                  <button
                    type="submit"
                    disabled={updating}
                    className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-indigo-500 to-blue-500 text-white rounded-xl font-medium hover:shadow-lg hover:scale-105 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
                  >
                    {updating ? (
                      <>
                        <RefreshCw size={18} className="animate-spin" />
                        Đang cập nhật...
                      </>
                    ) : (
                      <>
                        <Save size={18} />
                        Cập nhật Thành viên
                      </>
                    )}
                  </button>
                </div>
              </div>
            </motion.div>
          </form>
        </div>
      </motion.div>
    </div>
  );
}