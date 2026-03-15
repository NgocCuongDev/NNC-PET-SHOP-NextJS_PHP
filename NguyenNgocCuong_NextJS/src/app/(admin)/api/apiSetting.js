// src/services/apiSetting.js
import axios from './adminConfig';

/**
 * Chuẩn hóa dữ liệu setting từ backend
 */
const formatSetting = (s) => {
  console.log("📝 Formatting setting:", s);
  return {
    id: s.id,
    site_name: s.site_name || '',
    email: s.email || '',
    phone: s.phone || '',
    hotline: s.hotline || '',
    address: s.address || '',
    status: Boolean(s.status),
    created_at: s.created_at || '',
    updated_at: s.updated_at || ''
  };
};

/**
 * Tạo setting mới
 */
export const addSetting = async (formData) => {
  try {
    console.log('📤 Gửi data tạo setting:', formData);
    
    const payload = {
      site_name: formData.site_name?.trim() || '',
      email: formData.email?.trim() || '',
      phone: formData.phone?.trim() || '',
      hotline: formData.hotline?.trim() || '',
      address: formData.address?.trim() || '',
      status: Boolean(formData.status)
    };

    console.log('📦 Payload gửi đi:', payload);

    const response = await axios.post('setting', payload);
    console.log('✅ Phản hồi từ API:', response.data);
    
    return response.data;

  } catch (err) {
    console.error('❌ Lỗi tạo setting:', err);
    
    if (err.response) {
      console.error('📊 Response data:', err.response.data);
      console.error('🔧 Response status:', err.response.status);
      
      if (err.response.data?.errors) {
        const errorMessages = Object.values(err.response.data.errors).flat().join(', ');
        throw new Error(`Lỗi xác thực: ${errorMessages}`);
      }
      
      if (err.response.data?.message) {
        throw new Error(err.response.data.message);
      }
    }
    
    throw new Error(err.message || 'Lỗi kết nối khi tạo setting');
  }
};

/**
 * Lấy tất cả settings
 */
export const getAllSettings = async () => {
  try {
    const res = await axios.get('setting');
    console.log("⚙️ Raw settings API response:", res.data);
    
    let settingsData = [];
    if (res.data?.success && Array.isArray(res.data.data)) {
      settingsData = res.data.data;
    } else if (Array.isArray(res.data)) {
      settingsData = res.data;
    }
    
    const settings = settingsData.map(formatSetting);
    console.log("✅ Formatted settings:", settings);
    
    return settings;
  } catch (err) {
    console.error("❌ Lỗi lấy tất cả settings:", err);
    return [];
  }
};

/**
 * Lấy danh sách settings đang hoạt động
 */
export const getActiveSettings = async () => {
  try {
    const res = await axios.get('setting/active/list');
    
    let list = [];
    if (res.data?.success && Array.isArray(res.data.data)) {
      list = res.data.data;
    } else if (Array.isArray(res.data)) {
      list = res.data;
    }

    return list.map(formatSetting);
  } catch (err) {
    console.error("❌ Lỗi lấy settings đang hoạt động:", err);
    return [];
  }
};

/**
 * Lấy chi tiết setting theo ID
 */
export const getSettingById = async (id) => {
  try {
    const res = await axios.get(`setting/${id}`);
    
    let setting = null;
    if (res.data?.success) {
      setting = res.data.data;
    } else {
      setting = res.data;
    }
    
    return setting ? formatSetting(setting) : null;
  } catch (err) {
    console.error("❌ Lỗi getSettingById:", err);
    return null;
  }
};

/**
 * Cập nhật setting
 */
export const updateSettingById = async (id, form) => {
  try {
    const res = await axios.put(`setting/${id}`, form);
    return res.data;
  } catch (err) {
    console.error("❌ Lỗi cập nhật setting:", err);
    
    if (err.response?.data?.errors) {
      const errorMessages = Object.values(err.response.data.errors).flat().join(', ');
      throw new Error(errorMessages);
    }
    
    throw new Error(err.response?.data?.message || 'Lỗi khi cập nhật setting');
  }
};

/**
 * Xóa setting
 */
export const deleteSettingById = async (id) => {
  try {
    const res = await axios.delete(`setting/${id}`);
    return res.data;
  } catch (err) {
    console.error("❌ Lỗi xóa setting:", err);
    throw new Error(err.response?.data?.message || 'Lỗi khi xóa setting');
  }
};

/**
 * Lấy setting đầu tiên (dùng cho trang chủ hoặc cài đặt mặc định)
 */
export const getFirstSetting = async () => {
  try {
    const settings = await getAllSettings();
    return settings.length > 0 ? settings[0] : null;
  } catch (err) {
    console.error("❌ Lỗi lấy setting đầu tiên:", err);
    return null;
  }
};

/**
 * Cập nhật trạng thái setting (active/inactive)
 */
export const updateSettingStatus = async (id, status) => {
  try {
    const res = await axios.put(`setting/${id}`, { status });
    return res.data;
  } catch (err) {
    console.error("❌ Lỗi cập nhật trạng thái setting:", err);
    throw new Error(err.response?.data?.message || 'Lỗi khi cập nhật trạng thái');
  }
};

export default {
  getAllSettings,
  getActiveSettings,
  getSettingById,
  addSetting,
  updateSettingById,
  deleteSettingById,
  getFirstSetting,
  updateSettingStatus
};