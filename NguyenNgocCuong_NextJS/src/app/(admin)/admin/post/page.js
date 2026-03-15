"use client";

import { useState, useEffect, useMemo } from "react";
import {
  getPosts,
  createPost,
  updatePost,
  deletePost,
} from "../../api/apiPost";
import { getTopics } from "../../api/apiTopic";
import { IMAGE_URL } from "../../../config";
import { 
  Plus, 
  Edit, 
  Trash2, 
  Search, 
  Filter,
  ChevronLeft, 
  ChevronRight,
  Eye,
  EyeOff,
  Calendar,
  User,
  Tag,
  Loader2,
  FileText,
  Image,
  SlidersHorizontal,
  X,
  CheckCircle2,
  MoreVertical,
  ArrowUpDown,
  ChevronDown,
  ChevronUp
} from "lucide-react";
import { useRouter, usePathname } from "next/navigation";

// 🎯 Utility functions
const getTimeAgo = (dateString) => {
  const now = new Date();
  const date = new Date(dateString);
  const diffInHours = Math.floor((now - date) / (1000 * 60 * 60));
  
  if (diffInHours < 1) return 'Vừa xong';
  if (diffInHours < 24) return `${diffInHours} giờ trước`;
  if (diffInHours < 168) return `${Math.floor(diffInHours / 24)} ngày trước`;
  return formatDate(dateString);
};

const formatDate = (dateString) => {
  return new Date(dateString).toLocaleDateString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  });
};

