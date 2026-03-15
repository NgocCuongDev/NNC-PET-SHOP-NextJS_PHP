import axios from "axios";
import { IMAGE_URL, API_URL } from "../../config";

// Tạo axios instance dùng chung
const api = axios.create({
  baseURL: API_URL,
});

/**
 * Chuẩn hóa dữ liệu attribute
 */
const formatAttributes = (attributes) => {
  if (!attributes || !Array.isArray(attributes)) return [];

  return attributes.map(attr => ({
    id: attr.id,
    attributeId: attr.attribute_id,
    name: attr.attribute?.name || 'Thuộc tính',
    value: attr.value,
    attributeName: attr.attribute?.name || 'Thuộc tính'
  }));
};

/**
 * Chuẩn hóa dữ liệu sản phẩm từ backend - PHIÊN BẢN MỚI CÓ ATTRIBUTES
 */
const formatProduct = (p) => {
  // Xử lý attributes
  const attributes = formatAttributes(p.attributes);

  // Tạo object sản phẩm cơ bản
  const product = {
    id: p.id,
    name: p.name,
    price: p.price_sale ? Number(p.price_sale) : Number(p.price_buy),
    oldPrice: Number(p.price_buy),
    slug: p.slug,
    category_id: p.category_id, // THÊM DÒNG NÀY
    images: [
      p?.thumbnail
        ? p.thumbnail.startsWith("http")
          ? p.thumbnail
          : IMAGE_URL + p.thumbnail.replace(/^\/+/, "")
        : IMAGE_URL + "no-image.png",
    ],
    attributes: attributes,
    hasAttributes: attributes.length > 0
  };

  // Thêm các thuộc tính bổ sung nếu có
  if (p.price_sale) product.salePrice = Number(p.price_sale);
  if (p.price_buy) product.originalPrice = Number(p.price_buy);

  return product;
};

/**
 * Lấy danh sách sản phẩm mới - PHIÊN BẢN MỚI CÓ ATTRIBUTES
 */
export const getNewProducts = async (limit = 10) => {
  try {
    const res = await api.get(`product-new/${limit}`);
    console.log("🔍 Dữ liệu sản phẩm mới từ API:", res.data);

    const formattedProducts = (res.data || []).map(formatProduct);
    console.log("🎯 Sản phẩm đã format:", formattedProducts);

    return formattedProducts;
  } catch (err) {
    console.error("❌ Lỗi lấy sản phẩm mới:", err);
    return [];
  }
};

/**
 * Lấy danh sách sản phẩm khuyến mãi - PHIÊN BẢN MỚI CÓ ATTRIBUTES
 */
export const getSaleProducts = async (limit = 10) => {
  try {
    const res = await api.get(`product-sale/${limit}`);
    console.log("🔍 Dữ liệu sản phẩm sale từ API:", res.data);

    const formattedProducts = (res.data || []).map(formatProduct);
    return formattedProducts;
  } catch (err) {
    console.error("❌ Lỗi lấy sản phẩm sale:", err);
    return [];
  }
};
/**
 * Lấy sản phẩm theo danh mục
 */
export const getProductsByCategory = async (categoryId, limit = 8) => {
  try {
    const res = await api.get(`product-category/${categoryId}/${limit}`);
    const arr = Array.isArray(res.data) ? res.data : res.data?.data ?? [];
    return arr.map(formatProduct);
  } catch (err) {
    console.error("❌ Lỗi lấy sản phẩm theo category:", err);
    return [];
  }
};

/**
 * Lấy tất cả sản phẩm
 */
export const getAllProducts = async (limit = 50) => {
  try {
    const res = await api.get(`product-all/${limit}`);
    return (res.data || []).map(formatProduct);
  } catch (err) {
    console.error("❌ Lỗi lấy tất cả sản phẩm:", err);
    return [];
  }
};

/**
 * Lấy tất cả sản phẩm với phân trang
 */
export const getAllProduct_PG = async (limit = 8, page = 1) => {
  try {
    // Sử dụng query parameters thay vì URL parameters
    const res = await api.get(`products-all-sp?limit=${limit}&page=${page}`);
    console.log("🔍 Dữ liệu từ API:", res.data);
    
    return {
      products: (res.data.products || []).map(formatProduct),
      pagination: res.data.pagination || {
        current_page: 1,
        per_page: limit,
        total: 0,
        total_pages: 1,
        from: 0,
        to: 0
      }
    };
  } catch (err) {
    console.error("❌ Lỗi lấy tất cả sản phẩm:", err);
    return {
      products: [],
      pagination: {
        current_page: 1,
        per_page: limit,
        total: 0,
        total_pages: 1,
        from: 0,
        to: 0
      }
    };
  }
};

/**
 * Lấy chi tiết sản phẩm theo slug
 */
export const getProductBySlug = async (slug) => {
  if (!slug) {
    console.warn("⚠️ getProductBySlug: slug is undefined!");
    return null;
  }

  try {
    const res = await api.get(`san-pham/${slug}`);
    return res.data; // Laravel trả về object trực tiếp
  } catch (err) {
    console.error("❌ Lỗi khi gọi API chi tiết sản phẩm:", err);
    return null;
  }
};

const getProductImage = () => {
  // Nếu ảnh đã có hostname (full URL)
  if (product.images && product.images.length > 0) {
    const firstImage = product.images[0];
    if (firstImage.image) {
      // Kiểm tra nếu đã là full URL
      if (firstImage.image.startsWith('http')) {
        return firstImage.image;
      }
      return IMAGE_URL + firstImage.image;
    }
  }

  // Tương tự với thumbnail
  if (product.thumbnail) {
    if (product.thumbnail.startsWith('http')) {
      return product.thumbnail;
    }
    return IMAGE_URL + product.thumbnail;
  }

  return "/images/placeholder.png";
};

export const getCategories = async () => {
  try {
    const res = await api.get("categories");
    console.log("🔍 Dữ liệu categories từ API:", res.data);
    
    const categories = Array.isArray(res.data?.data) ? res.data.data : (Array.isArray(res.data) ? res.data : []);
    
    return categories.map(cat => ({
      id: cat.id,
      name: cat.name,
      slug: cat.slug,
      description: cat.description,
      status: cat.status,
      image: cat.image
    }));
  } catch (err) {
    console.error("❌ Lỗi lấy categories:", err);
    return [];
  }
};
export const searchProducts = async (searchQuery, page = 1, perPage = 12, categoryId = null, sort = 'newest') => {
  try {
    const params = {
      search: searchQuery,
      page: page,
      per_page: perPage,
      sort: sort
    };

    if (categoryId) {
      params.category_id = categoryId;
    }

    const res = await api.get(`product/search`, { params });
    
    return {
      products: (res.data.data || []).map(formatProduct),
      pagination: {
        current_page: res.data.current_page || 1,
        last_page: res.data.last_page || 1,
        per_page: res.data.per_page || perPage,
        total: res.data.total || 0,
        from: res.data.from || 0,
        to: res.data.to || 0,
        has_more_pages: res.data.has_more_pages || false
      }
    };
  } catch (err) {
    console.error("❌ Lỗi tìm kiếm sản phẩm:", err);
    return {
      products: [],
      pagination: {
        current_page: 1,
        last_page: 1,
        per_page: perPage,
        total: 0,
        from: 0,
        to: 0,
        has_more_pages: false
      }
    };
  }
};