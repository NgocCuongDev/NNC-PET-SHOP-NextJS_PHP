"use client";

import { useState, useEffect } from "react";
import { createMenu, getMenus } from "../../../api/apiMenu";
import { getCategories } from "../../../api/apiCategory";
import { getPages } from "../../../api/apiPost";
import { getTopics } from "../../../api/apiTopic";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  PlusCircle,
  Link as LinkIcon,
  FolderTree,
  ChevronRight,
  Sparkles,
  LayoutDashboard,
  Tag,
  FileText,
  Globe,
  ArrowLeft,
  CheckCircle2
} from "lucide-react";

export default function AdminMenuAdd() {
  const router = useRouter();
  const [form, setForm] = useState({
    type: "custom",
    name: "",
    link: "",
    table_id: null,
    parent_id: 0,
    sort_order: 0,
    status: 1,
  });

  const [categories, setCategories] = useState([]);
  const [topics, setTopics] = useState([]);
  const [pages, setPages] = useState([]);
  const [menus, setMenus] = useState([]);
  const [loading, setLoading] = useState(false);
  const [previewData, setPreviewData] = useState(null);
  const [initialLoading, setInitialLoading] = useState(true);

  // Helper function để xử lý response từ API
  const handleApiResponse = (response) => {
    if (Array.isArray(response)) {
      return response;
    }
    if (response && Array.isArray(response.data)) {
      return response.data;
    }
    if (response && response.success && Array.isArray(response.data)) {
      return response.data;
    }
    return [];
  };

  // Lấy dữ liệu nguồn
  useEffect(() => {
    (async () => {
      try {
        setInitialLoading(true);
        const [cats, tops, pgs, menuRes] = await Promise.all([
          getCategories(),
          getTopics(),
          getPages(),
          getMenus()
        ]);

        console.log("📊 API Responses:", { cats, tops, pgs, menuRes });

        // Xử lý response từ API
        setCategories(handleApiResponse(cats));
        setTopics(handleApiResponse(tops));
        setPages(handleApiResponse(pgs));
        setMenus(handleApiResponse(menuRes));
      } catch (error) {
        console.error("❌ Lỗi tải dữ liệu:", error);
      } finally {
        setInitialLoading(false);
      }
    })();
  }, []);

  // Cập nhật preview khi form thay đổi
  useEffect(() => {
    let preview = null;

    if (form.type === "custom") {
      preview = {
        name: form.name,
        link: form.link,
        type: "Tùy chỉnh"
      };
    } else if (form.table_id) {
      const sourceData = {
        category: categories.find(c => c.id === Number(form.table_id)),
        topic: topics.find(t => t.id === Number(form.table_id)),
        page: pages.find(p => p.id === Number(form.table_id))
      }[form.type];

      console.log("🔍 Source data search:", {
        type: form.type,
        table_id: form.table_id,
        categories: categories.length,
        topics: topics.length,
        pages: pages.length,
        found: sourceData
      });

      if (sourceData) {
        preview = {
          name: sourceData.name || sourceData.title,
          link: sourceData.slug ? `/${form.type}/${sourceData.slug}` : `/${form.type}/${sourceData.id}`,
          type: form.type.charAt(0).toUpperCase() + form.type.slice(1)
        };
      }
    }

    setPreviewData(preview);
  }, [form, categories, topics, pages]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    if (name === "type") {
      const resetForm = {
        ...form,
        type: value,
        table_id: value === "custom" ? 0 : null,
        name: value === "custom" ? form.name : "",
        link: value === "custom" ? form.link : "",
      };
      setForm(resetForm);
    } else {
      // Xử lý đặc biệt cho parent_id - cho phép giá trị 0
      if (name === "parent_id") {
        setForm({
          ...form,
          parent_id: value === "" ? 0 : Number(value),
        });
      } else {
        setForm({
          ...form,
          [name]: ["table_id", "sort_order", "status"].includes(name)
            ? Number(value)
            : value,
        });
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);

      // Validate dữ liệu
      if (form.type === "custom") {
        if (!form.name.trim()) {
          alert("Vui lòng nhập tên menu");
          return;
        }
        if (!form.link.trim()) {
          alert("Vui lòng nhập đường dẫn");
          return;
        }
      } else {
        if (!form.table_id) {
          alert(`Vui lòng chọn ${form.type === "category" ? "danh mục" : form.type === "topic" ? "chủ đề" : "trang"}`);
          return;
        }
      }

      // Đảm bảo parent_id luôn là số
      const payload = {
        type: form.type,
        table_id: form.type === "custom" ? 0 : form.table_id,
        parent_id: Number(form.parent_id) || 0,
        sort_order: Number(form.sort_order) || 0,
        status: Number(form.status) || 1,
      };

      // Thêm name và link cho custom menu
      if (form.type === "custom") {
        payload.name = form.name;
        payload.link = form.link;
      }

      console.log("📤 Final payload:", payload);
      const result = await createMenu(payload);

      if (result.error) {
        throw new Error(result.error);
      }

      // Hiệu ứng thành công
      setTimeout(() => {
        router.push("/admin/menu");
      }, 800);
    } catch (err) {
      console.error("❌ Lỗi thêm menu:", err);
      alert(err.message || "Có lỗi xảy ra khi thêm menu");
    } finally {
      setLoading(false);
    }
  };

  const getTypeIcon = (type) => {
    const icons = {
      custom: <Sparkles className="w-4 h-4" />,
      category: <FolderTree className="w-4 h-4" />,
      topic: <Tag className="w-4 h-4" />,
      page: <FileText className="w-4 h-4" />
    };
    return icons[type] || <Globe className="w-4 h-4" />;
  };

  const getTypeColor = (type) => {
    const colors = {
      custom: "from-purple-500 to-pink-500",
      category: "from-blue-500 to-cyan-500",
      topic: "from-green-500 to-emerald-500",
      page: "from-orange-500 to-red-500"
    };
    return colors[type] || "from-gray-500 to-gray-700";
  };

  if (initialLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 py-8 px-4 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Đang tải dữ liệu...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 py-8 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between mb-8"
        >
          <div className="flex items-center gap-4">
            <button
              onClick={() => router.back()}
              className="p-2 hover:bg-white rounded-xl transition-all duration-200 shadow-sm hover:shadow-md"
            >
              <ArrowLeft className="w-5 h-5 text-gray-600" />
            </button>
            <div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-gray-800 to-gray-600 bg-clip-text text-transparent">
                Thêm Menu Mới
              </h1>
              <p className="text-gray-500 mt-1">Tạo menu mới cho hệ thống của bạn</p>
            </div>
          </div>
          <div className="p-3 bg-white rounded-xl shadow-sm">
            <LayoutDashboard className="w-6 h-6 text-indigo-600" />
          </div>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Form Section */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            className="lg:col-span-2"
          >
            <div className="bg-white rounded-2xl shadow-xl p-8">
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Loại menu */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-3">
                    Loại Menu
                  </label>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    {["custom", "category", "topic", "page"].map((type) => (
                      <button
                        key={type}
                        type="button"
                        onClick={() => setForm({ ...form, type, table_id: null })}
                        className={`p-4 rounded-xl border-2 transition-all duration-200 ${form.type === type
                          ? `border-transparent bg-gradient-to-r ${getTypeColor(type)} text-white shadow-lg scale-105`
                          : "border-gray-200 bg-white text-gray-600 hover:border-gray-300 hover:shadow-md"
                          }`}
                      >
                        <div className="flex flex-col items-center gap-2">
                          {getTypeIcon(type)}
                          <span className="text-sm font-medium capitalize">
                            {type === "custom" ? "Tùy chỉnh" :
                              type === "category" ? "Danh mục" :
                                type === "topic" ? "Chủ đề" : "Trang"}
                          </span>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Menu cha */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Menu Cha
                    </label>
                    <select
                      name="parent_id"
                      value={form.parent_id}
                      onChange={handleChange}
                      className="w-full border border-gray-200 rounded-xl p-3 focus:ring-2 focus:ring-indigo-200 focus:border-indigo-500 transition-all duration-200"
                    >
                      <option value={0}>-- Không có menu cha --</option>
                      {menus.map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Thứ tự */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Thứ tự hiển thị
                    </label>
                    <input
                      type="number"
                      name="sort_order"
                      value={form.sort_order}
                      onChange={handleChange}
                      className="w-full border border-gray-200 rounded-xl p-3 focus:ring-2 focus:ring-indigo-200 focus:border-indigo-500 transition-all duration-200"
                      placeholder="Nhập số thứ tự"
                      min="0"
                    />
                  </div>
                </div>

                {/* Nội dung theo loại */}
                <AnimatePresence mode="wait">
                  {form.type === "custom" && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      className="space-y-4"
                    >
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                          <label className="block text-sm font-semibold text-gray-700 mb-2">
                            Tên menu *
                          </label>
                          <input
                            name="name"
                            value={form.name}
                            onChange={handleChange}
                            className="w-full border border-gray-200 rounded-xl p-3 focus:ring-2 focus:ring-indigo-200 focus:border-indigo-500 transition-all duration-200"
                            placeholder="Nhập tên menu..."
                            required
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-semibold text-gray-700 mb-2">
                            Đường dẫn *
                          </label>
                          <input
                            name="link"
                            value={form.link}
                            onChange={handleChange}
                            className="w-full border border-gray-200 rounded-xl p-3 focus:ring-2 focus:ring-indigo-200 focus:border-indigo-500 transition-all duration-200"
                            placeholder="/duong-dan"
                            required
                          />
                        </div>
                      </div>
                    </motion.div>
                  )}

                  {["category", "topic", "page"].includes(form.type) && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                    >
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Chọn {form.type === "category" ? "Danh mục" :
                          form.type === "topic" ? "Chủ đề" : "Trang"} *
                      </label>
                      <select
                        name="table_id"
                        value={form.table_id || ""}
                        onChange={handleChange}
                        className="w-full border border-gray-200 rounded-xl p-3 focus:ring-2 focus:ring-indigo-200 focus:border-indigo-500 transition-all duration-200"
                        required
                      >
                        <option value="">-- Chọn {form.type === "category" ? "danh mục" :
                          form.type === "topic" ? "chủ đề" : "trang"} --</option>
                        {(form.type === "category" ? categories :
                          form.type === "topic" ? topics : pages).map((item) => (
                            <option key={item.id} value={item.id}>
                              {item.name || item.title}
                            </option>
                          ))}
                      </select>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Trạng thái */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-3">
                    Trạng thái
                  </label>
                  <div className="flex gap-4">
                    {[
                      { value: 1, label: "Hiển thị", color: "bg-green-500" },
                      { value: 0, label: "Ẩn", color: "bg-gray-400" }
                    ].map((option) => (
                      <button
                        key={option.value}
                        type="button"
                        onClick={() => setForm({ ...form, status: option.value })}
                        className={`flex items-center gap-2 px-4 py-3 rounded-xl border-2 transition-all duration-200 ${form.status === option.value
                          ? "border-green-500 bg-green-50 text-green-700"
                          : "border-gray-200 bg-white text-gray-600 hover:border-gray-300"
                          }`}
                      >
                        <div className={`w-3 h-3 rounded-full ${option.color}`} />
                        <span className="font-medium">{option.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Submit Button */}
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  type="submit"
                  disabled={loading}
                  className="w-full py-4 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-semibold shadow-lg hover:shadow-xl transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3"
                >
                  {loading ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      Đang tạo menu...
                    </>
                  ) : (
                    <>
                      <PlusCircle className="w-5 h-5" />
                      Thêm Menu Mới
                    </>
                  )}
                </motion.button>
              </form>
            </div>
          </motion.div>

          {/* Preview Section */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="space-y-6"
          >
            {/* Preview Card */}
            <div className="bg-white rounded-2xl shadow-xl p-6 sticky top-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-green-500" />
                Xem trước Menu
              </h3>

              {previewData ? (
                <div className="space-y-4">
                  <div className="p-4 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl border border-blue-200">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium text-gray-600">Tên menu:</span>
                      <span className="text-sm font-semibold text-gray-800">{previewData.name}</span>
                    </div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium text-gray-600">Loại:</span>
                      <span className="text-sm font-semibold text-blue-600">{previewData.type}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-gray-600">Đường dẫn:</span>
                      <span className="text-sm font-semibold text-green-600 truncate max-w-[120px]">
                        {previewData.link}
                      </span>
                    </div>
                  </div>

                  <div className="p-3 bg-gray-50 rounded-lg border">
                    <div className="text-xs text-gray-500 space-y-1">
                      <div className="flex justify-between">
                        <span>Trạng thái:</span>
                        <span className={`font-medium ${form.status === 1 ? 'text-green-600' : 'text-gray-600'}`}>
                          {form.status === 1 ? '🟢 Hiển thị' : '⚫ Ẩn'}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span>Thứ tự:</span>
                        <span className="font-medium">{form.sort_order || 0}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Menu cha:</span>
                        <span className="font-medium">
                          {form.parent_id === 0 ? 'Không có' : menus.find(m => m.id === form.parent_id)?.name}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-center py-8 text-gray-400">
                  <LinkIcon className="w-12 h-12 mx-auto mb-3 opacity-50" />
                  <p className="text-sm">Chọn loại menu và điền thông tin để xem trước</p>
                </div>
              )}
            </div>

            {/* Quick Stats */}
            <div className="bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl shadow-xl p-6 text-white">
              <h3 className="font-semibold mb-4">Thống kê nhanh</h3>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm opacity-90">Tổng menu:</span>
                  <span className="font-semibold">{menus.length}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm opacity-90">Danh mục:</span>
                  <span className="font-semibold">{categories.length}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm opacity-90">Chủ đề:</span>
                  <span className="font-semibold">{topics.length}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm opacity-90">Trang:</span>
                  <span className="font-semibold">{pages.length}</span>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}