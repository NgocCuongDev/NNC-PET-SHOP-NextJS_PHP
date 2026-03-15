import adminApi from "./adminConfig";


// Lấy danh sách phiếu nhập kho có phân trang và filter
export const getProductStores = async (params = {}) => {
  // params có thể: { product_id, status, page, per_page }
  const response = await adminApi.get("/product-store", { params });
  return response.data;
};

// Lấy chi tiết 1 phiếu nhập kho
export const getProductStoreId = async (id) => {
  const response = await adminApi.get(`/product-store/${id}`);
  return response.data;
};

// Tạo phiếu nhập kho mới
export const createProductStore = async (data) => {
  // data = { product_id, price_root, qty }
  const response = await adminApi.post("/product-store", data);
  return response.data;
};

// Cập nhật phiếu nhập kho
export const updateProductStore = async (id, data) => {
  // data = { price_root?, qty?, status? }
  const response = await adminApi.put(`/product-store/${id}`, data);
  return response.data;
};

// Xóa phiếu nhập kho
export const deleteProductStore = async (id) => {
  const response = await adminApi.delete(`/product-store/${id}`);
  return response.data;
};

//import excel
// Import Excel phiếu nhập kho
export const importProductStore = async (formData) => {
  const response = await adminApi.post("/product-store/import", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return response.data;
};
