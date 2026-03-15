// src/app/api/apiContact.js
import adminApi from "./adminConfig";

/**
 * 🎯 CONTACT API SERVICE HOÀN CHỈNH
 * Đảm bảo gửi đầy đủ user_id và phone
 */

// ==================== CONTACT CRUD OPERATIONS ====================

/**
 * Lấy danh sách liên hệ với phân trang và tìm kiếm
 */
export const getContacts = async (params = {}) => {
  try {
    console.log('📞 Fetching contacts with params:', params);
    
    const response = await adminApi.get('/contact', { 
      params: {
        page: params.page || 1,
        search: params.search || '',
        status: params.status || '',
        per_page: params.per_page || 10,
        ...params
      }
    });
    
    console.log('✅ Contacts fetched successfully:', response.data);
    return response.data;
  } catch (error) {
    console.error('❌ Failed to fetch contacts:', error);
    throw error;
  }
};

/**
 * Lấy chi tiết một liên hệ cụ thể
 */
export const getContactDetail = async (id) => {
  try {
    console.log(`📞 Fetching contact detail for ID: ${id}`);
    
    const response = await adminApi.get(`/contact/${id}`);
    
    console.log('✅ Contact detail fetched successfully:', response.data);
    return response.data;
  } catch (error) {
    console.error(`❌ Failed to fetch contact detail for ID ${id}:`, error);
    throw error;
  }
};

/**
 * Tạo mới một liên hệ - QUAN TRỌNG: ĐẢM BẢO GỬI ĐỦ PHONE VÀ USER_ID
 */
export const createContact = async (contactData) => {
  try {
    console.log('📞 Creating new contact with FULL data:', contactData);
    
    // 🎯 QUAN TRỌNG: Đảm bảo gửi đầy đủ dữ liệu
    const payload = {
      name: contactData.name || '',
      email: contactData.email || '',
      phone: contactData.phone || '', // ✅ LUÔN GỬI PHONE
      content: contactData.content || '',
      user_id: contactData.user_id || null, // ✅ GỬI USER_ID (có thể null)
      status: 0,
      reply_id: 0
    };

    console.log('📤 Sending contact payload:', payload);
    
    const response = await adminApi.post('/contact', payload);
    
    console.log('✅ Contact created successfully:', response.data);
    return response.data;
  } catch (error) {
    console.error('❌ Failed to create contact:', error);
    console.error('❌ Error details:', error.response?.data);
    throw error;
  }
};

/**
 * Gửi phản hồi cho một liên hệ
 */
export const replyContact = async (id, content) => {
  try {
    console.log(`📞 Replying to contact ID: ${id}`, { content });
    
    const response = await adminApi.put(`/contact/${id}`, {
      content: content
    });
    
    console.log('✅ Contact replied successfully:', response.data);
    return response.data;
  } catch (error) {
    console.error(`❌ Failed to reply contact ID ${id}:`, error);
    throw error;
  }
};

/**
 * Xóa một liên hệ (và các phản hồi liên quan)
 */
export const deleteContact = async (id) => {
  try {
    console.log(`🗑️ Deleting contact ID: ${id}`);
    
    const response = await adminApi.delete(`/contact/${id}`);
    
    console.log('✅ Contact deleted successfully:', response.data);
    return response.data;
  } catch (error) {
    console.error(`❌ Failed to delete contact ID ${id}:`, error);
    throw error;
  }
};

/**
 * Cập nhật trạng thái liên hệ
 */
export const updateContactStatus = async (id, status) => {
  try {
    console.log(`🔄 Updating contact status:`, { id, status });
    
    const response = await adminApi.patch(`/contact/${id}/status`, {
      status: status
    });
    
    console.log('✅ Contact status updated successfully:', response.data);
    return response.data;
  } catch (error) {
    console.error(`❌ Failed to update contact status:`, error);
    throw error;
  }
};

// ==================== BATCH OPERATIONS ====================

/**
 * Xóa nhiều liên hệ cùng lúc
 */
export const bulkDeleteContacts = async (ids) => {
  try {
    console.log('🗑️ Bulk deleting contacts:', ids);
    
    const promises = ids.map(id => deleteContact(id));
    const results = await Promise.allSettled(promises);
    
    console.log('✅ Bulk delete completed:', results);
    return results;
  } catch (error) {
    console.error('❌ Failed to bulk delete contacts:', error);
    throw error;
  }
};

/**
 * Cập nhật trạng thái nhiều liên hệ
 */
export const bulkUpdateContactStatus = async (ids, status) => {
  try {
    console.log(`🔄 Bulk updating contact status:`, { ids, status });
    
    const promises = ids.map(id => updateContactStatus(id, status));
    const results = await Promise.allSettled(promises);
    
    console.log('✅ Bulk status update completed:', results);
    return results;
  } catch (error) {
    console.error('❌ Failed to bulk update contact status:', error);
    throw error;
  }
};

// ==================== CONTACT STATISTICS ====================

/**
 * Lấy thống kê liên hệ
 */
export const getContactStats = async () => {
  try {
    console.log('📊 Fetching contact statistics');
    
    const response = await adminApi.get('/contact/stats');
    
    console.log('✅ Contact stats fetched successfully:', response.data);
    return response.data;
  } catch (error) {
    console.error('❌ Failed to fetch contact stats:', error);
    throw error;
  }
};

// ==================== CONTACT TYPES & CONSTANTS ====================

/**
 * Trạng thái liên hệ
 */
export const CONTACT_STATUS = {
  PENDING: 0,
  REPLIED: 1,
  RESOLVED: 2,
  SPAM: 3
};

/**
 * Map trạng thái sang text
 */
export const CONTACT_STATUS_LABELS = {
  [CONTACT_STATUS.PENDING]: 'Chờ xử lý',
  [CONTACT_STATUS.REPLIED]: 'Đã phản hồi',
  [CONTACT_STATUS.RESOLVED]: 'Đã giải quyết',
  [CONTACT_STATUS.SPAM]: 'Spam'
};

/**
 * Map trạng thái sang màu sắc
 */
export const CONTACT_STATUS_COLORS = {
  [CONTACT_STATUS.PENDING]: 'warning',
  [CONTACT_STATUS.REPLIED]: 'info',
  [CONTACT_STATUS.RESOLVED]: 'success',
  [CONTACT_STATUS.SPAM]: 'error'
};

// ==================== DEFAULT EXPORT ====================

const contactApi = {
  // CRUD Operations
  getContacts,
  getContactDetail,
  createContact,
  replyContact,
  deleteContact,
  updateContactStatus,
  
  // Batch Operations
  bulkDeleteContacts,
  bulkUpdateContactStatus,
  
  // Statistics
  getContactStats,
  
  // Constants
  CONTACT_STATUS,
  CONTACT_STATUS_LABELS,
  CONTACT_STATUS_COLORS
};

export default contactApi;