"use client";

import React, { useEffect, useState, useMemo } from "react";
import { getTopics, createTopic, updateTopic, deleteTopic } from "../../api/apiTopic";
import { useRouter, usePathname } from "next/navigation";
import {
  Plus,
  Search,
  Eye,
  EyeOff,
  Edit3,
  Trash2,
  X,
  FolderOpen,
  ChevronFirst,
  ChevronLast,
  ChevronLeft,
  ChevronRight,
  AlertTriangle,
  BookOpen
} from "lucide-react";

export default function AdminTopics() {
  const [topics, setTopics] = useState([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [perPage] = useState(10);
  const [total, setTotal] = useState(0);

  const [keyword, setKeyword] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const router = useRouter();
  const pathName = usePathname();

  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({
    name: "",
    sort_order: 0,
    description: "",
    status: 1,
  });

  const [confirmDelete, setConfirmDelete] = useState({
    show: false,
    id: null,
    name: "",
  });

  const [debouncedKeyword, setDebouncedKeyword] = useState(keyword);

  useEffect(() => {
    const t = setTimeout(() => setDebouncedKeyword(keyword), 400);
    return () => clearTimeout(t);
  }, [keyword]);

  // Debug function để kiểm tra dữ liệu
  const debugData = (result) => {
    console.log("📊 API Response:", result);
    console.log("📁 Topics data:", result.data);
    console.log("🔢 Pagination:", result.pagination);
  };

  const fetchTopics = async (p = page) => {
    try {
      setLoading(true);
      console.log("🔄 Fetching topics with params:", {
        page: p,
        keyword: debouncedKeyword,
        status: statusFilter
      });

      const params = { page: p };
      if (debouncedKeyword) params.keyword = debouncedKeyword;
      if (statusFilter !== "") params.status = statusFilter;

      const result = await getTopics(params);

      // Debug dữ liệu
      debugData(result);

      if (result.success) {
        // Đảm bảo setTopics nhận mảng
        const topicsData = Array.isArray(result.data) ? result.data : [];
        setTopics(topicsData);

        // Đảm bảo pagination data
        setTotal(result.pagination?.total || topicsData.length);
        setPage(result.pagination?.current_page || p);

        console.log("✅ Topics loaded:", topicsData.length, "items");
      } else {
        console.error("❌ Lỗi khi lấy danh sách:", result.error);
        alert(result.error?.message || "Có lỗi xảy ra khi tải dữ liệu");
        setTopics([]);
        setTotal(0);
      }
    } catch (err) {
      console.error("🚨 Lỗi fetchTopics:", err);
      alert("Lỗi kết nối khi lấy danh sách chủ đề");
      setTopics([]);
      setTotal(0);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    console.log("🔍 Effect triggered - debouncedKeyword or statusFilter changed");
    fetchTopics(1);
  }, [debouncedKeyword, statusFilter]);

  useEffect(() => {
    console.log("📄 Effect triggered - page changed");
    fetchTopics(page);
  }, [page]);

  const openCreate = () => {
    setEditing(null);
    setForm({
      name: "",
      sort_order: 0,
      description: "",
      status: 1
    });
    setShowForm(true);
  };

  const openEdit = (topic) => {
    console.log("✏️ Editing topic:", topic);
    setEditing(topic);
    setForm({
      name: topic.name || "",
      sort_order: topic.sort_order || 0,
      description: topic.description || "",
      status: topic.status ?? 1,
    });
    setShowForm(true);
  };

  const handleFormChange = (e) => {
    const { name, value, type } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === "number" ? parseInt(value || 0, 10) : value,
    }));
  };

  const submitForm = async (e) => {
    e.preventDefault();
    if (!form.name || form.name.trim().length < 2) {
      return alert("Tên chủ đề phải ít nhất 2 ký tự");
    }

    try {
      let result;
      if (editing) {
        console.log("🔄 Updating topic:", editing.id, form);
        result = await updateTopic(editing.id, form);
      } else {
        console.log("🆕 Creating topic:", form);
        result = await createTopic(form);
      }

      if (result.success) {
        alert(result.message || "Thao tác thành công!");
        setShowForm(false);
        fetchTopics(page);
      } else {
        alert(result.error?.message || result.error || "Có lỗi xảy ra");
      }
    } catch (err) {
      console.error("🚨 Lỗi submitForm:", err);
      alert("Lỗi kết nối khi lưu chủ đề");
    }
  };

  const confirmDeleteTopic = (topic) => {
    console.log("🗑️ Confirm delete:", topic);
    setConfirmDelete({
      show: true,
      id: topic.id,
      name: topic.name
    });
  };

  const doDelete = async () => {
    try {
      console.log("🔥 Deleting topic:", confirmDelete.id);
      const result = await deleteTopic(confirmDelete.id);
      if (result.success) {
        alert(result.message || "Xóa thành công!");
        setConfirmDelete({ show: false, id: null, name: "" });
        fetchTopics(page);
      } else {
        alert(result.error?.message || result.error || "Xóa thất bại!");
      }
    } catch (err) {
      console.error("🚨 Lỗi doDelete:", err);
      alert("Lỗi kết nối khi xóa chủ đề");
    }
  };

  const totalPages = useMemo(() => {
    const pages = Math.max(1, Math.ceil(total / perPage));
    console.log("📖 Total pages calculated:", pages, "from total:", total);
    return pages;
  }, [total, perPage]);

  const handleStatusChange = async (topicId, newStatus) => {
    try {
      console.log("🔄 Changing status for topic:", topicId, "to:", newStatus);
      const topic = topics.find(t => t.id === topicId);
      if (!topic) {
        alert("Không tìm thấy chủ đề!");
        return;
      }

      const result = await updateTopic(topicId, {
        ...topic,
        status: newStatus
      });

      if (result.success) {
        alert("Cập nhật trạng thái thành công!");
        fetchTopics(page);
      } else {
        alert(result.error?.message || "Cập nhật thất bại!");
      }
    } catch (err) {
      console.error("🚨 Lỗi khi cập nhật trạng thái:", err);
      alert("Lỗi khi cập nhật trạng thái");
    }
  };

  // Thêm useEffect để debug state changes
  useEffect(() => {
    console.log("📈 Topics state updated:", topics);
  }, [topics]);

  useEffect(() => {
    console.log("🔄 Loading state:", loading);
  }, [loading]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-100/30 p-6">
      <div className="max-w-7xl mx-auto">

        {/* Enhanced Header */}
        <header className="mb-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-2 h-8 bg-gradient-to-b from-blue-600 to-purple-600 rounded-full"></div>
                <h1 className="text-4xl font-bold bg-gradient-to-r from-slate-800 to-slate-600 bg-clip-text text-transparent">
                  Quản lý Chủ đề
                </h1>
              </div>
              <p className="text-slate-500 text-lg max-w-2xl leading-relaxed">
                Tổ chức và quản lý các chủ đề bài viết một cách thông minh và hiệu quả
              </p>
            </div>

            <button
              onClick={() => router.push(`${pathName}/create`)}
              className="group relative overflow-hidden bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-700 text-white px-8 py-4 rounded-2xl shadow-2xl shadow-blue-500/25 hover:shadow-purple-500/30 transition-all duration-500 hover:scale-[1.02] font-semibold text-lg min-w-[160px]"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-white/20 to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000"></div>
              <span className="relative flex items-center justify-center gap-3">
                <Plus className="w-5 h-5" />
                Thêm Chủ đề
              </span>
            </button>
          </div>
        </header>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 shadow-lg border border-white/50">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-500 text-sm font-medium">Tổng số chủ đề</p>
                <p className="text-3xl font-bold text-slate-800 mt-2">{total}</p>
              </div>
              <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl flex items-center justify-center">
                <FolderOpen className="w-6 h-6 text-white" />
              </div>
            </div>
          </div>

          <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 shadow-lg border border-white/50">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-500 text-sm font-medium">Đang hiển thị</p>
                <p className="text-3xl font-bold text-slate-800 mt-2">
                  {topics.filter(t => t.status === 1).length}
                </p>
              </div>
              <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-green-600 rounded-2xl flex items-center justify-center">
                <Eye className="w-6 h-6 text-white" />
              </div>
            </div>
          </div>

          <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 shadow-lg border border-white/50">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-500 text-sm font-medium">Đang ẩn</p>
                <p className="text-3xl font-bold text-slate-800 mt-2">
                  {topics.filter(t => t.status === 0).length}
                </p>
              </div>
              <div className="w-12 h-12 bg-gradient-to-br from-orange-500 to-orange-600 rounded-2xl flex items-center justify-center">
                <EyeOff className="w-6 h-6 text-white" />
              </div>
            </div>
          </div>
        </div>

        {/* Enhanced Controls */}
        <section className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 shadow-lg border border-white/50 mb-8">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex flex-col sm:flex-row gap-4 flex-1">
              <div className="relative flex-1 max-w-md">
                <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input
                  value={keyword}
                  onChange={(e) => setKeyword(e.target.value)}
                  placeholder="Tìm kiếm chủ đề..."
                  className="w-full pl-12 pr-4 py-3 bg-slate-50/50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all duration-300"
                />
              </div>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-4 py-3 bg-slate-50/50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all duration-300 min-w-[160px]"
              >
                <option value="">Tất cả trạng thái</option>
                <option value="1">🟢 Đang hiển thị</option>
                <option value="0">🔴 Đang ẩn</option>
              </select>
            </div>

            <div className="flex items-center gap-4 text-sm">
              <span className="text-slate-600 font-medium">
                Hiển thị <span className="text-slate-800 font-bold">{topics.length}</span> của <span className="text-slate-800 font-bold">{total}</span>
              </span>
            </div>
          </div>
        </section>

        {/* Enhanced Table */}
        <section className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-white/50 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-gradient-to-r from-slate-50 to-slate-100/50 border-b border-slate-200">
                  <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700 uppercase tracking-wider">
                    STT
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700 uppercase tracking-wider">
                    Thông tin chủ đề
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700 uppercase tracking-wider">
                    Thứ tự
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700 uppercase tracking-wider">
                    Mô tả
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700 uppercase tracking-wider">
                    Trạng thái
                  </th>
                  <th className="px-6 py-4 text-right text-sm font-semibold text-slate-700 uppercase tracking-wider">
                    Thao tác
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-200/60">
                {loading ? (
                  // Enhanced Loading Skeleton
                  Array.from({ length: 5 }).map((_, index) => (
                    <tr key={index} className="animate-pulse">
                      <td className="px-6 py-4">
                        <div className="h-4 bg-slate-200 rounded w-8"></div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="space-y-2">
                          <div className="h-4 bg-slate-200 rounded w-32"></div>
                          <div className="h-3 bg-slate-200 rounded w-16"></div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="h-4 bg-slate-200 rounded w-12"></div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="h-4 bg-slate-200 rounded w-24"></div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="h-8 bg-slate-200 rounded-full w-20"></div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex justify-end gap-2">
                          <div className="h-8 bg-slate-200 rounded w-8"></div>
                          <div className="h-8 bg-slate-200 rounded w-8"></div>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : topics.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-12 text-center">
                      <div className="flex flex-col items-center justify-center text-slate-400">
                        <BookOpen className="w-16 h-16 mb-4 opacity-50" />
                        <p className="text-lg font-medium text-slate-500 mb-2">
                          {debouncedKeyword || statusFilter !== ""
                            ? "Không tìm thấy chủ đề phù hợp"
                            : "Chưa có chủ đề nào"}
                        </p>
                        <p className="text-sm text-slate-400 max-w-sm">
                          {debouncedKeyword || statusFilter !== ""
                            ? "Thử điều chỉnh từ khóa tìm kiếm hoặc bộ lọc của bạn"
                            : "Bắt đầu bằng cách thêm chủ đề đầu tiên của bạn"}
                        </p>
                        {!debouncedKeyword && statusFilter === "" && (
                          <button
                            onClick={openCreate}
                            className="mt-4 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2"
                          >
                            <Plus className="w-4 h-4" />
                            Thêm chủ đề đầu tiên
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ) : (
                  topics.map((topic, idx) => (
                    <tr
                      key={topic.id}
                      className="group hover:bg-slate-50/80 transition-all duration-300 border-b border-slate-100 last:border-b-0"
                    >
                      <td className="px-6 py-4">
                        <div className="text-sm font-medium text-slate-600">
                          {(page - 1) * perPage + idx + 1}
                        </div>
                      </td>

                      <td className="px-6 py-4">
                        <div className="flex items-start gap-3">
                          <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center text-white font-semibold text-sm flex-shrink-0">
                            {topic.name?.charAt(0).toUpperCase() || '?'}
                          </div>
                          <div>
                            <div className="font-semibold text-slate-800 group-hover:text-slate-900 transition-colors">
                              {topic.name || 'Không có tên'}
                            </div>
                            <div className="flex items-center gap-2 mt-1">
                              <span className="text-xs text-slate-500 bg-slate-100 px-2 py-1 rounded">
                                ID: {topic.id}
                              </span>
                              <span className="text-xs text-slate-400 font-mono">
                                /{topic.slug || 'no-slug'}
                              </span>
                            </div>
                          </div>
                        </div>
                      </td>

                      <td className="px-6 py-4">
                        <div className="inline-flex items-center justify-center w-8 h-8 bg-blue-100 text-blue-700 rounded-lg font-semibold text-sm">
                          {topic.sort_order || 0}
                        </div>
                      </td>

                      <td className="px-6 py-4">
                        <div className="max-w-xs">
                          <p className="text-sm text-slate-600 line-clamp-2">
                            {topic.description || (
                              <span className="text-slate-400 italic">Chưa có mô tả</span>
                            )}
                          </p>
                        </div>
                      </td>

                      <td className="px-6 py-4">
                        <select
                          value={topic.status ?? 1}
                          onChange={(e) => handleStatusChange(topic.id, parseInt(e.target.value))}
                          className={`text-sm px-3 py-1.5 rounded-full border-0 font-medium transition-all duration-300 cursor-pointer ${topic.status === 1
                              ? "bg-green-100 text-green-700 hover:bg-green-200"
                              : "bg-red-100 text-red-700 hover:bg-red-200"
                            }`}
                        >
                          <option value={1}>🟢 Hiển thị</option>
                          <option value={0}>🔴 Ẩn</option>
                        </select>
                      </td>

                      <td className="px-6 py-4">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() =>
                              router.push(`${pathName}/update/${topic.id}`)
                            }
                            className="p-2 text-slate-600 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all duration-300 transform hover:scale-110 opacity-100 lg:opacity-0 lg:group-hover:opacity-100"
                            title="Chỉnh sửa"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>

                          <button
                            onClick={() => confirmDeleteTopic(topic)}
                            className="p-2 text-slate-600 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all duration-300 transform hover:scale-110 opacity-100 lg:opacity-0 lg:group-hover:opacity-100"
                            title="Xóa"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Enhanced Pagination */}
          {totalPages > 1 && (
            <div className="px-6 py-4 border-t border-slate-200 bg-slate-50/50">
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="text-sm text-slate-600">
                  Trang <span className="font-semibold text-slate-800">{page}</span> /{" "}
                  <span className="font-semibold text-slate-800">{totalPages}</span>
                  {" "}•{" "}
                  <span className="font-semibold text-slate-800">{total}</span> kết quả
                </div>

                <div className="flex items-center gap-1">
                  <button
                    onClick={() => setPage(1)}
                    disabled={page === 1}
                    className={`p-2 rounded-lg transition-all duration-300 ${page === 1
                        ? "opacity-50 cursor-not-allowed text-slate-400"
                        : "text-slate-600 hover:bg-white hover:shadow-md hover:text-blue-600"
                      }`}
                  >
                    <ChevronFirst className="w-5 h-5" />
                  </button>

                  <button
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    disabled={page === 1}
                    className={`p-2 rounded-lg transition-all duration-300 ${page === 1
                        ? "opacity-50 cursor-not-allowed text-slate-400"
                        : "text-slate-600 hover:bg-white hover:shadow-md hover:text-blue-600"
                      }`}
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>

                  <div className="flex items-center gap-1 mx-2">
                    {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                      let pageNum;
                      if (totalPages <= 5) {
                        pageNum = i + 1;
                      } else if (page <= 3) {
                        pageNum = i + 1;
                      } else if (page >= totalPages - 2) {
                        pageNum = totalPages - 4 + i;
                      } else {
                        pageNum = page - 2 + i;
                      }

                      return (
                        <button
                          key={pageNum}
                          onClick={() => setPage(pageNum)}
                          className={`w-10 h-10 rounded-lg text-sm font-medium transition-all duration-300 ${pageNum === page
                              ? "bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg shadow-blue-500/25"
                              : "text-slate-600 hover:bg-white hover:shadow-md"
                            }`}
                        >
                          {pageNum}
                        </button>
                      );
                    })}
                  </div>

                  <button
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    disabled={page === totalPages}
                    className={`p-2 rounded-lg transition-all duration-300 ${page === totalPages
                        ? "opacity-50 cursor-not-allowed text-slate-400"
                        : "text-slate-600 hover:bg-white hover:shadow-md hover:text-blue-600"
                      }`}
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>

                  <button
                    onClick={() => setPage(totalPages)}
                    disabled={page === totalPages}
                    className={`p-2 rounded-lg transition-all duration-300 ${page === totalPages
                        ? "opacity-50 cursor-not-allowed text-slate-400"
                        : "text-slate-600 hover:bg-white hover:shadow-md hover:text-blue-600"
                      }`}
                  >
                    <ChevronLast className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </div>
          )}
        </section>

        {/* Enhanced Modal Form */}
        {showForm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-fadeIn">
            <div
              className="absolute inset-0 bg-black/40 backdrop-blur-sm transition-opacity duration-300"
              onClick={() => setShowForm(false)}
            ></div>
            <form
              onSubmit={submitForm}
              className="relative bg-white w-full max-w-2xl rounded-3xl shadow-2xl z-10 animate-scaleIn overflow-hidden"
            >
              {/* Modal Header */}
              <div className="bg-gradient-to-r from-slate-800 to-slate-700 p-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center">
                      <Plus className="w-4 h-4 text-white" />
                    </div>
                    <h2 className="text-xl font-bold text-white">
                      {editing ? "Cập nhật chủ đề" : "Thêm chủ đề mới"}
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowForm(false)}
                    className="w-8 h-8 bg-white/20 hover:bg-white/30 rounded-lg flex items-center justify-center transition-colors duration-300"
                  >
                    <X className="w-4 h-4 text-white" />
                  </button>
                </div>
              </div>

              {/* Modal Body */}
              <div className="p-6 max-h-[60vh] overflow-y-auto">
                <div className="space-y-6">
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">
                      Tên chủ đề <span className="text-red-500">*</span>
                    </label>
                    <input
                      name="name"
                      type="text"
                      value={form.name}
                      onChange={handleFormChange}
                      placeholder="Nhập tên chủ đề..."
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300"
                      required
                    />
                    <p className="text-xs text-slate-500 mt-2">Tên chủ đề phải có ít nhất 2 ký tự</p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-2">
                        Thứ tự hiển thị
                      </label>
                      <input
                        name="sort_order"
                        type="number"
                        value={form.sort_order}
                        onChange={handleFormChange}
                        min="0"
                        className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-2">
                        Trạng thái
                      </label>
                      <select
                        name="status"
                        value={form.status}
                        onChange={handleFormChange}
                        className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300"
                      >
                        <option value={1}>🟢 Hiển thị</option>
                        <option value={0}>🔴 Ẩn</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">
                      Mô tả
                    </label>
                    <textarea
                      name="description"
                      value={form.description}
                      onChange={handleFormChange}
                      rows={4}
                      placeholder="Nhập mô tả cho chủ đề..."
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300 resize-none"
                    ></textarea>
                  </div>
                </div>
              </div>

              {/* Modal Footer */}
              <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="px-6 py-3 text-slate-600 hover:text-slate-800 hover:bg-white rounded-xl transition-all duration-300 font-medium flex items-center gap-2"
                >
                  <X className="w-4 h-4" />
                  Hủy bỏ
                </button>
                <button
                  type="submit"
                  className="px-8 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl hover:shadow-lg hover:shadow-blue-500/25 transition-all duration-300 font-semibold hover:scale-[1.02] flex items-center gap-2"
                >
                  {editing ? (
                    <>
                      <Edit3 className="w-4 h-4" />
                      Cập nhật
                    </>
                  ) : (
                    <>
                      <Plus className="w-4 h-4" />
                      Thêm mới
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Enhanced Delete Confirmation Modal */}
        {confirmDelete.show && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-fadeIn">
            <div
              className="absolute inset-0 bg-black/40 backdrop-blur-sm transition-opacity duration-300"
              onClick={() => setConfirmDelete({ show: false, id: null, name: "" })}
            ></div>
            <div className="relative bg-white w-full max-w-md rounded-3xl shadow-2xl z-10 animate-scaleIn overflow-hidden">
              <div className="p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-12 h-12 bg-red-100 rounded-2xl flex items-center justify-center">
                    <AlertTriangle className="w-6 h-6 text-red-600" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-slate-800">Xác nhận xóa</h3>
                    <p className="text-sm text-slate-600">Hành động này không thể hoàn tác</p>
                  </div>
                </div>

                <p className="text-slate-600 mb-6">
                  Bạn có chắc chắn muốn xóa chủ đề{" "}
                  <span className="font-semibold text-red-600">"{confirmDelete.name}"</span>?
                  Tất cả dữ liệu liên quan sẽ bị mất vĩnh viễn.
                </p>

                <div className="flex justify-end gap-3">
                  <button
                    onClick={() => setConfirmDelete({ show: false, id: null, name: "" })}
                    className="px-6 py-3 text-slate-600 hover:text-slate-800 hover:bg-slate-100 rounded-xl transition-all duration-300 font-medium flex items-center gap-2"
                  >
                    <X className="w-4 h-4" />
                    Hủy bỏ
                  </button>
                  <button
                    onClick={doDelete}
                    className="px-6 py-3 bg-red-600 text-white rounded-xl hover:bg-red-700 hover:shadow-lg hover:shadow-red-500/25 transition-all duration-300 font-semibold flex items-center gap-2"
                  >
                    <Trash2 className="w-4 h-4" />
                    Xác nhận xóa
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Custom Animations */}
      <style jsx>{`
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes scaleIn {
          from { opacity: 0; transform: scale(0.9); }
          to { opacity: 1; transform: scale(1); }
        }
        .animate-fadeIn {
          animation: fadeIn 0.3s ease-out;
        }
        .animate-scaleIn {
          animation: scaleIn 0.3s ease-out;
        }
      `}</style>
    </div>
  );
}