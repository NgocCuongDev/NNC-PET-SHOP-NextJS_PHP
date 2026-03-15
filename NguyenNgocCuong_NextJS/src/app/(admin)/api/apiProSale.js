import adminApi from "./adminConfig";
import { API_URL } from "../../config";

// ================== TẠO INSTANCE CHUNG =================

// ================== HELPER ==================
const handleError = (error) => {
  console.error(error.response?.data || error.message);
  throw error;
};

// ================== DANH SÁCH + SEARCH + FILTER + PAGINATION ==================
export async function getProductSales({ page = 1, perPage = 10, search = "", status = "" } = {}) {
  try {
    const res = await adminApi.get("/product-sales", {
      params: { page, per_page: perPage, search, status },
    });
    return res.data;
  } catch (error) {
    handleError(error);
  }
}

// ================== CHI TIẾT 1 KHUYẾN MÃI ==================
export async function getProductSale(id) {
  try {
    const res = await adminApi.get(`/product-sales/${id}`);
    return res.data;
  } catch (err) {
    handleError(err);
  }
}

// ================== TẠO MỚI ==================
export async function createProductSale(data) {
  try {
    const res = await adminApi.post("/product-sales", data);
    return res.data;
  } catch (error) {
    handleError(error);
  }
}

// ================== CẬP NHẬT ==================
export async function updateProductSale(id, data) {
  try {
    const res = await adminApi.put(`/product-sales/${id}`, data);
    return res.data;
  } catch (error) {
    handleError(error);
  }
}

// ================== XÓA ==================
export async function deleteProductSale(id) {
  try {
    const res = await adminApi.delete(`/product-sales/${id}`);
    return res.data;
  } catch (error) {
    handleError(error);
  }
}

// ================== LẤY DANH SÁCH SẢN PHẨM ==================
export async function getProducts() {
  try {
    const res = await adminApi.get("/product");
    return res.data; // Laravel API trả về { data: [...] }
  } catch (err) {
    handleError(err);
  }
}

// ================== IMPORT EXCEL ==================
export async function importProductSale(file) {
  try {
    const formData = new FormData();
    formData.append("file", file);

    const res = await adminApi.post("/product-sales/import", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return res.data;
  } catch (error) {
    handleError(error);
  }
}
