// src/api/apiMenu.js
import adminApi from "./adminConfig";

// 📌 Chuẩn hóa dữ liệu menu từ backend
// Trong file apiMenu.js, sửa hàm formatMenu
const formatMenu = (m) => ({
  id: m.id,
  name: m.name,
  link: m.link,
  type: m.type,
  parent_id: Number(m.parent_id) || 0, // Đảm bảo luôn là số
  sort_order: Number(m.sort_order) || 0, // Đảm bảo luôn là số
  table_id: m.table_id || null,
  status: m.status ?? 1,
  created_at: m.created_at,
  updated_at: m.updated_at,
  created_by: m.created_by,
  updated_by: m.updated_by,
});

// 📌 Xử lý lỗi thống nhất
const handleApiError = (error, context) => {
  console.error(`❌ Lỗi ${context}:`, error);

  const errorMessage = error.response?.data?.message
    || error.response?.data?.error
    || error.message
    || `Lỗi không xác định khi ${context}`;

  throw new Error(errorMessage);
};

// 📌 Lấy danh sách menu (có lọc + phân trang)
export const getMenus = async (params = {}) => {
  try {
    const res = await adminApi.get("menu", { params });

    return {
      data: (res.data?.data || res.data || []).map(formatMenu),
      pagination: res.data?.data ? {
        current_page: res.data.current_page || 1,
        last_page: res.data.last_page || 1,
        per_page: res.data.per_page || 10,
        total: res.data.total || 0,
      } : {
        current_page: 1,
        last_page: 1,
        per_page: 10,
        total: res.data?.length || 0,
      },
    };
  } catch (err) {
    return handleApiError(err, "getMenus");
  }
};

// 📌 Lấy menu public (cho frontend)
export const getPublicMenus = async (params = {}) => {
  try {
    const res = await adminApi.get("public-menus", { params });

    return {
      success: res.data?.success || true,
      data: (res.data?.data || []).map(formatMenu),
    };
  } catch (err) {
    return handleApiError(err, "getPublicMenus");
  }
};

// 📌 Lấy chi tiết menu
export const getMenu = async (id) => {
  try {
    const res = await adminApi.get(`menu/${id}`);
    return formatMenu(res.data?.data || res.data);
  } catch (err) {
    return handleApiError(err, "getMenu");
  }
};

// 📌 Thêm menu
export const createMenu = async (menuData) => {
  try {
    // Chuẩn bị dữ liệu trước khi gửi
    const payload = {
      type: menuData.type,
      name: menuData.name,
      link: menuData.link,
      table_id: menuData.table_id || null,
      parent_id: menuData.parent_id || 0, // Đảm bảo luôn có giá trị
      sort_order: menuData.sort_order || 0,
      status: menuData.status ?? 1,
    };

    // Log để debug
    console.log("📤 Sending menu payload:", payload);

    const res = await adminApi.post("menu", payload);
    return {
      data: formatMenu(res.data?.data || res.data),
      message: res.data?.message || "Thêm menu thành công"
    };
  } catch (err) {
    return handleApiError(err, "createMenu");
  }
};

// 📌 Cập nhật menu
export const updateMenu = async (id, menuData) => {
  try {
    const payload = {
      name: menuData.name,
      link: menuData.link,
      parent_id: menuData.parent_id || null, // Đảm bảo không undefined
      sort_order: menuData.sort_order || 0,
      status: menuData.status ?? 1,
    };

    console.log("📤 Updating menu payload:", payload);

    const res = await adminApi.put(`menu/${id}`, payload); // Sửa thành "menus"
    return {
      data: formatMenu(res.data?.data || res.data),
      message: res.data?.message || "Cập nhật menu thành công"
    };
  } catch (err) {
    return handleApiError(err, "updateMenu");
  }
};

// 📌 Xóa menu
export const deleteMenu = async (id) => {
  try {
    await adminApi.delete(`menu/${id}`);
    return {
      success: true,
      message: "Xóa menu thành công"
    };
  } catch (err) {
    return handleApiError(err, "deleteMenu");
  }
};

// 📌 Cập nhật thứ tự menu (kéo thả)
export const updateMenuOrder = async (menus) => {
  try {
    const res = await adminApi.post("menu/order", { menus });
    return {
      success: true,
      message: res.data?.message || "Cập nhật thứ tự thành công"
    };
  } catch (err) {
    return handleApiError(err, "updateMenuOrder");
  }
};

// 📌 Lấy menu dạng cây (phân cấp)
export const getMenuTree = async () => {
  try {
    const res = await adminApi.get("menu/tree");
    return {
      success: res.data?.success || true,
      data: res.data?.data || []
    };
  } catch (err) {
    return handleApiError(err, "getMenuTree");
  }
};

// 📌 Lấy dữ liệu cho dropdown (categories, topics, pages)
export const getMenuSources = async () => {
  try {
    // Giả sử bạn có các API này
    const [categories, topics, pages] = await Promise.all([
      adminApi.get("categories").catch(() => ({ data: [] })),
      adminApi.get("topics").catch(() => ({ data: [] })),
      adminApi.get("pages").catch(() => ({ data: [] }))
    ]);

    return {
      categories: categories.data?.data || categories.data || [],
      topics: topics.data?.data || topics.data || [],
      pages: pages.data?.data || pages.data || [],
    };
  } catch (err) {
    console.error("❌ Lỗi getMenuSources:", err);
    return {
      categories: [],
      topics: [],
      pages: [],
    };
  }
};

// 📌 Export mặc định tất cả functions
export default {
  getMenus,
  getPublicMenus,
  getMenu,
  createMenu,
  updateMenu,
  deleteMenu,
  updateMenuOrder,
  getMenuTree,
  getMenuSources,
  formatMenu
};