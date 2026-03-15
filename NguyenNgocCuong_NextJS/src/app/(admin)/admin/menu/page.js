"use client";

import React, { useEffect, useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Plus, Edit3, Trash2, X, Search, Filter,
  MoreVertical, Eye, EyeOff, ChevronDown,
  ChevronUp, Layers, Link, Menu, RefreshCw,
  ArrowUpDown
} from "lucide-react";
import { getMenus, createMenu, updateMenu, deleteMenu, updateMenuOrder } from "../../api/apiMenu";
import { getCategories } from "../../api/apiCategory";
import { getTopics } from "../../api/apiTopic";
import { getPages } from "../../api/apiPost";
import { usePathname, useRouter } from "next/navigation";

export default function AdminMenuManager() {
  const [menus, setMenus] = useState([]);
  const [loading, setLoading] = useState(false);
  const [query, setQuery] = useState({ keyword: "", type: "", status: "" });
  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState("create");
  const [editing, setEditing] = useState(null);
  const [expandedRows, setExpandedRows] = useState(new Set());
  const [sortConfig, setSortConfig] = useState({ key: 'sort_order', direction: 'asc' });

  const [categories, setCategories] = useState([]);
  const [topics, setTopics] = useState([]);
  const [pages, setPages] = useState([]);
  const router = useRouter();
  const pathName = usePathname();

  const defaultForm = {
    type: "custom",
    table_id: null,
    name: "",
    link: "",
    parent_id: 0,
    sort_order: 0,
    status: 1,
  };
  const [form, setForm] = useState({ ...defaultForm });

  useEffect(() => {
    loadAll();
  }, []);

  const loadAll = async () => {
    setLoading(true);
    try {
      const [m, c, t, p] = await Promise.all([
        getMenus(),
        getCategories(),
        getTopics(),
        getPages()
      ]);

      // Xử lý response từ API
      setMenus(m?.data || m || []);
      setCategories(c?.data || c || []);
      setTopics(t?.data || t || []);
      setPages(p?.data || p || []);
    } catch (err) {
      console.error("❌ loadAll error:", err);
    } finally {
      setLoading(false);
    }
  };

  const filtered = useMemo(() => {
    let result = menus
      .filter((m) => (query.type ? m.type === query.type : true))
      .filter((m) => (query.status !== "" ? String(m.status) === String(query.status) : true))
      .filter((m) => (query.keyword ? m.name?.toLowerCase().includes(query.keyword.toLowerCase()) : true));

    // Sorting
    if (sortConfig.key) {
      result.sort((a, b) => {
        if (a[sortConfig.key] < b[sortConfig.key]) {
          return sortConfig.direction === 'asc' ? -1 : 1;
        }
        if (a[sortConfig.key] > b[sortConfig.key]) {
          return sortConfig.direction === 'asc' ? 1 : -1;
        }
        return 0;
      });
    }

    return result;
  }, [menus, query, sortConfig]);

  const menuTree = useMemo(() => {
    const buildTree = (parentId = 0) => {
      return filtered
        .filter(menu => menu.parent_id === parentId)
        .map(menu => ({
          ...menu,
          children: buildTree(menu.id)
        }));
    };
    return buildTree();
  }, [filtered]);

  const handleSort = (key) => {
    setSortConfig(current => ({
      key,
      direction: current.key === key && current.direction === 'asc' ? 'desc' : 'asc'
    }));
  };

  function openCreate() {
    setModalMode("create");
    setForm({ ...defaultForm });
    setShowModal(true);
  }

  function openEdit(menu) {
    setModalMode("edit");
    setEditing(menu);
    setForm({
      type: menu.type || "custom",
      table_id: menu.table_id || null,
      name: menu.name || "",
      link: menu.link || "",
      parent_id: menu.parent_id || 0,
      sort_order: menu.sort_order || 0,
      status: menu.status ?? 1,
    });
    setShowModal(true);
  }

  function buildPayloadFromForm(f) {
    const p = {
      type: f.type,
      table_id: f.table_id || null,
      parent_id: Number(f.parent_id) || 0, // Đảm bảo là số
      sort_order: Number(f.sort_order) || 0, // Đảm bảo là số
      status: Number(f.status) || 1,
    };

    if (f.type === "custom") {
      p.name = f.name;
      p.link = f.link;
    } else {
      if (f.type === "category") {
        const c = categories.find((x) => x.id === Number(f.table_id));
        if (c) {
          p.name = c.name;
          p.link = `/san-pham/${c.slug}`;
        }
      }
      if (f.type === "topic") {
        const t = topics.find((x) => x.id === Number(f.table_id));
        if (t) {
          p.name = t.name;
          p.link = `/tin-tuc/${t.slug}`;
        }
      }
      if (f.type === "page") {
        const pg = pages.find((x) => x.id === Number(f.table_id));
        if (pg) {
          p.name = pg.title || pg.name;
          p.link = `/${pg.slug}`;
        }
      }
    }
    return p;
  }

  // Trong hàm openEdit, sửa để đảm bảo kiểu dữ liệu đúng
  function openEdit(menu) {
    setModalMode("edit");
    setEditing(menu);
    setForm({
      type: menu.type || "custom",
      table_id: menu.table_id || null,
      name: menu.name || "",
      link: menu.link || "",
      parent_id: Number(menu.parent_id) || 0, // Đảm bảo là số
      sort_order: Number(menu.sort_order) || 0, // Đảm bảo là số
      status: menu.status ?? 1,
    });
    setShowModal(true);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    try {
      if (modalMode === "create") {
        if (form.type !== "custom" && !form.table_id) {
          alert("Vui lòng chọn nguồn menu!");
          return;
        }
        const payload = buildPayloadFromForm(form);
        await createMenu(payload);
      } else {
        const payload = buildPayloadFromForm(form);
        await updateMenu(editing.id, payload);
      }
      await loadAll();
      setShowModal(false);
    } catch (err) {
      console.error("❌ handleSubmit error:", err);
      alert("Có lỗi xảy ra!");
    }
  }

  async function handleDelete(id) {
    if (!confirm("Bạn có chắc muốn xóa menu này?")) return;
    await deleteMenu(id);
    await loadAll();
  }

  async function handleToggleStatus(menu) {
    await updateMenu(menu.id, { status: menu.status ? 0 : 1 });
    await loadAll();
  }

  function getParentName(parentId) {
    if (!parentId || parentId === 0) return "Gốc";
    const parent = menus.find((m) => m.id === parentId);
    return parent ? parent.name : "—";
  }

  const toggleRowExpand = (id) => {
    setExpandedRows(prev => {
      const newSet = new Set(prev);
      if (newSet.has(id)) {
        newSet.delete(id);
      } else {
        newSet.add(id);
      }
      return newSet;
    });
  };

  const getTypeColor = (type) => {
    const colors = {
      custom: "bg-purple-100 text-purple-800",
      category: "bg-blue-100 text-blue-800",
      topic: "bg-green-100 text-green-800",
      page: "bg-orange-100 text-orange-800"
    };
    return colors[type] || "bg-gray-100 text-gray-800";
  };

  const renderMenuTree = (menus, level = 0) => {
    return menus.map((menu) => (
      <React.Fragment key={menu.id}>
        <motion.tr
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className={`border-b border-gray-100 hover:bg-gradient-to-r hover:from-blue-50/50 hover:to-indigo-50/50 transition-all duration-300 ${level > 0 ? 'bg-gray-50/30' : ''
            }`}
        >
          <td className="py-4 px-6">
            <div className="flex items-center gap-3">
              <div style={{ marginLeft: `${level * 24}px` }} className="flex items-center gap-2">
                {menu.children.length > 0 && (
                  <button
                    onClick={() => toggleRowExpand(menu.id)}
                    className="p-1 hover:bg-gray-200 rounded-lg transition-colors"
                  >
                    {expandedRows.has(menu.id) ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                  </button>
                )}
                {menu.children.length === 0 && <div className="w-6" />}
                <Layers size={16} className="text-gray-400" />
              </div>
              <span className="font-medium text-gray-900">{menu.name}</span>
            </div>
          </td>
          <td className="py-4 px-6">
            <div className="flex items-center gap-2 text-sm text-gray-600 max-w-xs truncate">
              <Link size={14} className="text-gray-400" />
              {menu.link}
            </div>
          </td>
          <td className="py-4 px-6">
            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium capitalize ${getTypeColor(menu.type)}`}>
              {menu.type}
            </span>
          </td>
          <td className="py-4 px-6">
            <span className="text-sm text-gray-600">{getParentName(menu.parent_id)}</span>
          </td>
          <td className="py-4 px-6">
            <span className="inline-flex items-center px-3 py-1 rounded-full bg-gray-100 text-gray-700 text-sm font-medium">
              {menu.sort_order}
            </span>
          </td>
          <td className="py-4 px-6">
            <button
              onClick={() => handleToggleStatus(menu)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-all duration-300 ${menu.status
                ? "bg-emerald-100 text-emerald-700 hover:bg-emerald-200 shadow-sm"
                : "bg-rose-100 text-rose-700 hover:bg-rose-200 shadow-sm"
                }`}
            >
              {menu.status ? <Eye size={14} /> : <EyeOff size={14} />}
              {menu.status ? "Hiển thị" : "Ẩn"}
            </button>
          </td>
          <td className="py-4 px-6">
            <div className="flex items-center justify-end gap-1">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => router.push(`${pathName}/update/${menu.id}`)}
                className="p-2 rounded-lg hover:bg-blue-50 text-blue-600 transition-colors"
                title="Chỉnh sửa"
              >
                <Edit3 size={16} />
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => handleDelete(menu.id)}
                className="p-2 rounded-lg hover:bg-rose-50 text-rose-600 transition-colors"
                title="Xóa"
              >
                <Trash2 size={16} />
              </motion.button>
            </div>
          </td>
        </motion.tr>

        {/* Children rows */}
        <AnimatePresence>
          {expandedRows.has(menu.id) && menu.children.length > 0 && (
            <>
              {menu.children.map((childMenu) => (
                <motion.tr
                  key={childMenu.id}
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className={`border-b border-gray-100 hover:bg-gradient-to-r hover:from-blue-50/50 hover:to-indigo-50/50 transition-all duration-300 bg-gray-50/30`}
                >
                  <td className="py-4 px-6">
                    <div className="flex items-center gap-3">
                      <div style={{ marginLeft: `${(level + 1) * 24}px` }} className="flex items-center gap-2">
                        {childMenu.children.length > 0 && (
                          <button
                            onClick={() => toggleRowExpand(childMenu.id)}
                            className="p-1 hover:bg-gray-200 rounded-lg transition-colors"
                          >
                            {expandedRows.has(childMenu.id) ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                          </button>
                        )}
                        {childMenu.children.length === 0 && <div className="w-6" />}
                        <Layers size={16} className="text-gray-400" />
                      </div>
                      <span className="font-medium text-gray-900">{childMenu.name}</span>
                    </div>
                  </td>
                  <td className="py-4 px-6">
                    <div className="flex items-center gap-2 text-sm text-gray-600 max-w-xs truncate">
                      <Link size={14} className="text-gray-400" />
                      {childMenu.link}
                    </div>
                  </td>
                  <td className="py-4 px-6">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium capitalize ${getTypeColor(childMenu.type)}`}>
                      {childMenu.type}
                    </span>
                  </td>
                  <td className="py-4 px-6">
                    <span className="text-sm text-gray-600">{getParentName(childMenu.parent_id)}</span>
                  </td>
                  <td className="py-4 px-6">
                    <span className="inline-flex items-center px-3 py-1 rounded-full bg-gray-100 text-gray-700 text-sm font-medium">
                      {childMenu.sort_order}
                    </span>
                  </td>
                  <td className="py-4 px-6">
                    <button
                      onClick={() => handleToggleStatus(childMenu)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-all duration-300 ${childMenu.status
                        ? "bg-emerald-100 text-emerald-700 hover:bg-emerald-200 shadow-sm"
                        : "bg-rose-100 text-rose-700 hover:bg-rose-200 shadow-sm"
                        }`}
                    >
                      {childMenu.status ? <Eye size={14} /> : <EyeOff size={14} />}
                      {childMenu.status ? "Hiển thị" : "Ẩn"}
                    </button>
                  </td>
                  <td className="py-4 px-6">
                    <div className="flex items-center justify-end gap-1">
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => router.push(`${pathName}/update/${childMenu.id}`)}
                        className="p-2 rounded-lg hover:bg-blue-50 text-blue-600 transition-colors"
                        title="Chỉnh sửa"
                      >
                        <Edit3 size={16} />
                      </motion.button>
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => handleDelete(childMenu.id)}
                        className="p-2 rounded-lg hover:bg-rose-50 text-rose-600 transition-colors"
                        title="Xóa"
                      >
                        <Trash2 size={16} />
                      </motion.button>
                    </div>
                  </td>
                </motion.tr>
              ))}
            </>
          )}
        </AnimatePresence>
      </React.Fragment>
    ));
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/20 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.header
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="flex items-center justify-between mb-8"
        >
          <div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 bg-clip-text text-transparent">
              Quản lý Menu
            </h1>
            <p className="mt-2 text-lg text-gray-600">
              Thiết kế và quản lý hệ thống menu đa cấp, trực quan và mạnh mẽ
            </p>
          </div>
          <div className="flex items-center gap-3">
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={loadAll}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-gray-300 bg-white text-gray-700 hover:bg-gray-50 transition-all duration-300 shadow-sm"
            >
              <RefreshCw size={18} />
              Làm mới
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => router.push(`${pathName}/create`)}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-blue-500 to-purple-600 text-white hover:shadow-lg transition-all duration-300 shadow-md"
            >
              <Plus size={18} />
              Thêm Menu
            </motion.button>
          </div>
        </motion.header>

        {/* Stats & Filters */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.1 }}
          className="grid grid-cols-1 lg:grid-cols-4 gap-6 mb-8"
        >
          {/* Stats Cards */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Tổng Menu</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">{menus.length}</p>
              </div>
              <div className="p-3 bg-blue-100 rounded-xl">
                <Menu className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Đang hiển thị</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">
                  {menus.filter(m => m.status).length}
                </p>
              </div>
              <div className="p-3 bg-green-100 rounded-xl">
                <Eye className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Đang ẩn</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">
                  {menus.filter(m => !m.status).length}
                </p>
              </div>
              <div className="p-3 bg-rose-100 rounded-xl">
                <EyeOff className="w-6 h-6 text-rose-600" />
              </div>
            </div>
          </div>

          {/* Search Box */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Tìm kiếm menu..."
                value={query.keyword}
                onChange={(e) => setQuery(q => ({ ...q, keyword: e.target.value }))}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
              />
            </div>
          </div>
        </motion.div>

        {/* Filters */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="flex flex-wrap items-center gap-4 mb-6"
        >
          <div className="flex items-center gap-2 bg-white rounded-xl px-4 py-2.5 shadow-sm border border-gray-200">
            <Filter size={16} className="text-gray-400" />
            <select
              value={query.type}
              onChange={(e) => setQuery(q => ({ ...q, type: e.target.value }))}
              className="bg-transparent outline-none text-sm text-gray-700"
            >
              <option value="">Tất cả loại</option>
              <option value="custom">Custom</option>
              <option value="category">Category</option>
              <option value="topic">Topic</option>
              <option value="page">Page</option>
            </select>
          </div>

          <div className="flex items-center gap-2 bg-white rounded-xl px-4 py-2.5 shadow-sm border border-gray-200">
            <select
              value={query.status}
              onChange={(e) => setQuery(q => ({ ...q, status: e.target.value }))}
              className="bg-transparent outline-none text-sm text-gray-700"
            >
              <option value="">Tất cả trạng thái</option>
              <option value="1">Đang hiển thị</option>
              <option value="0">Đang ẩn</option>
            </select>
          </div>
        </motion.div>

        {/* Table */}
        <motion.section
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="bg-white rounded-2xl shadow-lg border border-gray-200 overflow-hidden"
        >
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gradient-to-r from-gray-50 to-blue-50/30 border-b border-gray-200">
                <tr className="text-sm font-semibold text-gray-700">
                  <th className="py-4 px-6 text-left min-w-[235px]">Tên Menu</th>
                  <th className="py-4 px-6 text-left min-w-[250px]">Đường dẫn</th>
                  <th className="py-4 px-6 text-left min-w-[120px]">Loại</th>
                  <th className="py-4 px-6 text-left min-w-[120px]">Menu cha</th>
                  <th className="py-4 px-6 text-left min-w-[100px] cursor-pointer" onClick={() => handleSort('sort_order')}>
                    <div className="flex items-center gap-1">
                      Thứ tự
                      <ArrowUpDown size={14} className="text-gray-400" />
                    </div>
                  </th>
                  <th className="py-4 px-6 text-left min-w-[140px]">Trạng thái</th>
                  <th className="py-4 px-6 text-right min-w-[100px]">Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={7} className="py-12 text-center">
                      <div className="flex flex-col items-center gap-3">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
                        <p className="text-gray-500">Đang tải dữ liệu...</p>
                      </div>
                    </td>
                  </tr>
                ) : menuTree.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-12 text-center">
                      <div className="flex flex-col items-center gap-3 text-gray-400">
                        <Menu size={48} />
                        <p className="text-lg">Chưa có menu nào</p>
                        <p className="text-sm">Bắt đầu bằng cách tạo menu đầu tiên</p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  renderMenuTree(menuTree)
                )}
              </tbody>
            </table>
          </div>
        </motion.section>

        {/* Modal */}
        <AnimatePresence>
          {showModal && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
            >
              <motion.div
                initial={{ scale: 0.95, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.95, opacity: 0 }}
                className="w-full max-w-2xl bg-white rounded-2xl shadow-2xl"
              >
                <div className="flex items-center justify-between p-6 border-b border-gray-200">
                  <h3 className="text-xl font-semibold text-gray-900">
                    {modalMode === "create" ? "Thêm Menu Mới" : "Chỉnh sửa Menu"}
                  </h3>
                  <button
                    onClick={() => setShowModal(false)}
                    className="p-2 hover:bg-gray-100 rounded-xl transition-colors"
                  >
                    <X size={20} />
                  </button>
                </div>

                <form onSubmit={handleSubmit} className="p-6 space-y-6">
                  <div className="grid grid-cols-2 gap-6">
                    <div className="col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-2">Nguồn Menu</label>
                      <select
                        value={form.type}
                        onChange={(e) => setForm(f => ({ ...f, type: e.target.value, table_id: null }))}
                        className="w-full border border-gray-300 rounded-xl px-4 py-3 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                      >
                        <option value="custom">Tùy biến (Custom)</option>
                        <option value="category">Danh mục sản phẩm</option>
                        <option value="topic">Chủ đề tin tức</option>
                        <option value="page">Trang tĩnh</option>
                      </select>
                    </div>

                    {form.type !== "custom" ? (
                      <div className="col-span-2">
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          {form.type === "category" && "Chọn danh mục"}
                          {form.type === "topic" && "Chọn chủ đề"}
                          {form.type === "page" && "Chọn trang"}
                        </label>
                        <select
                          value={form.table_id || ""}
                          onChange={(e) => setForm(f => ({ ...f, table_id: Number(e.target.value) }))}
                          className="w-full border border-gray-300 rounded-xl px-4 py-3 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                        >
                          <option value="">-- Chọn --</option>
                          {form.type === "category" && (categories?.data || categories)?.map((c) => (
                            <option key={c.id} value={c.id}>{c.name}</option>
                          ))}
                          {form.type === "topic" && (topics?.data || topics)?.map((t) => (
                            <option key={t.id} value={t.id}>{t.name}</option>
                          ))}
                          {form.type === "page" && (pages?.data || pages)?.map((p) => (
                            <option key={p.id} value={p.id}>{p.title || p.name}</option>
                          ))}
                        </select>
                      </div>
                    ) : (
                      <>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">Tên Menu</label>
                          <input
                            value={form.name}
                            onChange={(e) => setForm(f => ({ ...f, name: e.target.value }))}
                            className="w-full border border-gray-300 rounded-xl px-4 py-3 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                            placeholder="Nhập tên menu..."
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">Đường dẫn</label>
                          <input
                            value={form.link}
                            onChange={(e) => setForm(f => ({ ...f, link: e.target.value }))}
                            className="w-full border border-gray-300 rounded-xl px-4 py-3 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                            placeholder="/example-path"
                          />
                        </div>
                      </>
                    )}

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Menu Cha</label>
                      <select
                        value={form.parent_id}
                        onChange={(e) => setForm(f => ({ ...f, parent_id: Number(e.target.value) }))}
                        className="w-full border border-gray-300 rounded-xl px-4 py-3 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                      >
                        <option value={0}>Menu Gốc</option>
                        {menus.map((m) => (
                          <option key={m.id} value={m.id}>{m.name}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Thứ tự</label>
                      <input
                        type="number"
                        value={form.sort_order}
                        onChange={(e) => setForm(f => ({ ...f, sort_order: Number(e.target.value) }))}
                        className="w-full border border-gray-300 rounded-xl px-4 py-3 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                      />
                    </div>

                    <div className="col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-2">Trạng thái</label>
                      <select
                        value={form.status}
                        onChange={(e) => setForm(f => ({ ...f, status: Number(e.target.value) }))}
                        className="w-full border border-gray-300 rounded-xl px-4 py-3 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                      >
                        <option value={1}>Hiển thị</option>
                        <option value={0}>Ẩn</option>
                      </select>
                    </div>
                  </div>

                  <div className="flex items-center justify-end gap-3 pt-6 border-t border-gray-200">
                    <button
                      type="button"
                      onClick={() => setShowModal(false)}
                      className="px-6 py-3 border border-gray-300 rounded-xl text-gray-700 hover:bg-gray-50 transition-all duration-300"
                    >
                      Hủy bỏ
                    </button>
                    <button
                      type="submit"
                      className="px-8 py-3 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-xl hover:shadow-lg transition-all duration-300 shadow-md"
                    >
                      {modalMode === "create" ? "Tạo Menu" : "Cập nhật"}
                    </button>
                  </div>
                </form>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}