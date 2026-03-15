// src/api/apiProduct.js
import adminApi from "./adminConfig";
import { API_URL, IMAGE_URL } from "../../config";

/**
 * Chuẩn hóa dữ liệu sản phẩm từ backend
 */
const formatProduct = (p) => {
  console.log("📝 Formatting product:", p);
  return {
    id: p.id,
    name: p.name,
    slug: p.slug,
    price: p.active_sale?.price_sale
      ? Number(p.active_sale.price_sale)
      : Number(p.price_buy),
    oldPrice: Number(p.price_buy),
    qty: p.stores?.[0]?.qty ?? p.qty ?? 0,
    priceRoot: p.stores?.[0]?.price_root ?? p.price_root ?? 0,
    // 🎯 QUAN TRỌNG: Đảm bảo category_id được lấy đúng
    category_id: p.category_id, // Thêm dòng này nếu chưa có
    
    images: p.images?.length
      ? p.images.map((img) =>
        img.image.startsWith("http")
          ? img.image
          : IMAGE_URL + img.image.replace(/^\/+/, "")
      )
      : [
        p?.thumbnail
          ? p.thumbnail.startsWith("http")
            ? p.thumbnail
            : IMAGE_URL + p.thumbnail.replace(/^\/+/, "")
          : IMAGE_URL + "no-image.png",
      ],
    attributes: p.attributes || [],
  };
};
export const getAllProducts = async (limit = 50) => {
  try {
    const res = await adminApi.get(`product-all`);
    console.log("📦 Raw products API response:", res.data);
    
    const products = (res.data?.data || res.data || []).map(formatProduct);
    console.log("✅ Formatted products:", products);
    
    return products;
  } catch (err) {
    console.error("❌ Lỗi lấy tất cả sản phẩm:", err);
    return [];
  }
};

/**
 * Lấy tất cả sản phẩm
 */
export const getProducts = async (limit = 50) => {
  try {
    const res = await adminApi.get("product", {
      params: { limit }, // ✅ Axios tự encode dạng ?limit=50
    });

    const list = Array.isArray(res.data?.data)
      ? res.data.data
      : Array.isArray(res.data)
        ? res.data
        : [];

    return list.map(formatProduct);
  } catch (err) {
    console.error("❌ Lỗi lấy tất cả sản phẩm:", err);
    return [];
  }
};


/**
 * Lấy chi tiết sản phẩm theo slug
 */
export const getProductBySlug = async (slug) => {
  try {
    const res = await adminApi.get(`product/${slug}`);
    const product = res.data?.data || res.data;
    return product ? formatProduct(product) : null;
  } catch (err) {
    console.error("❌ Lỗi getProductBySlug:", err);
    return null;
  }
};

//lay theo id
export const getProductById = async (id) => {
  try {
    const res = await adminApi.get(`product/${id}`);
    const p = res.data?.data;

    if (!p) return null;

    return {
      ...p,
      thumbnail: p.thumbnail ? IMAGE_URL + p.thumbnail.replace(/^\/+/, "") : "",
      images: p.images?.length
        ? p.images.map((img) =>
          img.image.startsWith("http") ? img.image : IMAGE_URL + img.image.replace(/^\/+/, "")
        )
        : [],
      attributes: p.attributes?.map((a) => ({
        id: a.id,
        attribute_id: a.attribute_id,
        value: a.value,
        attribute_name: a.attribute?.name || "", // <-- thêm tên attribute
      })) || [],
    };
  } catch (err) {
    console.error("❌ Lỗi getProductById:", err);
    throw err;
  }
};

/**
 * Thêm sản phẩm mới
 * (Frontend đã build sẵn FormData, API chỉ gửi đi)
 */
export const addProduct = async (formData) => {
  const res = await adminApi.post("product", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return res.data;
};

/**
 * Cập nhật sản phẩm
 */
// ✅ Hàm update sản phẩm
export const updateProductById = async (id, form) => {
  const formData = new FormData();
  formData.append("name", form.name);
  formData.append("category_id", form.category_id);
  formData.append("price_buy", form.price_buy);
  formData.append("description", form.description || "");
  formData.append("content", form.content || "");
  formData.append("status", form.status);

  if (form.thumbnail instanceof File) formData.append("thumbnail", form.thumbnail);

  if (form.images?.length > 0) {
    form.images.forEach((img) => {
      if (img instanceof File) formData.append("images[]", img);
    });
  }

  if (form.attribute?.length > 0) {
    form.attribute.forEach((attr, i) => {
      if (attr.id) formData.append(`attribute[${i}][id]`, attr.id); // 👈 thêm dòng này
      formData.append(`attribute[${i}][attribute_id]`, attr.attribute_id);
      formData.append(`attribute[${i}][value]`, attr.value);
    });
  }

  formData.append("_method", "PUT");

  const res = await adminApi.post(`product/${id}`, formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });

  return res.data;
};

//show chi tiet
export const getProductDetail = async (id) => {
  try {
    const res = await adminApi.get(`product/${id}`);
    return res.data; // ✅ Axios dùng res.data, không phải res.json()
  } catch (err) {
    console.error("❌ Lỗi getProductDetail:", err.response?.data || err.message);
    throw new Error(err.response?.data?.message || "Không thể tải chi tiết sản phẩm");
  }
};

/**
 * Xóa sản phẩm
 */
export const deleteProductBySlug = async (slug) => {
  try {
    const res = await adminApi.delete(`product/${slug}`);
    return res.data;
  } catch (err) {
    console.error("❌ Lỗi xóa sản phẩm:", err);
    return null;
  }
};
