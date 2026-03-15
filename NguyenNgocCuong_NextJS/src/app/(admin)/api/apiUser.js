import adminApi from "./adminConfig";

// Lấy danh sách user (có phân trang, tìm kiếm, lọc)
export const getUsers = async (params = {}) => {
  try {
    const res = await adminApi.get("user", { params });
    return res.data;
  } catch (err) {
    console.error("❌ getUsers error:", err.response?.data || err.message);
    throw err;
  }
};

// Thêm user - FINAL FIXED VERSION
export const createUser = async (userData) => {
  try {
    const res = await adminApi.post("user", userData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      timeout: 30000,
    });
    return res.data;
  } catch (err) {
    console.error("❌ createUser API Error:", {
      status: err.response?.status,
      data: err.response?.data,
      message: err.message,
    });
    throw err;
  }
};

// Cập nhật user
export const updateUser = async (id, userData) => {
  try {
    let config = {};

    // Luôn sử dụng multipart/form-data khi có FormData
    if (userData instanceof FormData) {
      config = {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      };
    }

    const res = await adminApi.post(`user/${id}`, userData, {
      ...config,
      // Sử dụng POST method với _method=PUT để hỗ trợ file upload
      params: {
        _method: 'PUT'
      }
    });
    return res.data;
  } catch (err) {
    console.error("❌ Lỗi updateUser:", {
      status: err.response?.status,
      data: err.response?.data,
      message: err.message,
    });
    throw err;
  }
};

// Xóa user
export const deleteUser = async (id) => {
  try {
    const res = await adminApi.delete(`user/${id}`);
    return res.data;
  } catch (err) {
    console.error("❌ Lỗi deleteUser:", err.response?.data || err.message);
    throw err;
  }
};

// Lấy chi tiết user theo id
export const getUserById = async (id) => {
  try {
    const res = await adminApi.get(`user/${id}`);
    return res.data;
  } catch (err) {
    console.error("❌ Lỗi getUserById:", err.response?.data || err.message);
    return null;
  }
};