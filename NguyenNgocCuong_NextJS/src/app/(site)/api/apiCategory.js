import axios from "axios";
import { IMAGE_URL, API_URL } from "../../config";

// ✅ Tạo axios instance dùng chung
const api = axios.create({
  baseURL: API_URL, // ví dụ: http://127.0.0.1:8000/api
});

// ✅ Hàm lấy danh mục
export const getCategories = async ({
  page = 1,
  search = "",
  status = "all",
  limit = 10,
} = {}) => {
  try {
    // Gọi API Laravel (CategoryController@index)
    const res = await api.get("categories", {
      params: { page, search, status, limit },
    });

    const raw = res.data; // Laravel paginate trả về { current_page, data, last_page, ... }

    // Nếu là mảng (trường hợp không paginate) → raw
    // Nếu paginate → raw.data
    const list = Array.isArray(raw)
      ? raw
      : Array.isArray(raw?.data)
      ? raw.data
      : [];

    return {
      meta: {
        current_page: raw.current_page ?? 1,
        last_page: raw.last_page ?? 1,
        total: raw.total ?? list.length,
      },
      data: list.map((c) => ({
        id: c.id,
        name: c.name,
        slug: c.slug,
        description: c.description,
        status: c.status,
        // Laravel lưu đường ảnh: storage/uploads/categories/...
        image: c.image
          ? c.image.startsWith("http")
            ? c.image
            : `${IMAGE_URL}/${c.image.replace(/^\/+/, "")}`
          : `${IMAGE_URL}/no-category.png`,
      })),
    };
  } catch (err) {
    console.error("❌ Lỗi lấy categories:", err);
    return {
      meta: { current_page: 1, last_page: 1, total: 0 },
      data: [],
    };
  }
};
