// src/api/apiAttribute.js
import adminApi from "./adminConfig";

// Lấy danh sách thuộc tính
export const getAttributes = async () => {
    try {
        const response = await adminApi.get("/attribute");
        return response.data.data || response.data;
    } catch (err) {
        console.error("❌ getAttributes error:", err);
        return [];
    }
};

// Thêm thuộc tính mới
export const addAttribute = async (data) => {
    try {
        const response = await adminApi.post("/attribute", data);
        return response.data.data || response.data;
    } catch (err) {
        console.error("❌ addAttribute error:", err);
        throw err;
    }
};

// Lấy chi tiết thuộc tính
export const getAttributeById = async (id) => {
    try {
        const response = await adminApi.get(`/attribute/${id}`);
        return response.data.data || response.data;
    } catch (err) {
        console.error("❌ getAttributeById error:", err);
        return null;
    }
};

// Cập nhật thuộc tính
export const updateAttribute = async (id, data) => {
    try {
        const response = await adminApi.put(`/attribute/${id}`, data);
        return response.data.data || response.data;
    } catch (err) {
        console.error("❌ updateAttribute error:", err);
        throw err;
    }
};

// Xóa thuộc tính - SỬA LẠI ENDPOINT (thiếu 's' trong attributes)
export const deleteAttribute = async (id) => {
    try {
        await adminApi.delete(`/attribute/${id}`); // Sửa từ /attributes/ thành /attribute/
        return true;
    } catch (err) {
        console.error("❌ deleteAttribute error:", err);
        return false;
    }
};