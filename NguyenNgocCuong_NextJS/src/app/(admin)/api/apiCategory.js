// src/app/(admin)/api/categoryApi.js
import adminApi from "../api/adminConfig"; // 🎯 DÙNG adminApi CÓ INTERCEPTOR
import { IMAGE_URL } from "../../config";

// Lấy danh sách category (có phân trang, filter)
export const getCategories = async (params = {}) => {
  try {
    const res = await adminApi.get("category", { params });
    const raw = res.data;

    const list = Array.isArray(raw) ? raw : Array.isArray(raw?.data) ? raw.data : [];

    return {
      data: list.map((c) => ({
        ...c,
        thumbnail: c?.image
          ? c.image.startsWith("http")
            ? c.image
            : IMAGE_URL + c.image.replace(/^\/+/, "")
          : IMAGE_URL + "no-category.png",
      })),
      total: raw.total || list.length,
      last_page: raw.last_page || 1,
      current_page: raw.current_page || 1,
    };
  } catch (err) {
    console.error("❌ Lỗi lấy categories:", err);
    throw err;
  }
};

// Thêm danh mục
export const createCategory = async ({ name, slug, description, image, parent_id, status }) => {
  const formData = new FormData();
  formData.append("name", name);
  formData.append("slug", slug);
  if (description) formData.append("description", description);
  if (image) formData.append("image", image);
  
  // 🎯 LUÔN GỬI parent_id - MẶC ĐỊNH 0 NẾU KHÔNG CÓ
  formData.append("parent_id", parent_id !== undefined ? parent_id : 0);
  
  if (status !== undefined) formData.append("status", status);

  const res = await adminApi.post("category", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return res.data;
};

// Lấy 1 category theo slug
export const getCategoryBySlug = async (slug) => {
  try {
    const res = await adminApi.get(`category/${slug}`);
    const data = res.data;

    return {
      ...data,
      thumbnail: data.image
        ? data.image.startsWith("http")
          ? data.image
          : IMAGE_URL + data.image.replace(/^\/+/, "")
        : IMAGE_URL + "no-category.png",
    };
  } catch (err) {
    console.error("❌ Lỗi lấy category by slug:", err);
    throw err;
  }
};

// Lấy 1 category theo ID
export const getCategoryById = async (id) => {
  try {
    const res = await adminApi.get(`category/${id}`);
    const data = res.data;

    return {
      ...data,
      thumbnail: data.image
        ? data.image.startsWith("http")
          ? data.image
          : IMAGE_URL + data.image.replace(/^\/+/, "")
        : IMAGE_URL + "no-category.png",
    };
  } catch (err) {
    console.error("❌ Lỗi lấy category by id:", err);
    throw err;
  }
};

// Cập nhật danh mục theo ID
export const updateCategory = async (id, { name, slug, description, image, parent_id, status }) => {
  const formData = new FormData();
  if (name) formData.append("name", name);
  if (slug) formData.append("slug", slug);
  if (description) formData.append("description", description);
  if (image) formData.append("image", image);
  if (parent_id !== undefined) formData.append("parent_id", parent_id);
  if (status !== undefined) formData.append("status", status);
  formData.append("_method", "PUT");

  const res = await adminApi.post(`category/${id}`, formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });

  return res.data;
};

// Cập nhật danh mục theo slug
export const updateCategoryBySlug = async (slug, { name, newSlug, description, image, parent_id, status }) => {
  const formData = new FormData();
  if (name) formData.append("name", name);
  if (newSlug) formData.append("slug", newSlug);
  if (description) formData.append("description", description);
  if (image) formData.append("image", image);
  if (parent_id !== undefined) formData.append("parent_id", parent_id);
  if (status !== undefined) formData.append("status", status);
  formData.append("_method", "PUT");

  const res = await adminApi.post(`category/${slug}`, formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });

  return res.data;
};

// Xóa danh mục
export const deleteCategory = async (id) => {
  try {
    const res = await adminApi.delete(`category/${id}`);
    return res.data;
  } catch (err) {
    console.error("❌ Lỗi xóa category:", err);
    throw err;
  }
};

// Lấy tất cả danh mục (không phân trang - cho dropdown)
export const getAllCategories = async () => {
  try {
    const res = await adminApi.get("category", { 
      params: { all: true } // hoặc không có params để lấy tất cả
    });
    const raw = res.data;

    const list = Array.isArray(raw) ? raw : Array.isArray(raw?.data) ? raw.data : [];

    return list.map((c) => ({
      ...c,
      thumbnail: c?.image
        ? c.image.startsWith("http")
          ? c.image
          : IMAGE_URL + c.image.replace(/^\/+/, "")
        : IMAGE_URL + "no-category.png",
    }));
  } catch (err) {
    console.error("❌ Lỗi lấy all categories:", err);
    return [];
  }
};