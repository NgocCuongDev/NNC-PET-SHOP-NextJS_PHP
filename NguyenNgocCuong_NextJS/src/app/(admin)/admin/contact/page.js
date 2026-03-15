// src/app/(admin)/admin/contact/page.js
'use client';

import { useState, useEffect, useCallback } from 'react';
import {
  MagnifyingGlassIcon,
  EnvelopeIcon,
  PhoneIcon,
  UserIcon,
  CalendarIcon,
  ChatBubbleLeftRightIcon,
  TrashIcon,
  EyeIcon,
  CheckCircleIcon,
  ClockIcon,
  ExclamationTriangleIcon,
  XMarkIcon,
  ArrowPathIcon,
  DocumentChartBarIcon,
  FunnelIcon,
  Squares2X2Icon,
  ListBulletIcon,
  ArchiveBoxXMarkIcon
} from '@heroicons/react/24/outline';
import contactApi from '../../api/apiContact';
import { useRouter, usePathname } from 'next/navigation';

// Status constants từ API service của bạn
const { CONTACT_STATUS, CONTACT_STATUS_LABELS } = contactApi;

export default function ContactManager() {
  const [contacts, setContacts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [pagination, setPagination] = useState({
    current_page: 1,
    last_page: 1,
    per_page: 10,
    total: 0
  });
  const [selectedContacts, setSelectedContacts] = useState([]);
  const [viewMode, setViewMode] = useState('list');
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    replied: 0,
    resolved: 0,
    spam: 0
  });
  const [showFilters, setShowFilters] = useState(false);
    const router = useRouter();
    const pathname = usePathname();

  // Fetch contacts với useCallback để tránh re-render
  const fetchContacts = useCallback(async (page = 1) => {
    try {
      setLoading(true);
      
      const params = {
        page,
        per_page: 10, // Fixed per_page theo API response của bạn
        search: searchTerm || undefined,
        status: selectedStatus !== 'all' ? selectedStatus : undefined
      };

      console.log('🚀 Fetching contacts with params:', params);

      const response = await contactApi.getContacts(params);
      console.log('✅ API Response:', response);

      setContacts(response.data || []);
      setPagination({
        current_page: response.current_page || 1,
        last_page: response.last_page || 1,
        per_page: response.per_page || 10,
        total: response.total || 0
      });

    } catch (error) {
      console.error('❌ Error fetching contacts:', error);
      setContacts([]);
    } finally {
      setLoading(false);
    }
  }, [searchTerm, selectedStatus]);

  // Calculate stats từ current data
  const calculateStats = useCallback(() => {
    // Trong thực tế, bạn nên gọi API stats riêng
    // const statsResponse = await contactApi.getContactStats();
    const allContacts = contacts; // Tạm tính từ data hiện tại
    
    return {
      total: pagination.total || 0,
      pending: allContacts.filter(c => c.status === CONTACT_STATUS.PENDING).length,
      replied: allContacts.filter(c => c.status === CONTACT_STATUS.REPLIED).length,
      resolved: allContacts.filter(c => c.status === CONTACT_STATUS.RESOLVED).length,
      spam: allContacts.filter(c => c.status === CONTACT_STATUS.SPAM).length
    };
  }, [contacts, pagination.total]);

  // Update stats khi contacts thay đổi
  useEffect(() => {
    const newStats = calculateStats();
    setStats(newStats);
  }, [calculateStats]);

  // Fetch data khi component mount hoặc filters thay đổi
  useEffect(() => {
    fetchContacts(1);
  }, [fetchContacts]);

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => {
      fetchContacts(1);
    }, 800);
    return () => clearTimeout(timer);
  }, [searchTerm, fetchContacts]);

  // Handlers
  const handleStatusFilter = (status) => {
    setSelectedStatus(status);
    setSelectedContacts([]);
  };

  const handleClearFilters = () => {
    setSearchTerm('');
    setSelectedStatus('all');
    setSelectedContacts([]);
  };

  const toggleSelectContact = (id) => {
    setSelectedContacts(prev =>
      prev.includes(id)
        ? prev.filter(contactId => contactId !== id)
        : [...prev, id]
    );
  };

  const toggleSelectAll = () => {
    setSelectedContacts(
      selectedContacts.length === contacts.length
        ? []
        : contacts.map(contact => contact.id)
    );
  };

  // Action handlers
  const handleDelete = async (id) => {
    if (!confirm('Bạn có chắc muốn xóa liên hệ này?')) return;
    
    try {
      await contactApi.deleteContact(id);
      await fetchContacts(pagination.current_page);
    } catch (error) {
      console.error('❌ Error deleting contact:', error);
      alert('Lỗi khi xóa liên hệ');
    }
  };

  const handleBulkDelete = async () => {
    if (selectedContacts.length === 0) return;
    
    if (!confirm(`Xóa ${selectedContacts.length} liên hệ đã chọn?`)) return;
    
    try {
      await contactApi.bulkDeleteContacts(selectedContacts);
      setSelectedContacts([]);
      await fetchContacts(pagination.current_page);
    } catch (error) {
      console.error('❌ Error bulk deleting:', error);
      alert('Lỗi khi xóa hàng loạt');
    }
  };

  const handleReply = async (contact) => {
    const replyContent = prompt(`Phản hồi cho ${contact.name}:`, '');
    if (!replyContent) return;
    
    try {
      await contactApi.replyContact(contact.id, replyContent);
      await fetchContacts(pagination.current_page);
      alert('Đã gửi phản hồi thành công!');
    } catch (error) {
      console.error('❌ Error replying:', error);
      alert('Lỗi khi gửi phản hồi');
    }
  };

  const handleViewDetail = async (contact) => {
    try {
      const detail = await contactApi.getContactDetail(contact.id);
      alert(`Chi tiết liên hệ:\n\nTên: ${contact.name}\nEmail: ${contact.email}\nĐiện thoại: ${contact.phone}\nTrạng thái: ${CONTACT_STATUS_LABELS[contact.status]}\nNội dung: ${contact.content}`);
    } catch (error) {
      // Fallback to basic info
      alert(`Chi tiết liên hệ:\n\nTên: ${contact.name}\nEmail: ${contact.email}\nĐiện thoại: ${contact.phone}\nTrạng thái: ${CONTACT_STATUS_LABELS[contact.status]}\nNội dung: ${contact.content}`);
    }
  };

  // Status Badge Component
  const StatusBadge = ({ status }) => {
    const configs = {
      [CONTACT_STATUS.PENDING]: {
        label: CONTACT_STATUS_LABELS[CONTACT_STATUS.PENDING],
        class: 'bg-amber-50 text-amber-800 border-amber-200',
        icon: ClockIcon
      },
      [CONTACT_STATUS.REPLIED]: {
        label: CONTACT_STATUS_LABELS[CONTACT_STATUS.REPLIED],
        class: 'bg-blue-50 text-blue-800 border-blue-200',
        icon: CheckCircleIcon
      },
      [CONTACT_STATUS.RESOLVED]: {
        label: CONTACT_STATUS_LABELS[CONTACT_STATUS.RESOLVED],
        class: 'bg-emerald-50 text-emerald-800 border-emerald-200',
        icon: CheckCircleIcon
      },
      [CONTACT_STATUS.SPAM]: {
        label: CONTACT_STATUS_LABELS[CONTACT_STATUS.SPAM],
        class: 'bg-rose-50 text-rose-800 border-rose-200',
        icon: ExclamationTriangleIcon
      }
    };

    const config = configs[status] || configs[CONTACT_STATUS.PENDING];
    const Icon = config.icon;

    return (
      <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium border ${config.class}`}>
        <Icon className="w-3 h-3 mr-1.5" />
        {config.label}
      </span>
    );
  };

  // Utility functions
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const truncateText = (text, length = 100) => {
    return text?.length > length ? `${text.substring(0, length)}...` : text;
  };

  const hasActiveFilters = searchTerm || selectedStatus !== 'all';

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/20 p-6">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Header Section */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-gradient-to-br from-blue-600 to-purple-600 rounded-2xl shadow-lg">
                <EnvelopeIcon className="w-8 h-8 text-white" />
              </div>
              <div>
                <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 bg-clip-text text-transparent">
                  Quản Lý Liên Hệ
                </h1>
                <p className="text-lg text-slate-600 mt-1">
                  Quản lý và phản hồi các liên hệ từ khách hàng
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <div className="flex bg-white rounded-xl border border-slate-200 shadow-sm p-1.5">
              <button
                onClick={() => setViewMode('list')}
                className={`p-2.5 rounded-lg transition-all duration-200 ${
                  viewMode === 'list'
                    ? 'bg-blue-100 text-blue-600 shadow-sm'
                    : 'text-slate-500 hover:text-slate-700 hover:bg-slate-50'
                }`}
              >
                <ListBulletIcon className="w-5 h-5" />
              </button>
              <button
                onClick={() => setViewMode('grid')}
                className={`p-2.5 rounded-lg transition-all duration-200 ${
                  viewMode === 'grid'
                    ? 'bg-blue-100 text-blue-600 shadow-sm'
                    : 'text-slate-500 hover:text-slate-700 hover:bg-slate-50'
                }`}
              >
                <Squares2X2Icon className="w-5 h-5" />
              </button>
            </div>

            <button
              onClick={() => fetchContacts(1)}
              disabled={loading}
              className="inline-flex items-center px-6 py-3 bg-white border border-slate-200 rounded-xl shadow-sm text-sm font-medium text-slate-700 hover:bg-slate-50 hover:shadow-md transition-all duration-200 disabled:opacity-50"
            >
              <ArrowPathIcon className={`w-4 h-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
              {loading ? 'Đang tải...' : 'Làm mới'}
            </button>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            { label: 'Tổng Liên Hệ', value: stats.total, color: 'blue', icon: EnvelopeIcon },
            { label: 'Chờ Xử Lý', value: stats.pending, color: 'amber', icon: ClockIcon },
            { label: 'Đã Phản Hồi', value: stats.replied, color: 'emerald', icon: CheckCircleIcon },
            { label: 'Đã Giải Quyết', value: stats.resolved, color: 'purple', icon: ArchiveBoxXMarkIcon },
          ].map((stat, index) => (
            <div key={index} className="bg-white/80 backdrop-blur-sm rounded-2xl border border-slate-200/60 p-6 shadow-sm hover:shadow-md transition-all duration-300">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-600">{stat.label}</p>
                  <p className="text-3xl font-bold text-slate-900 mt-2">{stat.value}</p>
                </div>
                <div className={`p-3 bg-${stat.color}-100 rounded-xl`}>
                  <stat.icon className={`w-6 h-6 text-${stat.color}-600`} />
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Filters Section */}
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl border border-slate-200/60 p-6 shadow-sm">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            
            {/* Search Box */}
            <div className="flex-1 max-w-lg">
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <MagnifyingGlassIcon className="h-5 w-5 text-slate-400" />
                </div>
                <input
                  type="text"
                  placeholder="Tìm kiếm theo tên, email, nội dung..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="block w-full pl-10 pr-12 py-3.5 border border-slate-300 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 placeholder-slate-400"
                />
                {searchTerm && (
                  <button
                    onClick={() => setSearchTerm('')}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center"
                  >
                    <XMarkIcon className="h-5 w-5 text-slate-400 hover:text-slate-600 transition-colors" />
                  </button>
                )}
              </div>
            </div>

            {/* Status Filters */}
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => handleStatusFilter('all')}
                className={`px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
                  selectedStatus === 'all'
                    ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg shadow-blue-500/25'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200 hover:shadow-sm'
                }`}
              >
                Tất Cả
              </button>
              {Object.entries(CONTACT_STATUS_LABELS).map(([status, label]) => (
                <button
                  key={status}
                  onClick={() => handleStatusFilter(Number(status))}
                  className={`px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
                    selectedStatus === Number(status)
                      ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg shadow-blue-500/25'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200 hover:shadow-sm'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* Active Filters Indicator */}
          {hasActiveFilters && (
            <div className="flex items-center justify-between mt-4 pt-4 border-t border-slate-200">
              <div className="flex items-center gap-2 text-sm text-slate-600">
                <FunnelIcon className="w-4 h-4" />
                <span>Bộ lọc đang hoạt động</span>
              </div>
              <button
                onClick={handleClearFilters}
                className="text-sm text-blue-600 hover:text-blue-700 font-medium transition-colors"
              >
                Xóa bộ lọc
              </button>
            </div>
          )}
        </div>

        {/* Bulk Actions */}
        {selectedContacts.length > 0 && (
          <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-2xl p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <CheckCircleIcon className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <p className="font-medium text-blue-900">Đã chọn {selectedContacts.length} liên hệ</p>
                  <p className="text-sm text-blue-700">Chọn hành động để thực hiện</p>
                </div>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={handleBulkDelete}
                  className="inline-flex items-center px-4 py-2 bg-rose-600 text-white rounded-xl text-sm font-medium hover:bg-rose-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-rose-500 transition-all duration-200 shadow-sm hover:shadow-md"
                >
                  <TrashIcon className="w-4 h-4 mr-2" />
                  Xóa Đã Chọn
                </button>
                <button
                  onClick={() => setSelectedContacts([])}
                  className="inline-flex items-center px-4 py-2 bg-slate-200 text-slate-700 rounded-xl text-sm font-medium hover:bg-slate-300 transition-all duration-200"
                >
                  <XMarkIcon className="w-4 h-4 mr-2" />
                  Bỏ Chọn
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Content Area */}
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl border border-slate-200/60 shadow-sm overflow-hidden">
          
          {/* Loading State */}
          {loading && (
            <div className="flex flex-col items-center justify-center py-16">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mb-4"></div>
              <p className="text-slate-600">Đang tải dữ liệu...</p>
            </div>
          )}

          {/* Empty State */}
          {!loading && contacts.length === 0 && (
            <div className="text-center py-16">
              <div className="w-24 h-24 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <EnvelopeIcon className="w-12 h-12 text-slate-400" />
              </div>
              <h3 className="text-lg font-semibold text-slate-900 mb-2">
                {hasActiveFilters ? 'Không tìm thấy liên hệ' : 'Chưa có liên hệ nào'}
              </h3>
              <p className="text-slate-600 mb-6 max-w-sm mx-auto">
                {hasActiveFilters 
                  ? 'Thử điều chỉnh bộ lọc tìm kiếm của bạn để xem nhiều kết quả hơn.'
                  : 'Tất cả các liên hệ từ khách hàng sẽ được hiển thị tại đây.'
                }
              </p>
              {hasActiveFilters && (
                <button
                  onClick={handleClearFilters}
                  className="inline-flex items-center px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl font-medium hover:shadow-lg transition-all duration-200"
                >
                  <XMarkIcon className="w-4 h-4 mr-2" />
                  Xóa Bộ Lọc
                </button>
              )}
            </div>
          )}

          {/* Contacts List */}
          {!loading && contacts.length > 0 && viewMode === 'list' && (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-slate-50/80 border-b border-slate-200">
                  <tr>
                    <th className="w-12 px-6 py-4 text-left">
                      <input
                        type="checkbox"
                        className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                        checked={selectedContacts.length === contacts.length}
                        onChange={toggleSelectAll}
                      />
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-slate-700 uppercase tracking-wider">
                      Thông Tin
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-slate-700 uppercase tracking-wider">
                      Nội Dung
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-slate-700 uppercase tracking-wider">
                      Trạng Thái
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-slate-700 uppercase tracking-wider">
                      Thời Gian
                    </th>
                    <th className="px-6 py-4 text-right text-xs font-semibold text-slate-700 uppercase tracking-wider">
                      Thao Tác
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/60">
                  {contacts.map((contact) => (
                    <tr 
                      key={contact.id} 
                      className="hover:bg-slate-50/50 transition-colors duration-150 group"
                    >
                      <td className="px-6 py-4">
                        <input
                          type="checkbox"
                          className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                          checked={selectedContacts.includes(contact.id)}
                          onChange={() => toggleSelectContact(contact.id)}
                        />
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center space-x-4">
                          <div className="flex-shrink-0 w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center shadow-sm">
                            <UserIcon className="w-6 h-6 text-white" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="text-sm font-semibold text-slate-900 truncate">
                              {contact.name}
                            </p>
                            <div className="flex items-center mt-1 text-sm text-slate-600">
                              <EnvelopeIcon className="w-4 h-4 mr-2 flex-shrink-0" />
                              <span className="truncate">{contact.email}</span>
                            </div>
                            <div className="flex items-center mt-1 text-sm text-slate-600">
                              <PhoneIcon className="w-4 h-4 mr-2 flex-shrink-0" />
                              <span>{contact.phone}</span>
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <p className="text-sm text-slate-700 line-clamp-2 max-w-md">
                          {contact.content}
                        </p>
                      </td>
                      <td className="px-6 py-4">
                        <StatusBadge status={contact.status} />
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600">
                        <div className="flex items-center">
                          <CalendarIcon className="w-4 h-4 mr-2 text-slate-400" />
                          {formatDate(contact.created_at)}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center justify-end space-x-1 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                          <button
                            onClick={() => router.push(`${pathname}/reply/${contact.id} `)}
                            className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors duration-200"
                            title="Phản hồi"
                          >
                            <ChatBubbleLeftRightIcon className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleViewDetail(contact)}
                            className="p-2 text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors duration-200"
                            title="Xem chi tiết"
                          >
                            <EyeIcon className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(contact.id)}
                            className="p-2 text-rose-600 hover:bg-rose-50 rounded-lg transition-colors duration-200"
                            title="Xóa"
                          >
                            <TrashIcon className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Grid View */}
          {!loading && contacts.length > 0 && viewMode === 'grid' && (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 p-6">
              {contacts.map((contact) => (
                <div
                  key={contact.id}
                  className="bg-white border-2 border-slate-200/60 rounded-2xl p-6 hover:shadow-lg hover:border-slate-300/60 transition-all duration-300 group"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center space-x-3">
                      <input
                        type="checkbox"
                        className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                        checked={selectedContacts.includes(contact.id)}
                        onChange={() => toggleSelectContact(contact.id)}
                      />
                      <div className="w-14 h-14 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center shadow-sm">
                        <UserIcon className="w-6 h-6 text-white" />
                      </div>
                    </div>
                    <StatusBadge status={contact.status} />
                  </div>

                  <h3 className="font-semibold text-slate-900 text-lg mb-2 truncate">
                    {contact.name}
                  </h3>

                  <div className="space-y-3 mb-4">
                    <div className="flex items-center text-sm text-slate-600">
                      <EnvelopeIcon className="w-4 h-4 mr-3 text-slate-400" />
                      <span className="truncate">{contact.email}</span>
                    </div>
                    <div className="flex items-center text-sm text-slate-600">
                      <PhoneIcon className="w-4 h-4 mr-3 text-slate-400" />
                      <span>{contact.phone}</span>
                    </div>
                    <div className="flex items-center text-sm text-slate-600">
                      <CalendarIcon className="w-4 h-4 mr-3 text-slate-400" />
                      <span>{formatDate(contact.created_at)}</span>
                    </div>
                  </div>

                  <div className="mb-4">
                    <p className="text-sm text-slate-700 line-clamp-3 leading-relaxed">
                      {contact.content}
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-4 border-t border-slate-200/60">
                    <div className="text-xs text-slate-500">
                      ID: {contact.id}
                    </div>
                    <div className="flex space-x-1 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                      <button
                        onClick={() => handleReply(contact)}
                        className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors duration-200"
                        title="Phản hồi"
                      >
                        <ChatBubbleLeftRightIcon className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleViewDetail(contact)}
                        className="p-2 text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors duration-200"
                        title="Xem chi tiết"
                      >
                        <EyeIcon className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(contact.id)}
                        className="p-2 text-rose-600 hover:bg-rose-50 rounded-lg transition-colors duration-200"
                        title="Xóa"
                      >
                        <TrashIcon className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Pagination */}
          {!loading && contacts.length > 0 && (
            <div className="bg-slate-50/80 border-t border-slate-200/60 px-6 py-4">
              <div className="flex items-center justify-between">
                <div className="text-sm text-slate-600">
                  Hiển thị <span className="font-semibold">{pagination.from || 1}</span> đến{' '}
                  <span className="font-semibold">{pagination.to || contacts.length}</span> trong{' '}
                  <span className="font-semibold">{pagination.total}</span> kết quả
                </div>
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => fetchContacts(pagination.current_page - 1)}
                    disabled={!pagination.prev_page_url}
                    className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-xl hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
                  >
                    Trước
                  </button>
                  <span className="px-4 py-2 text-sm font-medium text-slate-700">
                    Trang {pagination.current_page} / {pagination.last_page}
                  </span>
                  <button
                    onClick={() => fetchContacts(pagination.current_page + 1)}
                    disabled={!pagination.next_page_url}
                    className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-xl hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
                  >
                    Sau
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}