// services/apiBanner.js
import axios from "axios";

const API_URL = "http://127.0.0.1:8000/api"; // URL Laravel API

// Lấy tất cả banner
export const getBanners = async () => {
  const res = await fetch(`${API_URL}/banners-slideshow`);
  return res.json();
};

// Lấy chi tiết banner
export const getBannerById = async (id) => {
  const res = await axios.get(`${API_URL}/banner/${id}`);
  return res.data;
};

// Thêm banner
export const createBanner = async (bannerData) => {
  const res = await axios.post(`${API_URL}/banner`, bannerData);
  return res.data;
};

// Cập nhật banner
export const updateBanner = async (id, bannerData) => {
  const res = await axios.put(`${API_URL}/banner/${id}`, bannerData);
  return res.data;
};

// Xóa banner
export const deleteBanner = async (id) => {
  await axios.delete(`${API_URL}/banner/${id}`);
  return true;
};
