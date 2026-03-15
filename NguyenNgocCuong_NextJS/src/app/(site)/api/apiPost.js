// api/apiPost.js
import axios from "axios";
import { IMAGE_URL, API_URL } from "../../config";

// Tạo axios instance dùng chung
const api = axios.create({
  baseURL: API_URL,
});

// =====================
// POST API
// =====================

// Lấy bài viết theo slug
export const getPostBySlug = async (slug) => {
  try {
    const res = await api.get(`/post/slug/${slug}`);
    return res.data;
  } catch (error) {
    console.error("❌ Lỗi khi lấy bài viết theo slug:", error);
    throw error;
  }
};

// Lấy bài viết liên quan
export const getRelatedPosts = async (topicId, excludeId, limit = 3) => {
  try {
    const res = await api.get("/related-posts", {
      params: {
        topic_id: topicId,
        exclude_id: excludeId,
        limit: limit
      }
    });
    return res.data;
  } catch (error) {
    console.error("❌ Lỗi khi lấy bài viết liên quan:", error);
    return {
      success: false,
      data: [],
      error: error.response?.data || error.message
    };
  }
};

// Lấy tất cả bài viết (có kèm thông tin chủ đề)
export const getPosts = async () => {
  try {
    const res = await api.get("/all-posts");
    return res.data;
  } catch (error) {
    console.error("❌ Lỗi khi lấy danh sách bài viết:", error);
    throw error;
  }
};

// Lấy danh sách bài viết với phân trang và filter
export const getPostsWithFilter = async (params = {}) => {
  try {
    const res = await api.get("/posts", { params });
    return {
      success: true,
      data: res.data.data || [],
      pagination: res.data.pagination || {}
    };
  } catch (error) {
    console.error("❌ Lỗi khi lấy danh sách bài viết:", error);
    return {
      success: false,
      data: [],
      pagination: {},
      error: error.response?.data || error.message
    };
  }
};

// Lấy chi tiết bài viết
export const getPostById = async (id) => {
  try {
    const res = await api.get(`/post/${id}`);
    return res.data;
  } catch (error) {
    console.error("❌ Lỗi khi lấy chi tiết bài viết:", error);
    throw error;
  }
};

// Tạo mới bài viết
export const createPost = async (postData) => {
  try {
    const res = await api.post("/post", postData);
    return res.data;
  } catch (error) {
    console.error("❌ Lỗi khi tạo bài viết:", error);
    throw error;
  }
};

// Cập nhật bài viết
export const updatePost = async (id, postData) => {
  try {
    const res = await api.put(`/post/${id}`, postData);
    return res.data;
  } catch (error) {
    console.error("❌ Lỗi khi cập nhật bài viết:", error);
    throw error;
  }
};

// Xóa bài viết
export const deletePost = async (id) => {
  try {
    const res = await api.delete(`/post/${id}`);
    return res.data;
  } catch (error) {
    console.error("❌ Lỗi khi xóa bài viết:", error);
    throw error;
  }
};