// src/app/(admin)/category/page.js
"use client";

import { useState, useEffect } from "react";
import {
  Search,
  PlusCircle,
  Edit2,
  Trash2,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { IMAGE_URL } from "../../../config";
import { useRouter, usePathname } from "next/navigation";
import toast from "react-hot-toast";
import adminApi from "../../api/adminConfig"; // 🎯 IMPORT adminConfig

export default function CategoryManager() {
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(false);
  const [filterStatus, setFilterStatus] = useState("all");
  const [showForm, setShowForm] = useState(false);
  const [editData, setEditData] = useState(null);
  const [form, setForm] = useState({
    name: "",
    slug: "",
    description: "",
    image: null,
  });
  const router = useRouter();
  const pathname = usePathname();

  // ✅ Fetch category list - DÙNG adminApi
  const fetchCategories = async () => {
    setLoading(true);
    try {
      console.log("📡 Đang gọi API categories...");
      const res = await adminApi.get("category", {
        params: { 
          page, 
          search: search || undefined, 
          status: filterStatus !== 'all' ? filterStatus : undefined 
        },
      });
      
      console.log("✅ Categories response:", res.data);
      const raw = res.data;
      
      // Xử lý dữ liệu pagination
      if (raw.data) {
        setCategories(raw.data);
        setTotalPages(raw.last_page || 1);
      } else if (Array.isArray(raw)) {
        setCategories(raw);
        setTotalPages(1);
      } else {
        setCategories([]);
        setTotalPages(1);
      }
    } catch (err) {
      console.error("❌ Lỗi lấy categories:", err);
      toast.error("Không thể tải danh sách danh mục");
      setCategories([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, [page, search, filterStatus]);

  // ✅ Create category
  const handleCreate = async (e) => {
    e.preventDefault();
    const fd = new FormData();
    fd.append("name", form.name);
    fd.append("slug", form.slug);
    fd.append("description", form.description || "");
    if (form.image) fd.append("image", form.image);

    try {
      console.log("📤 Đang tạo category...");
      await adminApi.post("category", fd, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      
      toast.success("Thêm danh mục thành công!");
      setShowForm(false);
      setForm({ name: "", slug: "", description: "", image: null });
      fetchCategories();
    } catch (err) {
      console.error("❌ Lỗi tạo category:", err);
      toast.error(err.response?.data?.message || "Lỗi khi thêm danh mục");
    }
  };

  // ✅ Update category
  const handleUpdate = async (e) => {
    e.preventDefault();
    const fd = new FormData();
    fd.append("name", form.name);
    fd.append("slug", form.slug);
    fd.append("description", form.description || "");
    if (form.image) fd.append("image", form.image);
    fd.append("_method", "PUT"); // 🎯 QUAN TRỌNG: cho Laravel

    try {
      console.log("📤 Đang cập nhật category...");
      await adminApi.post(`category/${editData.id}`, fd, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      
      toast.success("Cập nhật danh mục thành công!");
      setShowForm(false);
      setEditData(null);
      setForm({ name: "", slug: "", description: "", image: null });
      fetchCategories();
    } catch (err) {
      console.error("❌ Lỗi cập nhật category:", err);
      toast.error(err.response?.data?.message || "Lỗi khi cập nhật danh mục");
    }
  };

  const handleDelete = async (id) => {
    if (!confirm("Bạn có chắc chắn muốn xóa danh mục này?")) return;

    try {
      await adminApi.delete(`category/${id}`);
      toast.success("Xóa danh mục thành công!");
      fetchCategories();
    } catch (err) {
      toast.error(err.response?.data?.message || "Xóa thất bại!");
    }
  };

  const openEdit = (cat) => {
    setEditData(cat);
    setForm({
      name: cat.name,
      slug: cat.slug,
      description: cat.description || "",
      image: null,
    });
    setShowForm(true);
  };

  const openCreate = () => {
    setEditData(null);
    setForm({
      name: "",
      slug: "",
      description: "",
      image: null,
    });
    setShowForm(true);
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <h1 className="text-3xl font-extrabold bg-gradient-to-r from-indigo-600 via-purple-500 to-cyan-500 bg-clip-text text-transparent drop-shadow-sm">
          Quản lý Danh Mục
        </h1>

        <div className="flex gap-2">
          <div className="relative">
            <input
              placeholder="Tìm kiếm danh mục..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-11 pr-4 py-2 rounded-2xl border border-indigo-200 shadow-sm focus:ring-2 focus:ring-indigo-400 focus:border-indigo-400 outline-none bg-white/70 backdrop-blur"
            />
            <Search className="absolute left-3 top-2.5 text-gray-400" size={18} />
          </div>
          <button
            onClick={() => router.push(`${pathname}/create`)}
            className="px-5 py-2 rounded-2xl bg-gradient-to-r from-indigo-600 via-purple-500 to-cyan-500 text-white shadow-lg hover:shadow-xl hover:scale-105 active:scale-95 transition-all flex items-center gap-2 font-medium"
          >
            <PlusCircle size={20} /> Thêm danh mục
          </button>
        </div>
      </div>

      {/* Filter */}
      <div className="flex justify-end mb-4">
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="border rounded-2xl px-4 py-2 text-sm shadow-sm focus:ring-2 focus:ring-indigo-300 bg-white/70 backdrop-blur"
        >
          <option value="all">Tất cả</option>
          <option value="1">Hoạt động</option>
          <option value="0">Ẩn</option>
        </select>
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-2xl shadow-xl bg-white/60 backdrop-blur-sm border border-indigo-100">
        <table className="w-full text-sm text-left">
          <thead className="bg-gradient-to-r from-indigo-50 to-cyan-50 text-indigo-700">
            <tr>
              {["ID", "Hình ảnh", "Tên", "Slug", "Mô tả", "Trạng thái", "Thao tác"].map((h) => (
                <th key={h} className="p-4 font-semibold">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan="7" className="text-center p-6">Đang tải...</td></tr>
            ) : categories.length === 0 ? (
              <tr><td colSpan="7" className="text-center p-6">Không có dữ liệu</td></tr>
            ) : (
              categories.map((cat, idx) => (
                <tr
                  key={cat.id}
                  className={`transition hover:bg-indigo-50 ${idx % 2 ? "bg-white/40" : "bg-white/70"}`}
                >
                  <td className="p-4">{cat.id}</td>
                  <td className="p-4">
                    <img
                      src={cat.image ? `${IMAGE_URL}/${cat.image}` : `${IMAGE_URL}/no-category.png`}
                      alt={cat.name}
                      className="w-14 h-14 rounded-xl object-cover shadow-md"
                      onError={(e) => {
                        e.target.src = `${IMAGE_URL}/no-category.png`;
                      }}
                    />
                  </td>
                  <td className="p-4 font-medium">{cat.name}</td>
                  <td className="p-4 text-gray-500">{cat.slug}</td>
                  <td className="p-4 max-w-xs truncate">{cat.description}</td>
                  <td className="p-4">
                    {cat.status ? (
                      <span className="px-3 py-1 rounded-full bg-green-100 text-green-600 text-xs font-semibold">
                        Hoạt động
                      </span>
                    ) : (
                      <span className="px-3 py-1 rounded-full bg-red-100 text-red-600 text-xs font-semibold">
                        Ẩn
                      </span>
                    )}
                  </td>
                  <td className="p-4 flex justify-end gap-2">
                    <button
                      onClick={() => router.push(`${pathname}/update/${cat.slug}`)}
                      className="p-2 rounded-xl hover:bg-indigo-100 transition"
                    >
                      <Edit2 className="text-indigo-600" size={18} />
                    </button>
                    <button
                      onClick={() => handleDelete(cat.id)}
                      className="p-2 rounded-xl hover:bg-red-100 transition"
                    >
                      <Trash2 className="text-red-500" size={18} />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-center items-center gap-4 mt-8">
          <button
            onClick={() => setPage((p) => Math.max(p - 1, 1))}
            disabled={page === 1}
            className="px-3 py-1 border rounded-full disabled:opacity-40 hover:bg-indigo-50"
          >
            <ChevronLeft size={18} />
          </button>
          <span className="font-medium text-indigo-700">
            Trang {page} / {totalPages}
          </span>
          <button
            onClick={() => setPage((p) => Math.min(p + 1, totalPages))}
            disabled={page === totalPages}
            className="px-3 py-1 border rounded-full disabled:opacity-40 hover:bg-indigo-50"
          >
            <ChevronRight size={18} />
          </button>
        </div>
      )}

      {/* Modal Form */}
      {showForm && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/40 backdrop-blur-sm z-50">
          <div className="bg-white/90 backdrop-blur rounded-3xl p-8 w-full max-w-lg shadow-2xl relative">
            <h2 className="text-2xl font-bold mb-6 text-center bg-gradient-to-r from-indigo-600 to-cyan-500 bg-clip-text text-transparent">
              {editData ? "Cập nhật Danh Mục" : "Thêm Danh Mục"}
            </h2>
            <form onSubmit={editData ? handleUpdate : handleCreate} className="space-y-4">
              <input
                placeholder="Tên danh mục *"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
                className="w-full border rounded-2xl px-4 py-3 shadow-sm focus:ring-2 focus:ring-indigo-300"
              />
              <input
                placeholder="Slug *"
                value={form.slug}
                onChange={(e) => setForm({ ...form, slug: e.target.value })}
                required
                className="w-full border rounded-2xl px-4 py-3 shadow-sm focus:ring-2 focus:ring-indigo-300"
              />
              <textarea
                placeholder="Mô tả"
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="w-full border rounded-2xl px-4 py-3 shadow-sm focus:ring-2 focus:ring-indigo-300 min-h-[90px]"
              />
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setForm({ ...form, image: e.target.files[0] })}
                className="w-full border rounded-2xl px-4 py-3 shadow-sm"
              />
              <div className="flex justify-end gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="px-6 py-2 rounded-2xl border border-gray-300 hover:bg-gray-100 shadow-sm"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 rounded-2xl bg-gradient-to-r from-indigo-600 via-purple-500 to-cyan-500 text-white shadow-lg hover:shadow-xl hover:scale-105 transition-all"
                >
                  {editData ? "Cập nhật" : "Thêm"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}