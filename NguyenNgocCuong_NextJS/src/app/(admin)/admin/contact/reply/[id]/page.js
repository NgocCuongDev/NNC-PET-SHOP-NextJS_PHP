// src/app/(admin)/admin/contact/reply/[id]/page.js
'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import {
  ArrowLeftIcon,
  PaperAirplaneIcon,
  UserCircleIcon,
  CalendarIcon,
  EnvelopeIcon,
  PhoneIcon,
  ClockIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon,
  DocumentTextIcon,
  ChatBubbleLeftRightIcon,
  EyeIcon,
  EyeSlashIcon,
  ArrowPathIcon
} from '@heroicons/react/24/outline';
import contactApi from '../../../../api/apiContact';

const { CONTACT_STATUS, CONTACT_STATUS_LABELS } = contactApi;

export default function ContactReplyPage() {
  const params = useParams();
  const router = useRouter();
  const contactId = params.id;

  const [contact, setContact] = useState(null);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [replyContent, setReplyContent] = useState('');
  const [conversation, setConversation] = useState([]);
  const [activeTab, setActiveTab] = useState('reply');
  const [error, setError] = useState(null);
  const [isOriginalVisible, setIsOriginalVisible] = useState(true);

  // Fetch contact details và conversation history
  const fetchContactData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      console.log(`🔄 Fetching contact data for ID: ${contactId}`);
      const contactDetail = await contactApi.getContactDetail(contactId);
      console.log('📞 Contact detail response:', contactDetail);
      
      // Xử lý response từ API - lấy data từ response
      const contactData = contactDetail.data || contactDetail;
      
      if (!contactData) {
        throw new Error('Không tìm thấy dữ liệu liên hệ');
      }
      
      console.log('✅ Contact data loaded:', {
        id: contactData.id,
        name: contactData.name,
        phone: contactData.phone,
        user_id: contactData.user_id,
        replies_count: contactData.replies ? contactData.replies.length : 0
      });
      
      setContact(contactData);

      // Tạo conversation từ contact data và replies
      const conversationData = [];
      
      // Thêm tin nhắn gốc từ khách hàng
      if (contactData.content) {
        conversationData.push({
          id: contactData.id,
          type: 'incoming',
          content: contactData.content,
          created_at: contactData.created_at,
          sender: 'customer',
          isOriginal: true,
          avatar: '👤'
        });
      }

      // Thêm các phản hồi (nếu có)
      if (contactData.replies && Array.isArray(contactData.replies)) {
        contactData.replies.forEach((reply, index) => {
          conversationData.push({
            id: reply.id || `reply-${index}`,
            type: 'outgoing',
            content: reply.content,
            created_at: reply.created_at,
            sender: 'admin',
            replyId: reply.id,
            avatar: '🤖'
          });
        });
      }

      // Sắp xếp theo thời gian
      conversationData.sort((a, b) => new Date(a.created_at) - new Date(b.created_at));
      setConversation(conversationData);

    } catch (error) {
      console.error('❌ Error fetching contact data:', error);
      setError(error.response?.data?.message || error.message || 'Lỗi khi tải dữ liệu liên hệ');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (contactId) {
      fetchContactData();
    }
  }, [contactId]);

  // Handle send reply
  const handleSendReply = async () => {
    if (!replyContent.trim()) {
      alert('Vui lòng nhập nội dung phản hồi');
      return;
    }

    try {
      setSending(true);
      
      console.log(`📤 Sending reply to contact ${contactId}:`, { 
        content: replyContent,
        contactId: contactId 
      });
      
      const response = await contactApi.replyContact(contactId, replyContent);
      console.log('✅ Reply response:', response);
      
      if (response.success) {
        // Add new message to conversation
        const newMessage = {
          id: `temp-${Date.now()}`,
          type: 'outgoing',
          content: replyContent,
          created_at: new Date().toISOString(),
          sender: 'admin',
          isNew: true,
          avatar: '🤖'
        };
        
        setConversation(prev => [...prev, newMessage]);
        setReplyContent('');
        
        // Update contact status
        setContact(prev => ({
          ...prev,
          status: CONTACT_STATUS.REPLIED
        }));

        // Refresh data to get actual reply ID từ server
        setTimeout(() => {
          fetchContactData();
        }, 1000);

        alert('✅ Phản hồi đã được gửi thành công!');
      } else {
        throw new Error(response.message || 'Lỗi khi gửi phản hồi');
      }
      
    } catch (error) {
      console.error('❌ Error sending reply:', error);
      const errorMessage = error.response?.data?.message || error.message || 'Lỗi không xác định';
      alert(`Lỗi khi gửi phản hồi: ${errorMessage}`);
    } finally {
      setSending(false);
    }
  };

  // Handle Enter key to send (Ctrl + Enter)
  const handleKeyDown = (e) => {
    if (e.ctrlKey && e.key === 'Enter') {
      handleSendReply();
    }
  };

  // Update contact status
  const handleUpdateStatus = async (newStatus) => {
    try {
      console.log(`🔄 Updating contact status to: ${newStatus}`);
      const response = await contactApi.updateContactStatus(contactId, newStatus);
      
      if (response.success) {
        setContact(prev => ({
          ...prev,
          status: newStatus
        }));
        alert(`✅ Đã cập nhật trạng thái thành: ${CONTACT_STATUS_LABELS[newStatus]}`);
      }
    } catch (error) {
      console.error('❌ Error updating status:', error);
      alert('Lỗi khi cập nhật trạng thái: ' + (error.response?.data?.message || error.message));
    }
  };

  // Status Badge Component với thiết kế cao cấp
  const StatusBadge = ({ status }) => {
    const configs = {
      [CONTACT_STATUS.PENDING]: {
        label: CONTACT_STATUS_LABELS[CONTACT_STATUS.PENDING],
        class: 'bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-lg shadow-amber-500/25',
        icon: ClockIcon,
        glow: 'shadow-amber-500/20'
      },
      [CONTACT_STATUS.REPLIED]: {
        label: CONTACT_STATUS_LABELS[CONTACT_STATUS.REPLIED],
        class: 'bg-gradient-to-r from-blue-500 to-cyan-500 text-white shadow-lg shadow-blue-500/25',
        icon: CheckCircleIcon,
        glow: 'shadow-blue-500/20'
      },
      [CONTACT_STATUS.RESOLVED]: {
        label: CONTACT_STATUS_LABELS[CONTACT_STATUS.RESOLVED],
        class: 'bg-gradient-to-r from-emerald-500 to-green-500 text-white shadow-lg shadow-emerald-500/25',
        icon: CheckCircleIcon,
        glow: 'shadow-emerald-500/20'
      },
      [CONTACT_STATUS.SPAM]: {
        label: CONTACT_STATUS_LABELS[CONTACT_STATUS.SPAM],
        class: 'bg-gradient-to-r from-rose-500 to-pink-500 text-white shadow-lg shadow-rose-500/25',
        icon: ExclamationTriangleIcon,
        glow: 'shadow-rose-500/20'
      }
    };

    const config = configs[status] || configs[CONTACT_STATUS.PENDING];
    const Icon = config.icon;

    return (
      <div className={`relative group`}>
        <div className={`absolute inset-0 bg-gradient-to-r rounded-full blur opacity-75 group-hover:opacity-100 transition duration-1000 ${config.glow}`}></div>
        <span className={`relative inline-flex items-center px-4 py-2.5 rounded-full text-sm font-semibold backdrop-blur-sm border-0 ${config.class}`}>
          <Icon className="w-4 h-4 mr-2" />
          {config.label}
        </span>
      </div>
    );
  };

  // Format date với style sang trọng
  const formatDate = (dateString) => {
    try {
      return new Date(dateString).toLocaleDateString('vi-VN', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch (error) {
      return dateString;
    }
  };

  // Format time only
  const formatTime = (dateString) => {
    try {
      return new Date(dateString).toLocaleTimeString('vi-VN', {
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch (error) {
      return dateString;
    }
  };

  // Loading component với animation đẹp
  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/20 flex items-center justify-center">
        <div className="text-center">
          <div className="relative">
            <div className="w-20 h-20 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full animate-pulse mx-auto mb-4"></div>
            <div className="absolute inset-0 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin mx-auto"></div>
          </div>
          <p className="text-slate-600 text-lg font-medium mt-4">Đang tải thông tin liên hệ...</p>
          <p className="text-slate-400 text-sm mt-2">Vui lòng chờ trong giây lát</p>
        </div>
      </div>
    );
  }

  // Error state với design cao cấp
  if (error || !contact) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-rose-50/20 to-pink-50/10 flex items-center justify-center p-4">
        <div className="text-center max-w-md">
          <div className="relative mb-6">
            <div className="w-24 h-24 bg-gradient-to-br from-rose-100 to-pink-200 rounded-3xl mx-auto flex items-center justify-center shadow-lg">
              <ExclamationTriangleIcon className="w-12 h-12 text-rose-500" />
            </div>
            <div className="absolute -top-2 -right-2 w-8 h-8 bg-rose-500 rounded-full flex items-center justify-center">
              <span className="text-white text-sm font-bold">!</span>
            </div>
          </div>
          
          <h2 className="text-2xl font-bold bg-gradient-to-r from-rose-600 to-pink-600 bg-clip-text text-transparent mb-3">
            {error ? 'Lỗi tải dữ liệu' : 'Không tìm thấy liên hệ'}
          </h2>
          <p className="text-slate-600 mb-8 leading-relaxed">
            {error || 'Liên hệ bạn đang tìm kiếm không tồn tại hoặc đã bị xóa.'}
          </p>
          
          <div className="flex gap-3 justify-center">
            <button
              onClick={() => router.push('/admin/contact')}
              className="inline-flex items-center px-6 py-3 bg-gradient-to-r from-slate-600 to-slate-700 text-white rounded-2xl font-semibold hover:shadow-lg transition-all duration-300 hover:scale-105"
            >
              <ArrowLeftIcon className="w-4 h-4 mr-2" />
              Quay lại danh sách
            </button>
            {error && (
              <button
                onClick={fetchContactData}
                className="inline-flex items-center px-6 py-3 bg-gradient-to-r from-blue-500 to-cyan-500 text-white rounded-2xl font-semibold hover:shadow-lg transition-all duration-300 hover:scale-105"
              >
                <ArrowPathIcon className="w-4 h-4 mr-2" />
                Thử lại
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/20 to-indigo-50/10">
      {/* Enhanced Header với glass morphism */}
      <div className="border-b border-white/20 bg-white/10 backdrop-blur-xl supports-backdrop-blur:bg-white/60 sticky top-0 z-50 shadow-sm shadow-blue-500/5">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <button
                onClick={() => router.push('/admin/contact')}
                className="group p-3 hover:bg-white/50 rounded-2xl transition-all duration-300 hover:shadow-lg border border-white/20"
                title="Quay lại danh sách liên hệ"
              >
                <ArrowLeftIcon className="w-5 h-5 text-slate-600 group-hover:text-slate-800 transition-colors" />
              </button>
              <div>
                <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 bg-clip-text text-transparent">
                  Phản Hồi Liên Hệ
                </h1>
                <p className="text-slate-500 text-sm">Quản lý và phản hồi liên hệ từ khách hàng</p>
              </div>
            </div>
            
            <div className="flex items-center gap-4">
              <StatusBadge status={contact.status} />
              <button
                onClick={fetchContactData}
                className="group p-3 hover:bg-white/50 rounded-2xl transition-all duration-300 hover:shadow-lg border border-white/20"
                title="Làm mới dữ liệu"
              >
                <ArrowPathIcon className="w-5 h-5 text-slate-600 group-hover:text-slate-800 group-hover:rotate-180 transition-all duration-500" />
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-6">
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
          
          {/* Left Column - Enhanced Contact Info */}
          <div className="xl:col-span-1 space-y-6">
            
            {/* Contact Card với gradient background */}
            <div className="bg-gradient-to-br from-white to-blue-50/30 rounded-3xl border border-blue-100/50 shadow-xl shadow-blue-500/5 p-6 backdrop-blur-sm">
              <div className="flex items-center space-x-4 mb-6">
                <div className="relative">
                  <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center shadow-lg shadow-blue-500/25">
                    <UserCircleIcon className="w-8 h-8 text-white" />
                  </div>
                  <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-green-400 rounded-full border-2 border-white shadow-sm"></div>
                </div>
                <div className="flex-1 min-w-0">
                  <h2 className="text-xl font-bold text-slate-900 truncate">{contact.name}</h2>
                  <p className="text-slate-500 text-sm">Khách hàng</p>
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center p-3 rounded-xl bg-white/50 border border-white/50">
                  <EnvelopeIcon className="w-5 h-5 text-blue-500 mr-3 flex-shrink-0" />
                  <span className="truncate text-slate-700 font-medium" title={contact.email}>{contact.email}</span>
                </div>
                
                <div className="flex items-center p-3 rounded-xl bg-white/50 border border-white/50">
                  <PhoneIcon className="w-5 h-5 text-blue-500 mr-3 flex-shrink-0" />
                  <span className={`font-medium ${!contact.phone ? 'text-slate-400 italic' : 'text-slate-700'}`}>
                    {contact.phone || 'Chưa có số điện thoại'}
                  </span>
                </div>
                
                <div className="flex items-center p-3 rounded-xl bg-white/50 border border-white/50">
                  <CalendarIcon className="w-5 h-5 text-blue-500 mr-3 flex-shrink-0" />
                  <span className="text-slate-700 font-medium">{formatDate(contact.created_at)}</span>
                </div>
              </div>

              <div className="mt-6 pt-6 border-t border-blue-100/50">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-500">ID Liên hệ:</span>
                  <span className="font-mono text-slate-900 bg-slate-100 px-2 py-1 rounded-lg">#{contact.id}</span>
                </div>
              </div>
            </div>

            {/* Quick Actions với hover effects */}
            <div className="bg-gradient-to-br from-white to-slate-50/30 rounded-3xl border border-slate-100/50 shadow-xl shadow-slate-500/5 p-6 backdrop-blur-sm">
              <h3 className="font-semibold text-slate-900 mb-4 flex items-center">
                <span className="w-2 h-2 bg-blue-500 rounded-full mr-2"></span>
                Thao tác nhanh
              </h3>
              <div className="space-y-3">
                <button
                  onClick={() => setActiveTab('reply')}
                  className={`w-full flex items-center px-4 py-4 rounded-2xl text-left transition-all duration-300 group ${
                    activeTab === 'reply' 
                      ? 'bg-gradient-to-r from-blue-500 to-cyan-500 text-white shadow-lg shadow-blue-500/25 transform scale-105' 
                      : 'text-slate-700 hover:bg-white/50 hover:shadow-lg border border-transparent hover:border-white/50'
                  }`}
                >
                  <ChatBubbleLeftRightIcon className={`w-5 h-5 mr-3 transition-colors ${
                    activeTab === 'reply' ? 'text-white' : 'text-blue-500 group-hover:text-blue-600'
                  }`} />
                  <span className="font-medium">Viết phản hồi</span>
                </button>
                
                <button
                  onClick={() => setActiveTab('history')}
                  className={`w-full flex items-center px-4 py-4 rounded-2xl text-left transition-all duration-300 group ${
                    activeTab === 'history' 
                      ? 'bg-gradient-to-r from-blue-500 to-cyan-500 text-white shadow-lg shadow-blue-500/25 transform scale-105' 
                      : 'text-slate-700 hover:bg-white/50 hover:shadow-lg border border-transparent hover:border-white/50'
                  }`}
                >
                  <DocumentTextIcon className={`w-5 h-5 mr-3 transition-colors ${
                    activeTab === 'history' ? 'text-white' : 'text-blue-500 group-hover:text-blue-600'
                  }`} />
                  <span className="font-medium">Lịch sử hội thoại</span>
                </button>
              </div>

              {/* Status Actions */}
              <div className="mt-6 pt-6 border-t border-slate-200/50">
                <h4 className="font-medium text-slate-900 mb-3">Thay đổi trạng thái</h4>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => handleUpdateStatus(CONTACT_STATUS.PENDING)}
                    disabled={contact.status === CONTACT_STATUS.PENDING}
                    className="px-3 py-2 bg-amber-100 text-amber-700 rounded-xl text-sm font-medium hover:bg-amber-200 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    Chờ xử lý
                  </button>
                  <button
                    onClick={() => handleUpdateStatus(CONTACT_STATUS.REPLIED)}
                    disabled={contact.status === CONTACT_STATUS.REPLIED}
                    className="px-3 py-2 bg-blue-100 text-blue-700 rounded-xl text-sm font-medium hover:bg-blue-200 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    Đã phản hồi
                  </button>
                  <button
                    onClick={() => handleUpdateStatus(CONTACT_STATUS.RESOLVED)}
                    disabled={contact.status === CONTACT_STATUS.RESOLVED}
                    className="px-3 py-2 bg-emerald-100 text-emerald-700 rounded-xl text-sm font-medium hover:bg-emerald-200 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    Đã giải quyết
                  </button>
                  <button
                    onClick={() => handleUpdateStatus(CONTACT_STATUS.SPAM)}
                    disabled={contact.status === CONTACT_STATUS.SPAM}
                    className="px-3 py-2 bg-rose-100 text-rose-700 rounded-xl text-sm font-medium hover:bg-rose-200 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    Spam
                  </button>
                </div>
              </div>
            </div>

            {/* Contact Details với layout đẹp */}
            <div className="bg-gradient-to-br from-white to-slate-50/30 rounded-3xl border border-slate-100/50 shadow-xl shadow-slate-500/5 p-6 backdrop-blur-sm">
              <h3 className="font-semibold text-slate-900 mb-4 flex items-center">
                <span className="w-2 h-2 bg-purple-500 rounded-full mr-2"></span>
                Thông tin bổ sung
              </h3>
              <div className="space-y-4">
                <div className="flex justify-between items-center p-3 rounded-xl bg-white/50">
                  <span className="text-slate-600 text-sm">User ID</span>
                  <span className="font-mono text-slate-900 text-sm bg-slate-100 px-2 py-1 rounded-lg">
                    {contact.user_id || 'NULL'}
                  </span>
                </div>
                <div className="flex justify-between items-center p-3 rounded-xl bg-white/50">
                  <span className="text-slate-600 text-sm">Reply ID</span>
                  <span className="font-mono text-slate-900 text-sm bg-slate-100 px-2 py-1 rounded-lg">
                    {contact.reply_id || 'Gốc'}
                  </span>
                </div>
                <div className="flex justify-between items-center p-3 rounded-xl bg-white/50">
                  <span className="text-slate-600 text-sm">Người tạo</span>
                  <span className="font-medium text-slate-900 text-sm">
                    {contact.created_by || 'System'}
                  </span>
                </div>
                <div className="flex justify-between items-center p-3 rounded-xl bg-white/50">
                  <span className="text-slate-600 text-sm">Số phản hồi</span>
                  <span className="font-medium  text-sm bg-blue-100 text-blue-700 px-2 py-1 rounded-lg">
                    {conversation.filter(msg => msg.type === 'outgoing').length}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column - Enhanced Reply & Conversation */}
          <div className="xl:col-span-2 space-y-6">
            
            {/* Reply Card với design hiện đại */}
            {activeTab === 'reply' && (
              <div className="bg-gradient-to-br from-white to-blue-50/20 rounded-3xl border border-blue-100/50 shadow-xl shadow-blue-500/5 overflow-hidden">
                <div className="p-6 border-b border-blue-100/50 bg-gradient-to-r from-blue-50 to-blue-100/30">
                  <h2 className="text-xl font-bold text-slate-900 flex items-center">
                    <PaperAirplaneIcon className="w-6 h-6 text-blue-600 mr-3" />
                    Viết phản hồi
                  </h2>
                  <p className="text-slate-600 mt-1">Gửi phản hồi tới {contact.name}</p>
                </div>

                <div className="p-6">
                  <div className="mb-6">
                    <label className="text-sm font-semibold text-slate-700 mb-3 flex items-center justify-between">
                      <span>Nội dung phản hồi</span>
                      <span className="text-xs text-slate-500 font-normal bg-slate-100 px-2 py-1 rounded-full">
                        Ctrl + Enter để gửi nhanh
                      </span>
                    </label>
                    <textarea
                      value={replyContent}
                      onChange={(e) => setReplyContent(e.target.value)}
                      onKeyDown={handleKeyDown}
                      placeholder="Nhập nội dung phản hồi của bạn... Hãy viết một phản hồi chuyên nghiệp và hỗ trợ khách hàng tốt nhất."
                      rows="8"
                      className="w-full px-4 py-4 border border-slate-200 rounded-2xl focus:outline-none focus:ring-3 focus:ring-blue-500/20 focus:border-blue-500 resize-none transition-all duration-300 placeholder-slate-400 bg-white/50 backdrop-blur-sm"
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="text-sm text-slate-500">
                      <span className={replyContent.length > 800 ? 'text-amber-600 font-medium' : ''}>
                        {replyContent.length} ký tự
                      </span>
                      {replyContent.length > 1000 && (
                        <span className="text-rose-600 ml-2 font-medium">
                          ⚠️ Nội dung quá dài
                        </span>
                      )}
                    </div>
                    <button
                      onClick={handleSendReply}
                      disabled={sending || !replyContent.trim()}
                      className="group relative inline-flex items-center px-8 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-2xl font-semibold hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 hover:scale-105 disabled:hover:scale-100 overflow-hidden"
                    >
                      <div className="absolute inset-0 bg-gradient-to-r from-blue-700 to-purple-700 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                      <PaperAirplaneIcon className="w-4 h-4 mr-2 relative z-10 transform group-hover:translate-x-1 transition-transform duration-300" />
                      <span className="relative z-10">
                        {sending ? 'Đang gửi...' : 'Gửi phản hồi'}
                      </span>
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Conversation History với timeline đẹp */}
            {activeTab === 'history' && (
              <div className="bg-gradient-to-br from-white to-slate-50/20 rounded-3xl border border-slate-100/50 shadow-xl shadow-slate-500/5 overflow-hidden">
                <div className="p-6 border-b border-slate-100/50 bg-gradient-to-r from-slate-50 to-slate-100/30">
                  <h2 className="text-xl font-bold text-slate-900 flex items-center">
                    <DocumentTextIcon className="w-6 h-6 text-slate-600 mr-3" />
                    Lịch sử hội thoại
                  </h2>
                  <p className="text-slate-600 mt-1">Toàn bộ tin nhắn với {contact.name}</p>
                </div>

                <div className="p-6">
                  <div className="space-y-6">
                    {conversation && conversation.length > 0 ? (
                      conversation.map((message) => (
                        <div
                          key={message.id}
                          className={`flex ${message.type === 'outgoing' ? 'justify-end' : 'justify-start'} items-start space-x-3`}
                        >
                          {message.type === 'incoming' && (
                            <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-full flex items-center justify-center text-white text-sm font-bold shadow-lg shadow-blue-500/25 flex-shrink-0 mt-1">
                              {message.avatar}
                            </div>
                          )}
                          
                          <div
                            className={`max-w-lg rounded-2xl p-4 shadow-lg backdrop-blur-sm relative ${
                              message.type === 'outgoing'
                                ? 'bg-gradient-to-br from-blue-500 to-purple-600 text-white shadow-blue-500/25'
                                : 'bg-white text-slate-900 border border-slate-100 shadow-slate-500/10'
                            } ${message.isNew ? 'ring-2 ring-blue-400 ring-opacity-50' : ''}`}
                          >
                            {/* Message header */}
                            <div className="flex items-center justify-between mb-2">
                              <span className={`text-sm font-semibold ${
                                message.type === 'outgoing' ? 'text-blue-100' : 'text-slate-600'
                              }`}>
                                {message.type === 'outgoing' ? 'Quản trị viên' : contact.name}
                                {message.isOriginal && (
                                  <span className="text-xs ml-2 bg-slate-200 text-slate-600 px-2 py-0.5 rounded-full">
                                    Tin nhắn gốc
                                  </span>
                                )}
                              </span>
                              <span className={`text-xs ${
                                message.type === 'outgoing' ? 'text-blue-200' : 'text-slate-500'
                              }`}>
                                {formatTime(message.created_at)}
                              </span>
                            </div>
                            
                            {/* Message content */}
                            <p className="text-sm leading-relaxed whitespace-pre-wrap">
                              {message.content}
                            </p>
                            
                            {/* Message footer */}
                            <div className={`text-xs mt-2 ${
                              message.type === 'outgoing' ? 'text-blue-200' : 'text-slate-400'
                            }`}>
                              {formatDate(message.created_at)}
                            </div>
                          </div>

                          {message.type === 'outgoing' && (
                            <div className="w-8 h-8 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center text-white text-sm font-bold shadow-lg shadow-purple-500/25 flex-shrink-0 mt-1">
                              {message.avatar}
                            </div>
                          )}
                        </div>
                      ))
                    ) : (
                      <div className="text-center py-12">
                        <div className="w-20 h-20 bg-gradient-to-br from-slate-100 to-slate-200 rounded-3xl flex items-center justify-center mx-auto mb-4 shadow-inner">
                          <DocumentTextIcon className="w-8 h-8 text-slate-400" />
                        </div>
                        <p className="text-slate-500 font-medium">Chưa có lịch sử hội thoại</p>
                        <p className="text-slate-400 text-sm mt-1">Hãy bắt đầu cuộc trò chuyện với khách hàng</p>
                        <button
                          onClick={() => setActiveTab('reply')}
                          className="mt-4 text-blue-600 hover:text-blue-700 font-medium inline-flex items-center group"
                        >
                          <ChatBubbleLeftRightIcon className="w-4 h-4 mr-2 group-hover:scale-110 transition-transform" />
                          Viết phản hồi đầu tiên
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Original Message với toggle */}
            <div className="bg-gradient-to-br from-white to-amber-50/20 rounded-3xl border border-amber-100/50 shadow-xl shadow-amber-500/5 overflow-hidden">
              <div className="p-4 border-b border-amber-100/50 bg-gradient-to-r from-amber-50 to-amber-100/30 flex items-center justify-between">
                <h3 className="font-semibold text-slate-900 flex items-center">
                  <DocumentTextIcon className="w-5 h-5 text-amber-600 mr-2" />
                  Tin nhắn gốc từ khách hàng
                </h3>
                <button
                  onClick={() => setIsOriginalVisible(!isOriginalVisible)}
                  className="p-2 hover:bg-amber-100/50 rounded-xl transition-colors duration-200"
                  title={isOriginalVisible ? 'Ẩn tin nhắn gốc' : 'Hiện tin nhắn gốc'}
                >
                  {isOriginalVisible ? (
                    <EyeSlashIcon className="w-4 h-4 text-amber-600" />
                  ) : (
                    <EyeIcon className="w-4 h-4 text-amber-600" />
                  )}
                </button>
              </div>
              
              {isOriginalVisible && (
                <div className="p-6">
                  <div className="bg-amber-50/50 rounded-2xl p-4 border border-amber-100 backdrop-blur-sm">
                    <p className="text-slate-700 leading-relaxed whitespace-pre-wrap text-sm">
                      {contact.content}
                    </p>
                    <div className="mt-3 pt-3 border-t border-amber-200 text-xs text-amber-600 font-medium">
                      📅 Gửi lúc: {formatDate(contact.created_at)}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}