export default function PostManager() {
  const [posts, setPosts] = useState([]);
  const [topics, setTopics] = useState([]);
  const [meta, setMeta] = useState({ last_page: 1, current_page: 1 });
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(null);
  const [selectedPosts, setSelectedPosts] = useState(new Set());

  const router = useRouter();
  const pathName = usePathname();

  const [showFilters, setShowFilters] = useState(false);
  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' });
  const [filters, setFilters] = useState({
    keyword: "",
    status: "",
    topic_id: "",
    page: 1,
  });

  // ------------------- Memoized Computed Values -------------------
  const stats = useMemo(() => ({
    total: meta.total || 0,
    active: posts.filter(p => p.status === 1).length,
    hidden: posts.filter(p => p.status === 0).length,
    topics: topics.length,
    selected: selectedPosts.size
  }), [posts, topics, selectedPosts, meta.total]);

  // ------------------- Sorted Posts -------------------
  const sortedPosts = useMemo(() => {
    if (!sortConfig.key) return posts;

    return [...posts].sort((a, b) => {
      if (a[sortConfig.key] < b[sortConfig.key]) {
        return sortConfig.direction === 'asc' ? -1 : 1;
      }
      if (a[sortConfig.key] > b[sortConfig.key]) {
        return sortConfig.direction === 'asc' ? 1 : -1;
      }
      return 0;
    });
  }, [posts, sortConfig]);

  const handleSort = (key) => {
    setSortConfig(current => ({
      key,
      direction: current.key === key && current.direction === 'asc' ? 'desc' : 'asc'
    }));
  };

  // ------------------- Data Fetching -------------------
  const fetchPosts = async () => {
    try {
      setLoading(true);
      const data = await getPosts(filters);
      setPosts(data.data);
      setMeta({
        last_page: data.last_page,
        current_page: data.current_page,
        total: data.total,
      });
    } catch (err) {
      console.error("❌ Lỗi load posts:", err);
    } finally {
      setLoading(false);
    }
  };

  const fetchTopics = async () => {
    try {
      const data = await getTopics();
      setTopics(data.data || data);
    } catch (err) {
      console.error("❌ Lỗi load topics:", err);
    }
  };

  useEffect(() => {
    fetchPosts();
    fetchTopics();
  }, [filters]);

  // ------------------- Enhanced Actions -------------------
  const handleDelete = async (id) => {
    if (!confirm("Bạn có chắc chắn muốn xóa bài viết này?")) return;
    
    try {
      setActionLoading(id);
      await deletePost(id);
      await fetchPosts();
      setSelectedPosts(prev => {
        const newSet = new Set(prev);
        newSet.delete(id);
        return newSet;
      });
    } catch (err) {
      console.error("❌ Lỗi xóa bài viết:", err);
    } finally {
      setActionLoading(null);
    }
  };

  const handleBulkDelete = async () => {
    if (!confirm(`Xóa ${selectedPosts.size} bài viết đã chọn?`)) return;
    
    try {
      setActionLoading('bulk');
      await Promise.all(
        Array.from(selectedPosts).map(id => deletePost(id))
      );
      await fetchPosts();
      setSelectedPosts(new Set());
    } catch (err) {
      console.error("❌ Lỗi xóa hàng loạt:", err);
    } finally {
      setActionLoading(null);
    }
  };

  const handleBulkStatus = async (status) => {
    if (!confirm(`${status === 1 ? 'Hiển thị' : 'Ẩn'} ${selectedPosts.size} bài viết đã chọn?`)) return;
    
    try {
      setActionLoading('bulk-status');
      await Promise.all(
        Array.from(selectedPosts).map(id => updatePost(id, { status }))
      );
      await fetchPosts();
    } catch (err) {
      console.error("❌ Lỗi cập nhật hàng loạt:", err);
    } finally {
      setActionLoading(null);
    }
  };

  const toggleStatus = async (post) => {
    try {
      setActionLoading(post.id);
      await updatePost(post.id, {
        ...post,
        status: post.status === 1 ? 0 : 1
      });
      await fetchPosts();
    } catch (err) {
      console.error("❌ Lỗi cập nhật trạng thái:", err);
    } finally {
      setActionLoading(null);
    }
  };

  const toggleSelectPost = (id) => {
    setSelectedPosts(prev => {
      const newSet = new Set(prev);
      if (newSet.has(id)) {
        newSet.delete(id);
      } else {
        newSet.add(id);
      }
      return newSet;
    });
  };

  const selectAllPosts = () => {
    if (selectedPosts.size === posts.length) {
      setSelectedPosts(new Set());
    } else {
      setSelectedPosts(new Set(posts.map(p => p.id)));
    }
  };

  // ------------------- Utility Functions -------------------
  const getTopicName = (id) => {
    const topic = topics.find((t) => t.id === id);
    return topic ? topic.name : "Chưa phân loại";
  };

  const getSortIcon = (key) => {
    if (sortConfig.key !== key) return <ArrowUpDown size={14} className="text-gray-400" />;
    return sortConfig.direction === 'asc' ? 
      <ChevronUp size={14} className="text-blue-500" /> : 
      <ChevronDown size={14} className="text-blue-500" />;
  };

  // ------------------- Enhanced Pagination -------------------
  const renderPagination = () => {
    const totalPages = meta.last_page || 1;
    const currentPage = filters.page;
    
    if (totalPages <= 1) return null;

    const getPageNumbers = () => {
      const delta = 1;
      const range = [];
      const rangeWithDots = [];

      for (let i = 1; i <= totalPages; i++) {
        if (i === 1 || i === totalPages || (i >= currentPage - delta && i <= currentPage + delta)) {
          range.push(i);
        }
      }

      let prev = 0;
      for (const i of range) {
        if (i - prev > 1) rangeWithDots.push('...');
        rangeWithDots.push(i);
        prev = i;
      }

      return rangeWithDots;
    };

    return (
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 px-6 py-4 border-t border-gray-100 bg-white/50">
        <div className="text-sm text-gray-600">
          Hiển thị <span className="font-semibold text-gray-900">{(currentPage - 1) * 10 + 1}-{Math.min(currentPage * 10, meta.total)}</span> 
          / <span className="font-semibold text-gray-900">{meta.total}</span> bài viết
        </div>
        
        <div className="flex items-center gap-1">
          <button
            disabled={currentPage === 1}
            onClick={() => setFilters({ ...filters, page: currentPage - 1 })}
            className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium text-gray-700 bg-white border border-gray-200 hover:bg-gray-50 hover:border-gray-300 disabled:opacity-30 disabled:cursor-not-allowed transition-all duration-200"
          >
            <ChevronLeft size={16} />
            <span className="hidden sm:inline">Trước</span>
          </button>

          {getPageNumbers().map((page, idx) =>
            page === "..." ? (
              <span key={idx} className="px-3 py-2 text-gray-400">•••</span>
            ) : (
              <button
                key={idx}
                onClick={() => setFilters({ ...filters, page })}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                  currentPage === page
                    ? "bg-gradient-to-r from-blue-500 to-purple-500 text-white shadow-md"
                    : "text-gray-700 bg-white border border-gray-200 hover:bg-gray-50"
                }`}
              >
                {page}
              </button>
            )
          )}

          <button
            disabled={currentPage === totalPages}
            onClick={() => setFilters({ ...filters, page: currentPage + 1 })}
            className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium text-gray-700 bg-white border border-gray-200 hover:bg-gray-50 hover:border-gray-300 disabled:opacity-30 disabled:cursor-not-allowed transition-all duration-200"
          >
            <span className="hidden sm:inline">Sau</span>
            <ChevronRight size={16} />
          </button>
        </div>
      </div>
    );
  };

  // ------------------- Skeleton Loading -------------------
  const renderSkeleton = () => {
    return Array.from({ length: 8 }).map((_, index) => (
      <tr key={index} className="animate-pulse border-b border-gray-100">
        <td className="px-4 py-4">
          <div className="w-4 h-4 bg-gray-200 rounded"></div>
        </td>
        <td className="px-4 py-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-gray-200 rounded-lg"></div>
            <div className="space-y-2">
              <div className="h-4 bg-gray-200 rounded w-32"></div>
              <div className="h-3 bg-gray-200 rounded w-24"></div>
            </div>
          </div>
        </td>
        <td className="px-4 py-4">
          <div className="h-4 bg-gray-200 rounded w-20"></div>
        </td>
        <td className="px-4 py-4">
          <div className="h-4 bg-gray-200 rounded w-24"></div>
        </td>
        <td className="px-4 py-4">
          <div className="h-6 bg-gray-200 rounded-full w-16"></div>
        </td>
        <td className="px-4 py-4">
          <div className="h-4 bg-gray-200 rounded w-20"></div>
        </td>
        <td className="px-4 py-4">
          <div className="flex gap-2">
            <div className="w-8 h-8 bg-gray-200 rounded-lg"></div>
            <div className="w-8 h-8 bg-gray-200 rounded-lg"></div>
            <div className="w-8 h-8 bg-gray-200 rounded-lg"></div>
          </div>
        </td>
      </tr>
    ));
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/30 p-4 lg:p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header Section */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div>
            <h1 className="text-3xl lg:text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-2">
              Quản lý Bài viết
            </h1>
            <p className="text-gray-600">Quản lý và xuất bản nội dung của bạn</p>
          </div>
          
          <button
            onClick={() => router.push(`${pathName}/create`)}
            className="group flex items-center gap-3 px-6 py-3.5 rounded-xl bg-gradient-to-r from-blue-500 to-purple-500 text-white font-semibold shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-300"
          >
            <Plus size={20} className="group-hover:rotate-90 transition-transform duration-300" />
            Tạo Bài viết Mới
          </button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          <div className="bg-white/80 backdrop-blur-lg rounded-xl p-4 shadow-lg border border-white/50">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Tổng số</p>
                <p className="text-xl font-bold text-gray-900">{stats.total}</p>
              </div>
              <FileText className="text-blue-600" size={20} />
            </div>
          </div>
          
          <div className="bg-white/80 backdrop-blur-lg rounded-xl p-4 shadow-lg border border-white/50">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Đang hiển thị</p>
                <p className="text-xl font-bold text-green-600">{stats.active}</p>
              </div>
              <Eye className="text-green-600" size={20} />
            </div>
          </div>
          
          <div className="bg-white/80 backdrop-blur-lg rounded-xl p-4 shadow-lg border border-white/50">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Đã ẩn</p>
                <p className="text-xl font-bold text-orange-600">{stats.hidden}</p>
              </div>
              <EyeOff className="text-orange-600" size={20} />
            </div>
          </div>
          
          <div className="bg-white/80 backdrop-blur-lg rounded-xl p-4 shadow-lg border border-white/50">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Chủ đề</p>
                <p className="text-xl font-bold text-purple-600">{stats.topics}</p>
              </div>
              <Tag className="text-purple-600" size={20} />
            </div>
          </div>

          <div className="bg-white/80 backdrop-blur-lg rounded-xl p-4 shadow-lg border border-white/50">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Đã chọn</p>
                <p className="text-xl font-bold text-blue-600">{stats.selected}</p>
              </div>
              <CheckCircle2 className="text-blue-600" size={20} />
            </div>
          </div>
        </div>

        {/* Search and Filters */}
        <div className="bg-white/80 backdrop-blur-lg rounded-xl shadow-lg border border-white/50 overflow-hidden">
          <div className="p-4">
            <div className="flex flex-col lg:flex-row gap-4">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                <input
                  type="text"
                  placeholder="Tìm kiếm bài viết..."
                  className="w-full pl-10 pr-4 py-3 border-0 bg-gray-50/50 rounded-lg focus:ring-2 focus:ring-blue-400 focus:bg-white transition-all duration-200"
                  value={filters.keyword}
                  onChange={(e) => setFilters({ ...filters, keyword: e.target.value, page: 1 })}
                />
              </div>
              
              <div className="flex gap-3">
                <button
                  onClick={() => setShowFilters(!showFilters)}
                  className="flex items-center gap-2 px-4 py-3 bg-gray-50/50 hover:bg-gray-100 rounded-lg transition-all duration-200"
                >
                  <Filter size={18} />
                  Bộ lọc
                </button>

                {stats.selected > 0 && (
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleBulkStatus(1)}
                      disabled={actionLoading === 'bulk-status'}
                      className="flex items-center gap-2 px-4 py-3 bg-green-50 text-green-600 hover:bg-green-100 rounded-lg transition-all duration-200 disabled:opacity-50"
                    >
                      <Eye size={16} />
                      Hiện ({stats.selected})
                    </button>
                    <button
                      onClick={() => handleBulkStatus(0)}
                      disabled={actionLoading === 'bulk-status'}
                      className="flex items-center gap-2 px-4 py-3 bg-orange-50 text-orange-600 hover:bg-orange-100 rounded-lg transition-all duration-200 disabled:opacity-50"
                    >
                      <EyeOff size={16} />
                      Ẩn ({stats.selected})
                    </button>
                    <button
                      onClick={handleBulkDelete}
                      disabled={actionLoading === 'bulk'}
                      className="flex items-center gap-2 px-4 py-3 bg-red-50 text-red-600 hover:bg-red-100 rounded-lg transition-all duration-200 disabled:opacity-50"
                    >
                      {actionLoading === 'bulk' ? (
                        <Loader2 size={16} className="animate-spin" />
                      ) : (
                        <Trash2 size={16} />
                      )}
                      Xóa ({stats.selected})
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Advanced Filters */}
            {showFilters && (
              <div className="mt-4 p-4 bg-gray-50/50 rounded-lg border border-gray-100">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <select
                    className="px-3 py-2 bg-white rounded-lg border-0 focus:ring-2 focus:ring-blue-400"
                    value={filters.status}
                    onChange={(e) => setFilters({ ...filters, status: e.target.value, page: 1 })}
                  >
                    <option value="">Tất cả trạng thái</option>
                    <option value="1">Đang hiển thị</option>
                    <option value="0">Đã ẩn</option>
                  </select>
                  
                  <select
                    className="px-3 py-2 bg-white rounded-lg border-0 focus:ring-2 focus:ring-blue-400"
                    value={filters.topic_id}
                    onChange={(e) => setFilters({ ...filters, topic_id: e.target.value, page: 1 })}
                  >
                    <option value="">Tất cả chủ đề</option>
                    {topics.map(topic => (
                      <option key={topic.id} value={topic.id}>{topic.name}</option>
                    ))}
                  </select>
                  
                  <button
                    onClick={() => setFilters({ keyword: "", status: "", topic_id: "", page: 1 })}
                    className="flex items-center justify-center gap-2 px-4 py-2 bg-gray-200 hover:bg-gray-300 rounded-lg font-medium transition-all duration-200"
                  >
                    <X size={16} />
                    Xóa lọc
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Main Content - Table View */}
        <div className="bg-white/80 backdrop-blur-lg rounded-xl shadow-lg border border-white/50 overflow-hidden">
          {/* Table Header */}
          <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
            <h3 className="text-lg font-semibold text-gray-900">Danh sách Bài viết</h3>
            <div className="flex items-center gap-4">
              <div className="text-sm text-gray-500">
                {loading ? 'Đang tải...' : `${posts.length} bài viết`}
              </div>
              {posts.length > 0 && (
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={selectedPosts.size === posts.length && posts.length > 0}
                    onChange={selectAllPosts}
                    className="w-4 h-4 rounded border-2 border-gray-300 text-blue-500 focus:ring-blue-500"
                  />
                  <span className="text-sm text-gray-600">Chọn tất cả</span>
                </div>
              )}
            </div>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gradient-to-r from-blue-500 to-purple-500 text-white">
                <tr>
                  <th className="px-4 py-3 text-left w-12">
                    <input
                      type="checkbox"
                      checked={selectedPosts.size === posts.length && posts.length > 0}
                      onChange={selectAllPosts}
                      className="w-4 h-4 rounded border-2 border-white/50 bg-white/20 checked:bg-white checked:border-white"
                    />
                  </th>
                  <th 
                    className="px-4 py-3 text-left font-semibold cursor-pointer hover:bg-blue-600 transition-colors"
                    onClick={() => handleSort('title')}
                  >
                    <div className="flex items-center gap-2">
                      Bài viết
                      {getSortIcon('title')}
                    </div>
                  </th>
                  <th className="px-4 py-3 text-left font-semibold">Chủ đề</th>
                  <th 
                    className="px-4 py-3 text-left font-semibold cursor-pointer hover:bg-blue-600 transition-colors"
                    onClick={() => handleSort('created_at')}
                  >
                    <div className="flex items-center gap-2">
                      Ngày tạo
                      {getSortIcon('created_at')}
                    </div>
                  </th>
                  <th className="px-4 py-3 text-left font-semibold">Trạng thái</th>
                  <th className="px-4 py-3 text-left font-semibold">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {loading ? (
                  renderSkeleton()
                ) : sortedPosts.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-16 text-center">
                      <FileText className="mx-auto text-gray-300 mb-4" size={64} />
                      <h3 className="text-lg font-medium text-gray-900 mb-2">Chưa có bài viết nào</h3>
                      <p className="text-gray-500 mb-6">Bắt đầu tạo bài viết đầu tiên của bạn</p>
                      <button
                        onClick={() => router.push(`${pathName}/create`)}
                        className="px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-500 text-white rounded-lg font-medium hover:shadow-lg transition-all"
                      >
                        Tạo Bài viết Đầu tiên
                      </button>
                    </td>
                  </tr>
                ) : (
                  sortedPosts.map((post) => (
                    <tr key={post.id} className="hover:bg-gray-50/50 transition-colors group">
                      <td className="px-4 py-4">
                        <input
                          type="checkbox"
                          checked={selectedPosts.has(post.id)}
                          onChange={() => toggleSelectPost(post.id)}
                          className="w-4 h-4 rounded border-2 border-gray-300 text-blue-500 focus:ring-blue-500"
                        />
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-12 rounded-lg overflow-hidden border border-gray-200 bg-gray-100 flex-shrink-0">
                            {post.image ? (
                              <img
                                src={IMAGE_URL + post.image}
                                alt={post.title}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center bg-gray-100">
                                <Image className="text-gray-400" size={20} />
                              </div>
                            )}
                          </div>
                          <div className="min-w-0">
                            <h4 className="font-semibold text-gray-900 truncate group-hover:text-blue-600 transition-colors">
                              {post.title}
                            </h4>
                            <p className="text-sm text-gray-500 truncate max-w-xs">
                              {post.description || "Không có mô tả"}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        <span className="inline-flex items-center gap-1 px-2 py-1 bg-purple-50 text-purple-700 rounded-full text-xs font-medium">
                          <Tag size={12} />
                          {getTopicName(post.topic_id)}
                        </span>
                      </td>
                      <td className="px-4 py-4">
                        <div className="text-sm text-gray-600">
                          <div className="flex items-center gap-1">
                            <Calendar size={14} />
                            {formatDate(post.created_at)}
                          </div>
                          <div className="text-xs text-gray-400 mt-1">
                            {getTimeAgo(post.created_at)}
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold ${
                          post.status === 1 
                            ? "bg-green-100 text-green-700" 
                            : "bg-red-100 text-red-700"
                        }`}>
                          {post.status === 1 ? (
                            <>
                              <Eye size={12} />
                              Hiển thị
                            </>
                          ) : (
                            <>
                              <EyeOff size={12} />
                              Đã ẩn
                            </>
                          )}
                        </span>
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => toggleStatus(post)}
                            disabled={actionLoading === post.id}
                            className="p-2 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100 transition-colors disabled:opacity-50"
                            title={post.status === 1 ? "Ẩn bài viết" : "Hiện bài viết"}
                          >
                            {actionLoading === post.id ? (
                              <Loader2 size={16} className="animate-spin" />
                            ) : post.status === 1 ? (
                              <EyeOff size={16} />
                            ) : (
                              <Eye size={16} />
                            )}
                          </button>
                          
                          <button
                            onClick={() => router.push(`${pathName}/update/${post.id}`)}
                            className="p-2 rounded-lg bg-green-50 text-green-600 hover:bg-green-100 transition-colors"
                            title="Chỉnh sửa"
                          >
                            <Edit size={16} />
                          </button>
                          
                          <button
                            onClick={() => handleDelete(post.id)}
                            disabled={actionLoading === post.id}
                            className="p-2 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 transition-colors disabled:opacity-50"
                            title="Xóa bài viết"
                          >
                            {actionLoading === post.id ? (
                              <Loader2 size={16} className="animate-spin" />
                            ) : (
                              <Trash2 size={16} />
                            )}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {renderPagination()}
        </div>
      </div>
    </div>
  );
}