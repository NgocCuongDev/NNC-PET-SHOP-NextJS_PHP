// app/(site)/services/menuApi.js
import axios from "axios";
import { API_URL } from "../../config";

const api = axios.create({
  baseURL: API_URL,
  // Thêm headers nếu cần xác thực
  headers: {
    'Accept': 'application/json',
    'Content-Type': 'application/json',
  },
});

// Thêm interceptor để xử lý lỗi
api.interceptors.request.use(
  (config) => {
    // Thêm token nếu có
    const token = localStorage.getItem('auth_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Lấy tất cả menu public
export const getMenus = async () => {
  try {
    console.log('🔄 Fetching menus from:', `${API_URL}/menus`);
    const res = await api.get("/menus");
    console.log('✅ Menus response:', res.data);
    return res.data;
  } catch (error) {
    console.error('❌ Error fetching menus:', error);
    
    // Trả về response mô phỏng để debug
    const mockResponse = {
      success: false,
      data: [
        {
          id: 1,
          name: "Trang chủ",
          link: "/",
          type: "custom",
          parent_id: 0,
          sort_order: 1,
          status: 1,
          children: []
        },
        {
          id: 2,
          name: "Sản phẩm",
          link: "/products",
          type: "custom", 
          parent_id: 0,
          sort_order: 2,
          status: 1,
          children: [
            {
              id: 3,
              name: "Tất cả sản phẩm",
              link: "/products",
              type: "custom",
              parent_id: 2,
              sort_order: 1,
              status: 1
            }
          ]
        }
      ]
    };
    
    console.log('🔄 Using mock data:', mockResponse);
    return mockResponse;
  }
};

// Lấy chi tiết menu
export const getMenuById = async (id) => {
  const res = await api.get(`/menu/${id}`);
  return res.data;
};

// Tạo mới menu
export const createMenu = async (menuData) => {
  const res = await api.post("/menu", menuData);
  return res.data;
};

// Cập nhật menu
export const updateMenu = async (id, menuData) => {
  const res = await api.put(`/menu/${id}`, menuData);
  return res.data;
};

// Xóa menu
export const deleteMenu = async (id) => {
  const res = await api.delete(`/menu/${id}`);
  return res.data;
};