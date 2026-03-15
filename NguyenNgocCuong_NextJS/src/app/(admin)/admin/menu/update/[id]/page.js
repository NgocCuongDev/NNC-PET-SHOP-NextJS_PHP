"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import toast from "react-hot-toast";
import { updateMenu, getMenu, getMenus } from "../../../../api/apiMenu";

// 📌 SVG Icons thay thế
const ChevronLeftIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
  </svg>
);

const CheckCircleIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
  </svg>
);

const ExclamationCircleIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
  </svg>
);

const ChevronDownIcon = () => (
  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
  </svg>
);

export default function UpdateMenuForm() {
  const router = useRouter();
  const { id } = useParams();

  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [menu, setMenu] = useState({
    name: "",
    link: "",
    parent_id: "",
    sort_order: "",
    status: 1,
  });
  
  const [parentMenus, setParentMenus] = useState([]);
  const [showParentDropdown, setShowParentDropdown] = useState(false);
  const [showLinkHelper, setShowLinkHelper] = useState(false);

  // 📌 Hàm kiểm tra vòng lặp menu cha-con
  const checkMenuCycle = (currentMenuId, selectedParentId, allMenus) => {
    if (!selectedParentId || selectedParentId === "") return false;
    
    let currentParent = parseInt(selectedParentId);
    const visited = new Set([parseInt(currentMenuId)]);
    
    // Theo dõi đường đi để debug
    const path = [currentMenuId];
    
    while (currentParent) {
      if (visited.has(currentParent)) {
        console.log("🚫 Phát hiện vòng lặp menu:", path);
        return true; // Phát hiện vòng lặp
      }
      
      visited.add(currentParent);
      path.push(currentParent);
      
      const parentMenu = allMenus.find(menu => menu.id === currentParent);
      if (!parentMenu || !parentMenu.parent_id) break;
      
      currentParent = parentMenu.parent_id;
    }
    
    return false;
  };

  // 📌 Load danh sách menu cha (cho phép tất cả menu)
  const loadParentMenus = async () => {
    try {
      const result = await getMenus({ per_page: 100 });
      const menus = result.data || [];
      
      // ✅ Cho phép tất cả menu (bao gồm cả menu hiện tại)
      setParentMenus(menus);
    } catch (err) {
      console.error("❌ Lỗi load danh sách menu cha:", err);
    }
  };

  // 📌 Load dữ liệu menu theo id
  useEffect(() => {
    if (!id) return;
    
    const fetchData = async () => {
      try {
        setFetching(true);
        
        // Load song song menu hiện tại và danh sách menu cha
        const [menuData] = await Promise.all([
          getMenu(id),
          loadParentMenus()
        ]);
        
        console.log("📥 Menu data received:", menuData);
        
        // Xử lý dữ liệu từ API
        setMenu({
          name: menuData.name || "",
          link: menuData.link || "",
          parent_id: menuData.parent_id === null || menuData.parent_id === undefined ? "" : String(menuData.parent_id),
          sort_order: menuData.sort_order === null || menuData.sort_order === undefined ? "" : String(menuData.sort_order),
          status: menuData.status ?? 1,
        });
        
      } catch (err) {
        console.error("❌ Lỗi load dữ liệu:", err);
        toast.error(err.message || "Không tìm thấy menu!");
      } finally {
        setFetching(false);
      }
    };
    
    fetchData();
  }, [id]);

  // 📌 Lấy tên menu cha dựa trên parent_id
  const getParentName = () => {
    if (menu.parent_id === "" || menu.parent_id === "0") return "Không có";
    
    const parentMenu = parentMenus.find(item => item.id === parseInt(menu.parent_id));
    return parentMenu ? `${parentMenu.name} (ID: ${parentMenu.id})` : `Menu #${menu.parent_id}`;
  };

  // 📌 Handle chọn menu cha với validation
  const handleSelectParent = (parentId, parentName) => {
    const selectedParentId = String(parentId);
    
    // ✅ Cho phép chọn chính mình nhưng cảnh báo
    if (parseInt(selectedParentId) === parseInt(id)) {
      if (!confirm("⚠️  Bạn đang chọn chính menu này làm menu cha. Điều này có thể tạo vòng lặp. Bạn có chắc chắn?")) {
        return;
      }
    }
    
    // ✅ Kiểm tra vòng lặp menu
    if (checkMenuCycle(parseInt(id), parseInt(selectedParentId), parentMenus)) {
      toast.error("❌ Không thể chọn menu cha này vì sẽ tạo vòng lặp!");
      return;
    }
    
    setMenu(prev => ({ ...prev, parent_id: selectedParentId }));
    setShowParentDropdown(false);
  };

  // 📌 Handle xóa menu cha
  const handleClearParent = () => {
    setMenu(prev => ({ ...prev, parent_id: "" }));
  };

  // 📌 Handle input
  const handleChange = (field, value) => {
    setMenu((prev) => ({ ...prev, [field]: value }));
  };

  // 📌 Submit update với validation đầy đủ
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      // ✅ Validation: Không cho phép chọn chính mình làm menu cha
      if (menu.parent_id && parseInt(menu.parent_id) === parseInt(id)) {
        toast.error("❌ Không thể chọn chính mình làm menu cha!");
        setLoading(false);
        return;
      }
      
      // ✅ Validation: Kiểm tra vòng lặp menu
      if (menu.parent_id && checkMenuCycle(parseInt(id), parseInt(menu.parent_id), parentMenus)) {
        toast.error("❌ Không thể tạo vòng lặp menu cha - con!");
        setLoading(false);
        return;
      }

      // Chuẩn bị payload
      const payload = {
        name: menu.name,
        link: menu.link,
        parent_id: menu.parent_id === "" ? null : Number(menu.parent_id),
        sort_order: menu.sort_order === "" ? 0 : Number(menu.sort_order),
        status: menu.status,
      };

      console.log("🚀 Sending update payload:", payload);

      const result = await updateMenu(id, payload);
      toast.success(result.message || "🎉 Cập nhật menu thành công!");
      router.push("/admin/menu");
    } catch (err) {
      console.error("❌ Update error:", err);
      toast.error(err.message || "Cập nhật thất bại!");
    } finally {
      setLoading(false);
    }
  };

  // 📌 Quick link suggestions
  const quickLinks = [
    { label: "Trang chủ", value: "/" },
    { label: "Giới thiệu", value: "/about" },
    { label: "Liên hệ", value: "/contact" },
    { label: "Blog", value: "/blog" },
    { label: "Sản phẩm", value: "/products" },
    { label: "Dịch vụ", value: "/services" },
  ];

  if (fetching) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="bg-white/80 backdrop-blur-xl rounded-3xl p-12 shadow-2xl border border-white/20">
          <div className="flex flex-col items-center space-y-4">
            <div className="relative">
              <div className="w-16 h-16 border-4 border-indigo-200 border-t-indigo-500 rounded-full animate-spin"></div>
            </div>
            <p className="text-gray-600 font-medium">Đang tải dữ liệu menu...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <button
            onClick={() => router.push("/admin/menu")}
            className="flex items-center text-gray-600 hover:text-gray-800 transition-colors mb-4 group"
          >
            <ChevronLeftIcon />
            <span className="ml-1">Quay lại danh sách</span>
          </button>
          
          <div className="bg-white/70 backdrop-blur-xl rounded-2xl p-6 shadow-lg border border-white/50">
            <h1 className="text-3xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
              Cập nhật Menu
            </h1>
            <p className="text-gray-600 mt-2">Chỉnh sửa thông tin menu #{id}</p>
          </div>
        </div>

        {/* Main Form */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Form Section */}
          <div className="lg:col-span-3">
            <div className="bg-white/80 backdrop-blur-xl shadow-2xl rounded-3xl p-8 border border-white/20">
              <form onSubmit={handleSubmit} className="space-y-8">
                {/* Name Field */}
                <div className="space-y-3">
                  <label htmlFor="name" className="flex items-center text-sm font-semibold text-gray-700">
                    Tên menu
                    <span className="text-red-400 ml-1">*</span>
                    <CheckCircleIcon />
                  </label>
                  <input
                    id="name"
                    type="text"
                    value={menu.name}
                    onChange={(e) => handleChange("name", e.target.value)}
                    required
                    className="w-full border border-gray-200 rounded-2xl px-5 py-4 text-gray-800 focus:outline-none focus:ring-4 focus:ring-indigo-200 focus:border-indigo-400 transition-all duration-300 bg-white/50 backdrop-blur-sm"
                    placeholder="Nhập tên menu hiển thị..."
                  />
                </div>

                {/* Link Field */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <label htmlFor="link" className="flex items-center text-sm font-semibold text-gray-700">
                      Đường dẫn
                      <span className="text-red-400 ml-1">*</span>
                    </label>
                    <button
                      type="button"
                      onClick={() => setShowLinkHelper(!showLinkHelper)}
                      className="text-sm text-indigo-600 hover:text-indigo-700 font-medium"
                    >
                      {showLinkHelper ? "Ẩn gợi ý" : "Hiện gợi ý"}
                    </button>
                  </div>
                  
                  <input
                    id="link"
                    type="text"
                    value={menu.link}
                    onChange={(e) => handleChange("link", e.target.value)}
                    required
                    className="w-full border border-gray-200 rounded-2xl px-5 py-4 text-gray-800 focus:outline-none focus:ring-4 focus:ring-indigo-200 focus:border-indigo-400 transition-all duration-300 bg-white/50 backdrop-blur-sm font-mono"
                    placeholder="/duong-dan"
                  />
                  
                  {showLinkHelper && (
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-2 p-4 bg-blue-50 rounded-2xl border border-blue-200">
                      {quickLinks.map((link, index) => (
                        <button
                          key={index}
                          type="button"
                          onClick={() => handleChange("link", link.value)}
                          className="text-left p-3 rounded-xl bg-white hover:bg-blue-100 border border-blue-200 transition-colors"
                        >
                          <div className="font-medium text-gray-800">{link.label}</div>
                          <div className="text-sm text-gray-600 font-mono">{link.value}</div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Parent ID and Sort Order Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Parent ID - Dropdown mới */}
                  <div className="space-y-3">
                    <label className="block text-sm font-semibold text-gray-700">
                      Menu cha
                    </label>
                    
                    <div className="relative">
                      {/* Dropdown trigger */}
                      <button
                        type="button"
                        onClick={() => setShowParentDropdown(!showParentDropdown)}
                        className="w-full flex items-center justify-between border border-gray-200 rounded-2xl px-5 py-4 text-gray-800 focus:outline-none focus:ring-4 focus:ring-indigo-200 focus:border-indigo-400 transition-all duration-300 bg-white/50 backdrop-blur-sm hover:bg-white/70"
                      >
                        <span className={`${menu.parent_id === "" ? "text-gray-400" : "text-gray-800"}`}>
                          {menu.parent_id === "" ? "Chọn menu cha..." : getParentName()}
                        </span>
                        <ChevronDownIcon />
                      </button>

                      {/* Dropdown menu */}
                      {showParentDropdown && (
                        <div className="absolute z-10 w-full mt-2 bg-white border border-gray-200 rounded-2xl shadow-2xl max-h-60 overflow-y-auto">
                          {/* Option "Không có menu cha" */}
                          <button
                            type="button"
                            onClick={() => handleSelectParent("", "Không có")}
                            className="w-full text-left px-5 py-3 hover:bg-gray-50 border-b border-gray-100 transition-colors"
                          >
                            <div className="font-medium text-gray-800">Không có menu cha</div>
                            <div className="text-sm text-gray-500">Menu cấp cao nhất</div>
                          </button>
                          
                          {/* Danh sách menu cha */}
                          {parentMenus.map((parentMenu) => (
                            <button
                              key={parentMenu.id}
                              type="button"
                              onClick={() => handleSelectParent(parentMenu.id, parentMenu.name)}
                              className={`w-full text-left px-5 py-3 hover:bg-indigo-50 transition-colors ${
                                String(menu.parent_id) === String(parentMenu.id) 
                                  ? "bg-indigo-50 border-l-4 border-indigo-500" 
                                  : ""
                              } ${
                                parentMenu.id === parseInt(id) 
                                  ? "bg-yellow-50 border-l-4 border-yellow-500" 
                                  : ""
                              }`}
                            >
                              <div className="font-medium text-gray-800 flex items-center">
                                {parentMenu.name}
                                {parentMenu.id === parseInt(id) && (
                                  <span className="ml-2 px-2 py-1 bg-yellow-100 text-yellow-800 text-xs rounded-full">
                                    Chính menu này
                                  </span>
                                )}
                              </div>
                              <div className="text-sm text-gray-500">ID: {parentMenu.id} • Link: {parentMenu.link}</div>
                            </button>
                          ))}
                          
                          {/* Nếu không có menu nào */}
                          {parentMenus.length === 0 && (
                            <div className="px-5 py-4 text-center text-gray-500">
                              Không có menu nào khác
                            </div>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Selected parent info và clear button */}
                    {menu.parent_id !== "" && (
                      <div className="flex items-center justify-between p-3 bg-green-50 rounded-xl border border-green-200">
                        <div className="flex-1">
                          <div className="text-sm font-medium text-green-800">Menu cha đã chọn:</div>
                          <div className="text-xs text-green-600">{getParentName()}</div>
                        </div>
                        <button
                          type="button"
                          onClick={handleClearParent}
                          className="px-3 py-1 text-xs bg-red-100 hover:bg-red-200 text-red-700 rounded-lg transition-colors"
                        >
                          Xóa
                        </button>
                      </div>
                    )}
                    
                    <p className="text-xs text-gray-500">Chọn menu cha từ danh sách (có thể chọn menu hiện tại)</p>
                  </div>

                  {/* Sort Order */}
                  <div className="space-y-3">
                    <label htmlFor="sort_order" className="block text-sm font-semibold text-gray-700">
                      Thứ tự hiển thị
                    </label>
                    <div className="flex gap-2">
                      <input
                        id="sort_order"
                        type="number"
                        value={menu.sort_order}
                        onChange={(e) => {
                          const val = e.target.value;
                          handleChange("sort_order", val);
                        }}
                        min="0"
                        className="flex-1 border border-gray-200 rounded-2xl px-5 py-4 text-gray-800 focus:outline-none focus:ring-4 focus:ring-indigo-200 focus:border-indigo-400 transition-all duration-300 bg-white/50 backdrop-blur-sm"
                        placeholder="0 - Mặc định"
                      />
                      <button
                        type="button"
                        onClick={() => handleChange("sort_order", "")}
                        className="px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-2xl text-sm font-medium transition-colors"
                      >
                        Xóa
                      </button>
                    </div>
                    <p className="text-xs text-gray-500">Số càng nhỏ càng hiển thị trước</p>
                  </div>
                </div>

                {/* Status */}
                <div className="space-y-3">
                  <label className="block text-sm font-semibold text-gray-700">
                    Trạng thái
                  </label>
                  <div className="flex gap-4">
                    <label className="flex items-center cursor-pointer">
                      <input
                        type="radio"
                        value={1}
                        checked={menu.status === 1}
                        onChange={(e) => handleChange("status", Number(e.target.value))}
                        className="sr-only"
                      />
                      <div className={`flex items-center px-6 py-3 rounded-2xl border-2 transition-all duration-300 ${
                        menu.status === 1 
                          ? "bg-green-50 border-green-400 text-green-700" 
                          : "bg-gray-50 border-gray-200 text-gray-600 hover:border-gray-300"
                      }`}>
                        <div className={`w-3 h-3 rounded-full mr-2 ${
                          menu.status === 1 ? "bg-green-400" : "bg-gray-300"
                        }`}></div>
                        Hiển thị
                      </div>
                    </label>
                    
                    <label className="flex items-center cursor-pointer">
                      <input
                        type="radio"
                        value={0}
                        checked={menu.status === 0}
                        onChange={(e) => handleChange("status", Number(e.target.value))}
                        className="sr-only"
                      />
                      <div className={`flex items-center px-6 py-3 rounded-2xl border-2 transition-all duration-300 ${
                        menu.status === 0 
                          ? "bg-red-50 border-red-400 text-red-700" 
                          : "bg-gray-50 border-gray-200 text-gray-600 hover:border-gray-300"
                      }`}>
                        <div className={`w-3 h-3 rounded-full mr-2 ${
                          menu.status === 0 ? "bg-red-400" : "bg-gray-300"
                        }`}></div>
                        Ẩn
                      </div>
                    </label>
                  </div>
                </div>

                {/* Submit Button */}
                <div className="pt-6">
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 hover:from-indigo-600 hover:via-purple-600 hover:to-pink-600 text-white font-semibold py-4 rounded-2xl shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all duration-300 disabled:opacity-50 disabled:transform-none disabled:hover:shadow-lg group"
                  >
                    {loading ? (
                      <div className="flex items-center justify-center">
                        <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin mr-2"></div>
                        Đang lưu thay đổi...
                      </div>
                    ) : (
                      <div className="flex items-center justify-center">
                        <CheckCircleIcon />
                        <span className="ml-2">💎 Cập nhật Menu</span>
                      </div>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1">
            <div className="space-y-6">
              {/* Info Card */}
              <div className="bg-white/80 backdrop-blur-xl rounded-2xl p-6 shadow-lg border border-white/20">
                <h3 className="font-semibold text-gray-800 mb-4 flex items-center">
                  <ExclamationCircleIcon />
                  <span className="ml-2">Thông tin</span>
                </h3>
                <div className="space-y-3 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">ID Menu:</span>
                    <span className="font-mono font-semibold text-gray-800">#{id}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Menu cha:</span>
                    <span className="font-semibold text-gray-800 text-right max-w-[120px] truncate">
                      {getParentName()}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Thứ tự:</span>
                    <span className="font-mono font-semibold text-gray-800">
                      {menu.sort_order === "" ? "0" : menu.sort_order}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Trạng thái:</span>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      menu.status === 1 
                        ? "bg-green-100 text-green-800" 
                        : "bg-red-100 text-red-800"
                    }`}>
                      {menu.status === 1 ? "Đang hiển thị" : "Đang ẩn"}
                    </span>
                  </div>
                </div>
              </div>

              {/* Quick Tips */}
              <div className="bg-gradient-to-br from-blue-50 to-indigo-100 rounded-2xl p-6 shadow-lg border border-blue-200/50">
                <h3 className="font-semibold text-gray-800 mb-3">💡 Mẹo nhanh</h3>
                <ul className="space-y-2 text-sm text-gray-600">
                  <li className="flex items-start">
                    <div className="w-2 h-2 bg-blue-400 rounded-full mt-1.5 mr-2"></div>
                    Có thể chọn menu hiện tại làm menu cha
                  </li>
                  <li className="flex items-start">
                    <div className="w-2 h-2 bg-blue-400 rounded-full mt-1.5 mr-2"></div>
                    Thứ tự nhỏ hiển thị trước
                  </li>
                  <li className="flex items-start">
                    <div className="w-2 h-2 bg-blue-400 rounded-full mt-1.5 mr-2"></div>
                    Hệ thống tự động chặn vòng lặp menu
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}