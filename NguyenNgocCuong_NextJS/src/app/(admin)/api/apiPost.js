import adminApi from "./adminConfig";

// ================== API POSTS ==================

// Lấy danh sách bài viết
// Trong api/apiPost.js
export const getPosts = async (params = {}) => {
  try {
    const res = await adminApi.get("/post", { params });

    // Xử lý response từ Laravel Paginator
    const responseData = res.data;

    return {
      success: true,
      data: responseData.data || [], // Đúng key 'data'
      current_page: responseData.current_page,
      last_page: responseData.last_page,
      total: responseData.total,
      per_page: responseData.per_page
    };
  } catch (error) {
    console.error("❌ Lỗi khi lấy danh sách bài viết:", error);
    return {
      success: false,
      data: [],
      current_page: 1,
      last_page: 1,
      total: 0,
      error: error.response?.data || error.message
    };
  }
};

// Lấy danh sách Pages
export const getPages = async (params = {}) => {
  try {
    const res = await adminApi.get("/pages", { params });
    return res.data;
  } catch (error) {
    console.error("❌ Lỗi khi lấy danh sách Pages:", error);
    throw error;
  }
};

// Lấy tất cả bài viết đã publish (cho frontend)
export const getAllPublishedPosts = async () => {
  try {
    const res = await adminApi.get("/posts/all");
    return res.data;
  } catch (error) {
    console.error("❌ Lỗi khi lấy danh sách bài viết đã publish:", error);
    throw error;
  }
};

// Lấy chi tiết bài viết
export const getPostById = async (id) => {
  try {
    const res = await adminApi.get(`/post/${id}`);
    console.log("📝 API Response for post:", id, res.data);

    // API trả về dữ liệu bài viết trực tiếp, không có wrapper {data: ...}
    const postData = res.data;

    return {
      success: true,
      data: postData, // Trả về dữ liệu trực tiếp
      message: "Lấy dữ liệu bài viết thành công"
    };
  } catch (error) {
    console.error("❌ Lỗi khi lấy chi tiết bài viết:", error);
    return {
      success: false,
      data: null,
      error: error.response?.data || error.message
    };
  }
};

// Thêm bài viết
export const createPost = async (formData) => {
  try {
    const fd = new FormData();

    // Append các trường cơ bản
    const fields = ['title', 'slug', 'description', 'content', 'topic_id', 'post_type', 'status'];
    fields.forEach(field => {
      if (formData[field] !== undefined && formData[field] !== null) {
        fd.append(field, formData[field]);
      }
    });

    // Xử lý ảnh
    if (formData.image instanceof File) {
      fd.append("image", formData.image);
    } else if (formData.image && typeof formData.image === 'string') {
      console.log("⚠️ Image is string URL, not uploading new file");
    }

    const res = await adminApi.post("/post", fd, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });

    return {
      success: true,
      data: res.data.data,
      message: res.data.message
    };
  } catch (error) {
    console.error("❌ Lỗi khi thêm bài viết:", error);
    return {
      success: false,
      error: error.response?.data || error.message
    };
  }
};

// Cập nhật bài viết
export const updatePost = async (id, formData) => {
  try {
    const fd = new FormData();

    // Append các trường cơ bản
    const fields = ['title', 'slug', 'description', 'content', 'topic_id', 'post_type', 'status'];
    fields.forEach(field => {
      if (formData[field] !== undefined && formData[field] !== null) {
        fd.append(field, formData[field]);
      }
    });

    // Xử lý ảnh
    if (formData.image instanceof File) {
      fd.append("image", formData.image);
    } else if (formData.image === null || formData.image === '') {
      // Gửi rỗng để xóa ảnh
      fd.append("image", '');
    } else if (typeof formData.image === "string") {
      // Giữ ảnh cũ
      fd.append("image", formData.image);
    }

    const res = await adminApi.post(`/post/${id}`, fd, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
      params: { _method: 'PUT' }
    });

    return {
      success: true,
      data: res.data.data,
      message: res.data.message
    };
  } catch (error) {
    console.error("❌ Lỗi khi cập nhật bài viết:", error);
    return {
      success: false,
      error: error.response?.data || error.message
    };
  }
};

// Xóa bài viết
export const deletePost = async (id) => {
  try {
    const res = await adminApi.delete(`/post/${id}`);
    return {
      success: true,
      message: res.data.message
    };
  } catch (error) {
    console.error("❌ Lỗi khi xóa bài viết:", error);
    return {
      success: false,
      error: error.response?.data || error.message
    };
  }
};

// Upload ảnh riêng biệt (nếu cần)
export const uploadImage = async (file) => {
  try {
    const fd = new FormData();
    fd.append("image", file);

    const res = await adminApi.post("/upload/image", fd, {
      headers: { "Content-Type": "multipart/form-data" },
    });

    return res.data;
  } catch (error) {
    console.error("❌ Lỗi khi upload ảnh:", error);
    throw error;
  }
};