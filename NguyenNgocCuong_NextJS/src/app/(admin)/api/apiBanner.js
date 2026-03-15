// src/app/(admin)/api/bannerApi.js
import adminApi from "./adminConfig";
import { IMAGE_URL } from "../../config";

// Lấy danh sách banner (có phân trang, filter)
export const getBanners = async (params = {}) => {
  try {
    const res = await adminApi.get("banner", { params });
    const raw = res.data;

    return {
      data: raw.data || [],
      total: raw.total || 0,
      last_page: raw.last_page || 1,
      current_page: raw.current_page || 1,
    };
  } catch (err) {
    console.error("❌ Lỗi lấy banners:", err);
    throw err;
  }
};

// Thêm banner mới
export const createBanner = async (formData) => {
  try {
    const res = await adminApi.post("banner", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return res.data;
  } catch (err) {
    console.error("❌ Lỗi tạo banner:", err);
    throw err;
  }
};

// Cập nhật banner
export const updateBanner = async (id, formData) => {
  try {
    formData.append("_method", "PUT");
    const res = await adminApi.post(`banner/${id}`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return res.data;
  } catch (err) {
    console.error("❌ Lỗi cập nhật banner:", err);
    throw err;
  }
};

// Lấy chi tiết banner theo ID
export const getBannerById = async (id) => {
  try {
    const res = await adminApi.get(`banner/${id}`);
    return res.data;
  } catch (err) {
    console.error("❌ Lỗi lấy banner by id:", err);
    throw err;
  }
};

// Xóa banner
export const deleteBanner = async (id) => {
  try {
    const res = await adminApi.delete(`banner/${id}`);
    return res.data;
  } catch (err) {
    console.error("❌ Lỗi xóa banner:", err);
    throw err;
  }
};

// Lấy banners slideshow (cho frontend)
export const getSlideshowBanners = async () => {
  try {
    const res = await adminApi.get("banners-slideshow");
    return res.data;
  } catch (err) {
    console.error("❌ Lỗi lấy slideshow banners:", err);
    return [];
  }
};