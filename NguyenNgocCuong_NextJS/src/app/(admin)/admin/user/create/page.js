"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { createUser } from "../../../api/apiUser";
import toast from "react-hot-toast";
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
  AlertCircle
} from "lucide-react";

export default function AddUser() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [preview, setPreview] = useState(null);
  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [currentStep, setCurrentStep] = useState(1);
  const [touched, setTouched] = useState({});

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    username: "",
    password: "",
    roles: "customer",
    avatar: null,
    address: "",
    status: "1",
  });

  // 🔹 Validate từng field real-time
  const validateField = (field, value) => {
    const newErrors = { ...errors };
    
    switch (field) {
      case 'name':
        if (!value.trim()) {
          newErrors.name = "Vui lòng nhập họ tên.";
        } else if (value.trim().length < 2) {
          newErrors.name = "Họ tên phải có ít nhất 2 ký tự.";
        } else {
          delete newErrors.name;
        }
        break;
        
      case 'email':
        if (!value.trim()) {
          newErrors.email = "Vui lòng nhập email.";
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
          newErrors.email = "Email không hợp lệ.";
        } else {
          delete newErrors.email;
        }
        break;
        
      case 'phone':
        if (value && !/^0\d{9,10}$/.test(value)) {
          newErrors.phone = "Số điện thoại không hợp lệ (10-11 số, bắt đầu bằng 0).";
        } else {
          delete newErrors.phone;
        }
        break;
        
      case 'username':
        if (!value.trim()) {
          newErrors.username = "Vui lòng nhập tên đăng nhập.";
        } else if (value.length < 3) {
          newErrors.username = "Tên đăng nhập phải có ít nhất 3 ký tự.";
        } else if (!/^[a-zA-Z0-9_]+$/.test(value)) {
          newErrors.username = "Tên đăng nhập chỉ được chứa chữ cái, số và dấu gạch dưới.";
        } else {
          delete newErrors.username;
        }
        break;
        
      case 'password':
        if (!value.trim()) {
          newErrors.password = "Vui lòng nhập mật khẩu.";
        } else if (value.length < 6) {
          newErrors.password = "Mật khẩu phải có ít nhất 6 ký tự.";
        } else {
          delete newErrors.password;
        }
        break;
        
      default:
        break;
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // 🔹 Validate toàn bộ form trước khi submit
  const validateForm = () => {
    const newErrors = {};

    if (!form.name.trim()) newErrors.name = "Vui lòng nhập họ tên.";
    else if (form.name.trim().length < 2) newErrors.name = "Họ tên phải có ít nhất 2 ký tự.";

    if (!form.email.trim()) newErrors.email = "Vui lòng nhập email.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email))
      newErrors.email = "Email không hợp lệ.";

    if (form.phone && !/^0\d{9,10}$/.test(form.phone))
      newErrors.phone = "Số điện thoại không hợp lệ (10-11 số, bắt đầu bằng 0).";

    if (!form.username.trim()) newErrors.username = "Vui lòng nhập tên đăng nhập.";
    else if (form.username.length < 3) newErrors.username = "Tên đăng nhập phải có ít nhất 3 ký tự.";
    else if (!/^[a-zA-Z0-9_]+$/.test(form.username))
      newErrors.username = "Tên đăng nhập chỉ được chứa chữ cái, số và dấu gạch dưới.";

    if (!form.password.trim()) newErrors.password = "Vui lòng nhập mật khẩu.";
    else if (form.password.length < 6) newErrors.password = "Mật khẩu phải có ít nhất 6 ký tự.";

    return newErrors;
  };

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    
    // Mark field as touched
    setTouched(prev => ({ ...prev, [field]: true }));
    
    // Validate real-time
    validateField(field, value);
  };

  const handleBlur = (field) => {
    setTouched(prev => ({ ...prev, [field]: true }));
    validateField(field, form[field]);
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      console.log('📁 File selected:', {
        name: file.name,
        type: file.type,
        size: file.size,
        isImage: file.type.startsWith('image/')
      });

      // Validate file type
      const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
      const fileExtension = file.name.split('.').pop()?.toLowerCase();
      const allowedExtensions = ['jpg', 'jpeg', 'png', 'webp'];
      
      if (!allowedTypes.includes(file.type) || !allowedExtensions.includes(fileExtension)) {
        toast.error(`❌ Chỉ chấp nhận file ảnh: JPG, JPEG, PNG, WEBP. File của bạn: ${file.name}`);
        e.target.value = '';
        return;
      }
      
      // Validate file size (2MB)
      if (file.size > 2 * 1024 * 1024) {
        toast.error("❌ Kích thước ảnh không được vượt quá 2MB!");
        e.target.value = '';
        return;
      }
      
      setPreview(URL.createObjectURL(file));
      setForm((prev) => ({ ...prev, avatar: file }));
      
      // Clear avatar error
      if (errors.avatar) {
        setErrors(prev => {
          const newErrors = { ...prev };
          delete newErrors.avatar;
          return newErrors;
        });
      }
      
      toast.success("✅ Ảnh đã được chọn thành công!");
    }
  };

  const removeAvatar = () => {
    setPreview(null);
    setForm((prev) => ({ ...prev, avatar: null }));
    const fileInput = document.querySelector('input[type="file"]');
    if (fileInput) fileInput.value = '';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Mark all fields as touched to show all errors
    const allFields = ['name', 'email', 'phone', 'username', 'password'];
    const newTouched = {};
    allFields.forEach(field => {
      newTouched[field] = true;
    });
    setTouched(newTouched);

    const newErrors = validateForm();
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      
      // Find first error field and scroll to it
      const firstErrorField = Object.keys(newErrors)[0];
      const errorElement = document.querySelector(`[data-field="${firstErrorField}"]`);
      if (errorElement) {
        errorElement.scrollIntoView({ 
          behavior: 'smooth', 
          block: 'center' 
        });
      }
      
      toast.error("⚠️ Vui lòng kiểm tra lại thông tin!");
      return;
    }

    setLoading(true);
    try {
      const formData = new FormData();
      
      // Append các field cơ bản
      formData.append('name', form.name.trim());
      formData.append('email', form.email.trim());
      formData.append('phone', form.phone?.trim() || '');
      formData.append('username', form.username.trim());
      formData.append('password', form.password);
      formData.append('roles', form.roles);
      formData.append('status', form.status);
      formData.append('address', form.address?.trim() || '');
      
      // FIXED: Xử lý avatar đúng cách
      if (form.avatar instanceof File) {
        console.log('🖼️ Appending avatar file:', {
          name: form.avatar.name,
          type: form.avatar.type,
          size: form.avatar.size
        });
        
        // Đảm bảo file là ảnh hợp lệ
        const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
        if (!allowedTypes.includes(form.avatar.type)) {
          toast.error("❌ File ảnh không hợp lệ. Vui lòng chọn file JPG, JPEG, PNG hoặc WEBP.");
          setLoading(false);
          return;
        }
        
        // Append file với đúng tên field
        formData.append('avatar', form.avatar);
      }
      // Nếu không có avatar, KHÔNG append gì cả - backend sẽ dùng default

      console.log('📤 Sending FormData contents:');
      for (let [key, value] of formData.entries()) {
        if (value instanceof File) {
          console.log(`  ${key}: File - ${value.name} (${value.type}, ${value.size} bytes)`);
        } else {
          console.log(`  ${key}:`, value);
        }
      }

      const result = await createUser(formData);
      console.log('✅ Success response:', result);
      
      toast.success("🎉 Thêm thành viên thành công!");
      router.push("/admin/user");
    } catch (err) {
      console.error('🔴 Full error object:', err);
      
      const backendErrors = err.response?.data?.errors || {};
      const backendMsg = err.response?.data?.message || "Lỗi khi thêm user";
      
      console.error("❌ createUser error details:", {
        message: backendMsg,
        errors: backendErrors,
        status: err.response?.status,
        data: err.response?.data
      });
      
      setErrors(backendErrors);
      
      // Hiển thị tất cả lỗi từ backend
      Object.keys(backendErrors).forEach(field => {
        const errorMessages = backendErrors[field];
        if (Array.isArray(errorMessages)) {
          errorMessages.forEach(message => {
            if (field === 'avatar') {
              toast.error(`❌ Ảnh đại diện: ${message}`);
            } else {
              toast.error(`❌ ${field}: ${message}`);
            }
          });
        } else {
          toast.error(`❌ ${field}: ${errorMessages}`);
        }
      });
      
      if (Object.keys(backendErrors).length === 0) {
        toast.error(`❌ ${backendMsg}`);
      }
    } finally {
      setLoading(false);
    }
  };

  const nextStep = () => {
    if (currentStep === 1) {
      const step1Errors = {};
      if (!form.name.trim()) step1Errors.name = "Vui lòng nhập họ tên.";
      else if (form.name.trim().length < 2) step1Errors.name = "Họ tên phải có ít nhất 2 ký tự.";
      
      if (!form.email.trim()) step1Errors.email = "Vui lòng nhập email.";
      else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email))
        step1Errors.email = "Email không hợp lệ.";
        
      if (form.phone && !/^0\d{9,10}$/.test(form.phone))
        step1Errors.phone = "Số điện thoại không hợp lệ.";

      if (Object.keys(step1Errors).length > 0) {
        setErrors(step1Errors);
        
        // Mark fields as touched
        const newTouched = { ...touched };
        Object.keys(step1Errors).forEach(field => {
          newTouched[field] = true;
        });
        setTouched(newTouched);
        
        toast.error("⚠️ Vui lòng kiểm tra lại thông tin!");
        return;
      }
    }
    setCurrentStep(prev => prev + 1);
  };

  const prevStep = () => {
    setCurrentStep(prev => prev - 1);
  };

  const steps = [
    { number: 1, title: "Thông tin cơ bản", icon: User },
    { number: 2, title: "Tài khoản & Quyền", icon: Shield },
    { number: 3, title: "Xác nhận", icon: Save }
  ];

  // Helper để kiểm tra nếu field có lỗi và đã được touch
  const hasError = (field) => {
    return touched[field] && errors[field];
  };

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
          <h1 className="text-4xl font-bold bg-gradient-to-r from-slate-800 to-indigo-600 bg-clip-text text-transparent mb-3">
            Thêm Thành Viên Mới
          </h1>
          <p className="text-slate-600 text-lg max-w-2xl mx-auto">
            Thêm thành viên mới vào hệ thống với đầy đủ thông tin và quyền hạn phù hợp
          </p>
        </div>
      </motion.div>

      {/* Progress Steps */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="max-w-4xl mx-auto mb-8"
      >
        <div className="flex items-center justify-between relative">
          <div className="absolute top-1/2 left-0 right-0 h-1 bg-slate-200 -translate-y-1/2 -z-10" />
          <div 
            className="absolute top-1/2 left-0 h-1 bg-indigo-500 -translate-y-1/2 transition-all duration-500 -z-10"
            style={{ width: `${((currentStep - 1) / (steps.length - 1)) * 100}%` }}
          />
          
          {steps.map((step, index) => {
            const StepIcon = step.icon;
            const isCompleted = currentStep > step.number;
            const isCurrent = currentStep === step.number;
            
            return (
              <div key={step.number} className="flex flex-col items-center">
                <div className={`flex items-center justify-center w-12 h-12 rounded-full border-2 transition-all duration-300 ${
                  isCompleted 
                    ? 'bg-indigo-500 border-indigo-500 text-white' 
                    : isCurrent
                    ? 'border-indigo-500 bg-white text-indigo-500 shadow-lg scale-110'
                    : 'border-slate-300 bg-white text-slate-400'
                }`}>
                  {isCompleted ? (
                    <div className="w-5 h-5 bg-white rounded-full flex items-center justify-center">
                      <div className="w-2 h-2 bg-indigo-500 rounded-full" />
                    </div>
                  ) : (
                    <StepIcon size={20} />
                  )}
                </div>
                <span className={`text-sm font-medium mt-2 transition-colors duration-300 ${
                  isCompleted || isCurrent ? 'text-indigo-600' : 'text-slate-500'
                }`}>
                  {step.title}
                </span>
              </div>
            );
          })}
        </div>
      </motion.div>

      {/* Form Container */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="max-w-4xl mx-auto"
      >
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl border border-white/20 overflow-hidden">
          <form onSubmit={handleSubmit}>
            <div className="p-8">
              <AnimatePresence mode="wait">
                {/* Step 1: Basic Information */}
                {currentStep === 1 && (
                  <motion.div
                    key="step1"
                    initial={{ opacity: 0, x: 50 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -50 }}
                    className="space-y-6"
                  >
                    <div className="text-center mb-8">
                      <User className="w-12 h-12 text-indigo-500 mx-auto mb-3" />
                      <h2 className="text-2xl font-bold text-slate-800">Thông tin cơ bản</h2>
                      <p className="text-slate-600">Nhập thông tin cá nhân của thành viên</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {/* Name */}
                      <div className="space-y-2" data-field="name">
                        <label className="flex items-center gap-2 text-sm font-medium text-slate-700">
                          <User size={16} />
                          Họ và Tên *
                        </label>
                        <input
                          type="text"
                          placeholder="Nguyễn Văn A"
                          value={form.name}
                          onChange={(e) => handleChange("name", e.target.value)}
                          onBlur={() => handleBlur("name")}
                          className={`w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-indigo-400 transition-all duration-300 ${
                            hasError('name') 
                              ? "border-rose-500 bg-rose-50 focus:border-rose-500" 
                              : "border-slate-200 bg-slate-50 focus:border-indigo-400"
                          }`}
                        />
                        {hasError('name') && (
                          <motion.p 
                            initial={{ opacity: 0, y: -10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="text-rose-500 text-sm flex items-center gap-1"
                          >
                            <AlertCircle size={14} />
                            {Array.isArray(errors.name) ? errors.name.join(', ') : errors.name}
                          </motion.p>
                        )}
                      </div>

                      {/* Email */}
                      <div className="space-y-2" data-field="email">
                        <label className="flex items-center gap-2 text-sm font-medium text-slate-700">
                          <Mail size={16} />
                          Email *
                        </label>
                        <input
                          type="email"
                          placeholder="user@example.com"
                          value={form.email}
                          onChange={(e) => handleChange("email", e.target.value)}
                          onBlur={() => handleBlur("email")}
                          className={`w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-indigo-400 transition-all duration-300 ${
                            hasError('email') 
                              ? "border-rose-500 bg-rose-50 focus:border-rose-500" 
                              : "border-slate-200 bg-slate-50 focus:border-indigo-400"
                          }`}
                        />
                        {hasError('email') && (
                          <motion.p 
                            initial={{ opacity: 0, y: -10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="text-rose-500 text-sm flex items-center gap-1"
                          >
                            <AlertCircle size={14} />
                            {Array.isArray(errors.email) ? errors.email.join(', ') : errors.email}
                          </motion.p>
                        )}
                      </div>

                      {/* Phone */}
                      <div className="space-y-2" data-field="phone">
                        <label className="flex items-center gap-2 text-sm font-medium text-slate-700">
                          <Phone size={16} />
                          Số điện thoại
                        </label>
                        <input
                          type="text"
                          placeholder="0912345678"
                          value={form.phone}
                          onChange={(e) => handleChange("phone", e.target.value)}
                          onBlur={() => handleBlur("phone")}
                          className={`w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-indigo-400 transition-all duration-300 ${
                            hasError('phone') 
                              ? "border-rose-500 bg-rose-50 focus:border-rose-500" 
                              : "border-slate-200 bg-slate-50 focus:border-indigo-400"
                          }`}
                        />
                        {hasError('phone') && (
                          <motion.p 
                            initial={{ opacity: 0, y: -10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="text-rose-500 text-sm flex items-center gap-1"
                          >
                            <AlertCircle size={14} />
                            {Array.isArray(errors.phone) ? errors.phone.join(', ') : errors.phone}
                          </motion.p>
                        )}
                      </div>

                      {/* Address */}
                      <div className="space-y-2">
                        <label className="flex items-center gap-2 text-sm font-medium text-slate-700">
                          <User size={16} />
                          Địa chỉ
                        </label>
                        <input
                          type="text"
                          placeholder="Nhập địa chỉ"
                          value={form.address}
                          onChange={(e) => handleChange("address", e.target.value)}
                          className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-400 transition-all duration-300"
                        />
                      </div>

                      {/* Avatar - ĐÃ BẬT LẠI VỚI FIX */}
                      <div className="md:col-span-2 space-y-2">
                        <label className="flex items-center gap-2 text-sm font-medium text-slate-700">
                          <Camera size={16} />
                          Ảnh đại diện
                        </label>
                        <div className="flex items-center gap-4">
                          <label className="flex-1 cursor-pointer">
                            <input
                              type="file"
                              accept=".jpg,.jpeg,.png,.webp"
                              onChange={handleFileChange}
                              className="hidden"
                            />
                            <div className="px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl hover:bg-slate-100 transition-colors duration-300 text-center">
                              Chọn ảnh
                            </div>
                          </label>
                          {preview && (
                            <div className="relative group">
                              <img
                                src={preview}
                                alt="Preview"
                                className="w-16 h-16 rounded-full object-cover border-2 border-white shadow-lg"
                              />
                              <button
                                type="button"
                                onClick={removeAvatar}
                                className="absolute -top-1 -right-1 w-5 h-5 bg-rose-500 rounded-full border-2 border-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                              >
                                <span className="text-white text-xs">×</span>
                              </button>
                              <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-indigo-500 rounded-full border-2 border-white flex items-center justify-center">
                                <Camera size={10} className="text-white" />
                              </div>
                            </div>
                          )}
                        </div>
                        {errors.avatar && (
                          <motion.p 
                            initial={{ opacity: 0, y: -10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="text-rose-500 text-sm flex items-center gap-1"
                          >
                            <AlertCircle size={14} />
                            {Array.isArray(errors.avatar) ? errors.avatar.join(', ') : errors.avatar}
                          </motion.p>
                        )}
                        <p className="text-xs text-slate-500">
                          Hỗ trợ: JPG, JPEG, PNG, WEBP (tối đa 2MB). Để trống để dùng ảnh mặc định.
                        </p>
                      </div>
                    </div>
                  </motion.div>
                )}

                {/* Step 2: Account & Permissions */}
                {currentStep === 2 && (
                  <motion.div
                    key="step2"
                    initial={{ opacity: 0, x: 50 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -50 }}
                    className="space-y-6"
                  >
                    <div className="text-center mb-8">
                      <Shield className="w-12 h-12 text-indigo-500 mx-auto mb-3" />
                      <h2 className="text-2xl font-bold text-slate-800">Tài khoản & Quyền hạn</h2>
                      <p className="text-slate-600">Thiết lập thông tin đăng nhập và phân quyền</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {/* Username */}
                      <div className="space-y-2" data-field="username">
                        <label className="flex items-center gap-2 text-sm font-medium text-slate-700">
                          <UserCircle size={16} />
                          Tên đăng nhập *
                        </label>
                        <input
                          type="text"
                          placeholder="username"
                          value={form.username}
                          onChange={(e) => handleChange("username", e.target.value)}
                          onBlur={() => handleBlur("username")}
                          className={`w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-indigo-400 transition-all duration-300 ${
                            hasError('username') 
                              ? "border-rose-500 bg-rose-50 focus:border-rose-500" 
                              : "border-slate-200 bg-slate-50 focus:border-indigo-400"
                          }`}
                        />
                        {hasError('username') && (
                          <motion.p className="text-rose-500 text-sm flex items-center gap-1">
                            <AlertCircle size={14} />
                            {Array.isArray(errors.username) ? errors.username.join(', ') : errors.username}
                          </motion.p>
                        )}
                      </div>

                      {/* Password */}
                      <div className="space-y-2" data-field="password">
                        <label className="flex items-center gap-2 text-sm font-medium text-slate-700">
                          <Lock size={16} />
                          Mật khẩu *
                        </label>
                        <div className="relative">
                          <input
                            type={showPassword ? "text" : "password"}
                            placeholder="••••••••"
                            value={form.password}
                            onChange={(e) => handleChange("password", e.target.value)}
                            onBlur={() => handleBlur("password")}
                            className={`w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-indigo-400 transition-all duration-300 pr-12 ${
                              hasError('password') 
                                ? "border-rose-500 bg-rose-50 focus:border-rose-500" 
                                : "border-slate-200 bg-slate-50 focus:border-indigo-400"
                            }`}
                          />
                          <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            className="absolute right-3 top-1/2 transform -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors duration-300"
                          >
                            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                          </button>
                        </div>
                        {hasError('password') && (
                          <motion.p className="text-rose-500 text-sm flex items-center gap-1">
                            <AlertCircle size={14} />
                            {Array.isArray(errors.password) ? errors.password.join(', ') : errors.password}
                          </motion.p>
                        )}
                      </div>

                      {/* Roles */}
                      <div className="space-y-2">
                        <label className="flex items-center gap-2 text-sm font-medium text-slate-700">
                          <Shield size={16} />
                          Vai trò
                        </label>
                        <select
                          value={form.roles}
                          onChange={(e) => handleChange("roles", e.target.value)}
                          className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-400 transition-all duration-300"
                        >
                          <option value="customer">Khách hàng</option>
                          <option value="admin">Quản trị viên</option>
                        </select>
                      </div>

                      {/* Status */}
                      <div className="space-y-2">
                        <label className="flex items-center gap-2 text-sm font-medium text-slate-700">
                          <Activity size={16} />
                          Trạng thái
                        </label>
                        <select
                          value={form.status}
                          onChange={(e) => handleChange("status", e.target.value)}
                          className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-400 transition-all duration-300"
                        >
                          <option value="1">🟢 Hoạt động</option>
                          <option value="0">🔴 Khóa</option>
                        </select>
                      </div>
                    </div>
                  </motion.div>
                )}

                {/* Step 3: Confirmation */}
                {currentStep === 3 && (
                  <motion.div
                    key="step3"
                    initial={{ opacity: 0, x: 50 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -50 }}
                    className="space-y-6"
                  >
                    <div className="text-center mb-8">
                      <Save className="w-12 h-12 text-indigo-500 mx-auto mb-3" />
                      <h2 className="text-2xl font-bold text-slate-800">Xác nhận thông tin</h2>
                      <p className="text-slate-600">Kiểm tra lại thông tin trước khi lưu</p>
                    </div>

                    <div className="bg-slate-50 rounded-2xl p-6 space-y-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="text-sm font-medium text-slate-500">Họ và tên</label>
                          <p className="text-slate-800 font-semibold">{form.name}</p>
                        </div>
                        <div>
                          <label className="text-sm font-medium text-slate-500">Email</label>
                          <p className="text-slate-800 font-semibold">{form.email}</p>
                        </div>
                        <div>
                          <label className="text-sm font-medium text-slate-500">Số điện thoại</label>
                          <p className="text-slate-800 font-semibold">{form.phone || "Chưa cung cấp"}</p>
                        </div>
                        <div>
                          <label className="text-sm font-medium text-slate-500">Địa chỉ</label>
                          <p className="text-slate-800 font-semibold">{form.address || "Chưa cung cấp"}</p>
                        </div>
                        <div>
                          <label className="text-sm font-medium text-slate-500">Tên đăng nhập</label>
                          <p className="text-slate-800 font-semibold">@{form.username}</p>
                        </div>
                        <div>
                          <label className="text-sm font-medium text-slate-500">Vai trò</label>
                          <p className={`px-3 py-1 rounded-full text-xs font-medium ${
                            form.roles === "admin" 
                              ? "bg-violet-100 text-violet-700" 
                              : "bg-slate-100 text-slate-700"
                          }`}>
                            {form.roles === "admin" ? "Quản trị viên" : "Khách hàng"}
                          </p>
                        </div>
                        <div>
                          <label className="text-sm font-medium text-slate-500">Trạng thái</label>
                          <p className={`px-3 py-1 rounded-full text-xs font-medium ${
                            form.status === "1" 
                              ? "bg-emerald-100 text-emerald-700" 
                              : "bg-rose-100 text-rose-700"
                          }`}>
                            {form.status === "1" ? "Hoạt động" : "Đã khóa"}
                          </p>
                        </div>
                      </div>
                      
                      {/* Hiển thị avatar preview hoặc thông báo mặc định */}
                      {preview ? (
                        <div className="flex items-center gap-4 pt-4 border-t border-slate-200">
                          <label className="text-sm font-medium text-slate-500">Ảnh đại diện</label>
                          <div className="relative">
                            <img
                              src={preview}
                              alt="Preview"
                              className="w-12 h-12 rounded-full object-cover border-2 border-white shadow-sm"
                            />
                            <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-indigo-500 rounded-full border-2 border-white" />
                          </div>
                        </div>
                      ) : (
                        <div className="flex items-center gap-3 pt-4 border-t border-slate-200">
                          <div className="w-10 h-10 bg-indigo-100 rounded-full flex items-center justify-center">
                            <Camera size={16} className="text-indigo-600" />
                          </div>
                          <div>
                            <p className="text-sm font-medium text-slate-700">Ảnh đại diện</p>
                            <p className="text-xs text-slate-500">Sẽ sử dụng ảnh mặc định</p>
                          </div>
                        </div>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Navigation Buttons */}
            <div className="px-8 py-6 bg-slate-50/50 border-t border-slate-200/60">
              <div className="flex justify-between">
                <button
                  type="button"
                  onClick={prevStep}
                  disabled={currentStep === 1}
                  className={`flex items-center gap-2 px-6 py-3 rounded-xl font-medium transition-all duration-300 ${
                    currentStep === 1
                      ? "text-slate-400 cursor-not-allowed"
                      : "text-slate-600 hover:bg-white hover:shadow-lg"
                  }`}
                >
                  <ArrowLeft size={18} />
                  Quay lại
                </button>

                {currentStep < steps.length ? (
                  <button
                    type="button"
                    onClick={nextStep}
                    className="flex items-center gap-2 px-6 py-3 bg-indigo-500 text-white rounded-xl font-medium hover:bg-indigo-600 hover:shadow-lg transition-all duration-300"
                  >
                    Tiếp tục
                    <ArrowLeft size={18} className="rotate-180" />
                  </button>
                ) : (
                  <button
                    type="submit"
                    disabled={loading}
                    className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-indigo-500 to-blue-500 text-white rounded-xl font-medium hover:shadow-lg hover:scale-105 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {loading ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        Đang lưu...
                      </>
                    ) : (
                      <>
                        <Save size={18} />
                        Lưu Thành Viên
                      </>
                    )}
                  </button>
                )}
              </div>
            </div>
          </form>
        </div>
      </motion.div>
    </div>
  );
}