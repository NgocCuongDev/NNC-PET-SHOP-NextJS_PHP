// src/app/(admin)/api/orderApi.js
import adminApi from "./adminConfig";

// Format lỗi chung
const formatError = (error) => {
  if (error.code === 'ECONNABORTED') {
    return { message: "Request timeout - Vui lòng thử lại" };
  }
  
  if (error.response?.status === 500) {
    return { message: "Lỗi server - Vui lòng liên hệ quản trị viên" };
  }
  
  return error.response?.data || { 
    message: error.message || "Lỗi kết nối server" 
  };
};

// ================== DANH SÁCH ĐƠN HÀNG ==================
export const getOrders = async (params = {}) => {
  try {
    const res = await adminApi.get("/order", { params });
    console.log('📦 Orders data received:', {
      count: res.data.data?.length,
      meta: res.data.meta
    });
    
    return {
      orders: res.data.data,
      meta: res.data.meta,
    };
  } catch (error) {
    console.error('❌ Get orders error:', error);
    throw formatError(error);
  }
};

// ================== CHI TIẾT ĐƠN HÀNG ==================
export const getOrderDetail = async (id) => {
  try {
    const res = await adminApi.get(`/order/${id}`);
    console.log('📋 Order detail received:', { orderId: id });
    return res.data;
  } catch (error) {
    console.error(`❌ Get order detail error for ID ${id}:`, error);
    throw formatError(error);
  }
};

// ================== TẠO ĐƠN HÀNG MỚI ==================
export const createOrder = async (orderData) => {
  try {
    const res = await adminApi.post("/order", orderData);
    console.log('✅ Order created successfully:', { orderId: res.data.order?.id });
    return res.data;
  } catch (error) {
    console.error('❌ Create order error:', error);
    throw formatError(error);
  }
};

// ================== CẬP NHẬT TRẠNG THÁI ==================
export const updateOrderStatus = async (id, status) => {
  try {
    const res = await adminApi.put(`/order/${id}`, { status });
    console.log('🔄 Order status updated:', { orderId: id, newStatus: status });
    return res.data;
  } catch (error) {
    console.error(`❌ Update order status error for ID ${id}:`, error);
    throw formatError(error);
  }
};

// ================== XÓA ĐƠN HÀNG ==================
export const deleteOrder = async (id) => {
  try {
    const res = await adminApi.delete(`/order/${id}`);
    console.log('🗑️ Order deleted:', { orderId: id });
    return res.data;
  } catch (error) {
    console.error(`❌ Delete order error for ID ${id}:`, error);
    throw formatError(error);
  }
};

// ================== KHÔI PHỤC ĐƠN HÀNG ==================
export const restoreOrder = async (id) => {
  try {
    const res = await adminApi.post(`/order/${id}/restore`);
    console.log('♻️ Order restored:', { orderId: id });
    return res.data;
  } catch (error) {
    console.error(`❌ Restore order error for ID ${id}:`, error);
    throw formatError(error);
  }
};

// ================== XUẤT HÓA ĐƠN PDF ==================
export const exportInvoice = async (id) => {
  try {
    const res = await adminApi.get(`/order/${id}/export-invoice`, {
      responseType: "blob",
    });

    // Tự động tải xuống file
    const url = window.URL.createObjectURL(new Blob([res.data]));
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `invoice_order_${id}.pdf`);
    document.body.appendChild(link);
    link.click();
    link.remove();
    
    // Clean up URL
    setTimeout(() => window.URL.revokeObjectURL(url), 100);
    
    console.log('📄 Invoice exported:', { orderId: id });
    return { success: true };
  } catch (error) {
    console.error(`❌ Export invoice error for ID ${id}:`, error);
    throw formatError(error);
  }
};

// ================== THỐNG KÊ ĐƠN HÀNG ==================
export const getOrderStats = async () => {
  try {
    const res = await adminApi.get("/order/stats");
    console.log('📊 Order stats received');
    return res.data;
  } catch (error) {
    console.error('❌ Get order stats error:', error);
    throw formatError(error);
  }
};

// ================== BULK UPDATE STATUS ==================
export const bulkUpdateOrderStatus = async (orderIds, status) => {
  try {
    const res = await adminApi.post("/order/bulk-update-status", {
      order_ids: orderIds,
      status: status
    });
    console.log('🔄 Bulk status update:', { 
      count: orderIds.length, 
      newStatus: status 
    });
    return res.data;
  } catch (error) {
    console.error('❌ Bulk update order status error:', error);
    throw formatError(error);
  }
};

export default {
  getOrders,
  getOrderDetail,
  createOrder,
  updateOrderStatus,
  deleteOrder,
  restoreOrder,
  exportInvoice,
  getOrderStats,
  bulkUpdateOrderStatus
};