// app/(site)/_components/Header.js
"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { toast } from "react-hot-toast";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import { useMenu } from "../context/MenuContext";
import { Search, Heart, User, ShoppingCart, Store, ChevronDown, Menu, X, LogOut, ChevronLeft, ChevronRight } from "lucide-react";
import axios from "axios";
import DynamicMenu from "./DynamicMenu";

// 🎯 Import config
const IMAGE_URL = process.env.NEXT_PUBLIC_IMAGE_URL || "http://127.0.0.1:8000/storage/";
const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000/api";

export default function Header() {
  const router = useRouter();
  const { cart, clearCart } = useCart();
  const { menus } = useMenu();
  const { user, logout, isAuthenticated } = useAuth();
  const cartCount = cart.reduce((sum, p) => sum + p.qty, 0);

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(false);
  const [totalResults, setTotalResults] = useState(0);
  const itemsPerPage = 5;

  // 🎯 Hàm lấy avatar URL
  const getAvatarUrl = (avatar) => {
    if (!avatar) return "/images/default-avatar.png";
    if (avatar.startsWith('http')) return avatar;
    if (avatar.startsWith('uploads/')) {
      return `${IMAGE_URL}${avatar}`;
    }
    return avatar;
  };

  // 🎯 Hàm format URL ảnh sản phẩm
  const getProductImageUrl = (thumbnail) => {
    if (!thumbnail) return "/images/placeholder.png";
    if (thumbnail.startsWith('http')) return thumbnail;
    if (thumbnail.startsWith('uploads/')) {
      return `${IMAGE_URL}${thumbnail}`;
    }
    return `${IMAGE_URL}${thumbnail}`;
  };

  // 🎯 Hàm format dữ liệu sản phẩm từ API
  const formatProductFromApi = (product) => {
    const imageUrl = getProductImageUrl(product.thumbnail);
    const price = product.price_sale ? Number(product.price_sale) : Number(product.price_buy);
    const oldPrice = product.price_sale ? Number(product.price_buy) : null;

    return {
      id: product.id,
      name: product.name,
      slug: product.slug,
      image: imageUrl,
      price: price,
      oldPrice: oldPrice,
      category: product.category?.name || product.category_name || 'Không có danh mục',
      has_sale: !!product.price_sale,
      original_price: Number(product.price_buy),
      sale_price: product.price_sale ? Number(product.price_sale) : null
    };
  };

  // 🎯 Search fetch với API thực tế
useEffect(() => {
  if (!searchQuery.trim()) {
    setSearchResults([]);
    setTotalPages(1);
    setCurrentPage(1);
    setTotalResults(0);
    return;
  }

  const fetchResults = async () => {
    setLoading(true);
    try {
      // 🎯 THỬ CẢ 2 URL ĐỂ TEST
      let res;
      
      try {
        // Thử URL mới trước
        res = await axios.get(`${API_URL}/products/public-search`, {
          params: {
            search: searchQuery,
            page: currentPage,
            per_page: itemsPerPage
          }
        });
        console.log("🔍 Dữ liệu search từ PUBLIC API:", res.data);
      } catch (firstErr) {
        // Nếu URL mới lỗi, thử URL cũ
        console.log("🔄 Thử URL cũ...");
        res = await axios.get(`${API_URL}/product/search`, {
          params: {
            search: searchQuery,
            page: currentPage,
            per_page: itemsPerPage
          }
        });
        console.log("🔍 Dữ liệu search từ OLD API:", res.data);
      }

      // Xử lý response theo nhiều định dạng có thể có
      let products = [];
      let pagination = {
        last_page: 1,
        total: 0
      };

      if (res.data && Array.isArray(res.data.data)) {
        // Format: { data: [], pagination: {} }
        products = res.data.data;
        pagination = {
          last_page: res.data.last_page || res.data.pagination?.last_page || 1,
          total: res.data.total || res.data.pagination?.total || products.length
        };
      } else if (Array.isArray(res.data)) {
        // Format: [] (array trực tiếp)
        products = res.data;
        pagination = {
          last_page: 1,
          total: res.data.length
        };
      } else if (res.data && res.data.products && Array.isArray(res.data.products)) {
        // Format: { products: [], pagination: {} }
        products = res.data.products;
        pagination = {
          last_page: res.data.pagination?.last_page || res.data.pagination?.total_pages || 1,
          total: res.data.pagination?.total || products.length
        };
      }

      const formattedProducts = products.map(formatProductFromApi);

      setSearchResults(formattedProducts);
      setTotalPages(pagination.last_page);
      setTotalResults(pagination.total);

    } catch (err) {
      console.error("Search API error:", err);
      
      // NẾU API SEARCH LỖI, DÙNG FALLBACK
      await fallbackSearch();
    } finally {
      setLoading(false);
    }
  };

  // Hàm fallback search - sử dụng API lấy tất cả sản phẩm
  const fallbackSearch = async () => {
    try {
      console.log("🔄 Sử dụng fallback search...");
      
      const fallbackRes = await axios.get(`${API_URL}/product-all/100`);
      console.log("📦 Dữ liệu fallback:", fallbackRes.data);

      // Xử lý nhiều định dạng response có thể có
      let allProducts = [];
      
      if (fallbackRes.data && Array.isArray(fallbackRes.data.products)) {
        // Format: { products: [], pagination: {} }
        allProducts = fallbackRes.data.products;
      } else if (Array.isArray(fallbackRes.data)) {
        // Format: [] (array trực tiếp)
        allProducts = fallbackRes.data;
      } else if (fallbackRes.data && Array.isArray(fallbackRes.data.data)) {
        // Format: { data: [] }
        allProducts = fallbackRes.data.data;
      } else {
        console.error("❌ Không thể xác định định dạng dữ liệu fallback");
        setSearchResults([]);
        setTotalPages(1);
        setTotalResults(0);
        return;
      }

      console.log(`🔍 Tìm kiếm trong ${allProducts.length} sản phẩm...`);

      // Lọc sản phẩm theo từ khóa
      const filteredProducts = allProducts.filter(product => 
        product && product.name && 
        product.name.toLowerCase().includes(searchQuery.toLowerCase())
      );

      console.log(`✅ Tìm thấy ${filteredProducts.length} sản phẩm phù hợp`);

      const formattedProducts = filteredProducts.map(formatProductFromApi);
      
      // Phân trang thủ công
      const startIndex = (currentPage - 1) * itemsPerPage;
      const endIndex = startIndex + itemsPerPage;
      const paginatedResults = formattedProducts.slice(startIndex, endIndex);

      setSearchResults(paginatedResults);
      setTotalPages(Math.ceil(formattedProducts.length / itemsPerPage));
      setTotalResults(formattedProducts.length);

    } catch (fallbackErr) {
      console.error("Fallback search error:", fallbackErr);
      setSearchResults([]);
      setTotalPages(1);
      setTotalResults(0);
      toast.error("Lỗi tìm kiếm, vui lòng thử lại");
    }
  };

  const delayDebounce = setTimeout(fetchResults, 500);
  return () => clearTimeout(delayDebounce);
}, [searchQuery, currentPage]);
  // 🎯 Reset pagination khi search query thay đổi
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery]);

  // 🎯 Hàm xử lý logout
  const handleLogout = async () => {
    try {
      await logout();
      clearCart();
      toast.success("Đăng xuất thành công!");
      setUserDropdownOpen(false);
      setMobileMenuOpen(false);
      router.push("/");
    } catch (error) {
      console.error("Logout error:", error);
      toast.error("Đăng xuất thất bại!");
    }
  };

  const handleAccountClick = () => {
    if (isAuthenticated) {
      setUserDropdownOpen(!userDropdownOpen);
    } else {
      router.push("/dang-nhap");
    }
  };

  // 🎯 Hàm xử lý tìm kiếm
  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/tim-kiem?q=${encodeURIComponent(searchQuery)}`);
      setSearchQuery("");
      setSearchResults([]);
    }
  };

  // 🎯 Hàm chuyển trang
  const handlePageChange = (page) => {
    setCurrentPage(page);
  };

  const handleMobileMenuClose = () => {
    setMobileMenuOpen(false);
  };

  return (
    <header className="w-full font-sans shadow-md relative z-50">
      {/* Top bar */}
      <div className="bg-gradient-to-r from-green-800 to-green-600 text-white">
        <div className="max-w-7xl mx-auto flex items-center justify-between py-4 px-6">
          {/* Logo */}
          <div className="flex items-center space-x-4">
            <Link href="/" className="flex items-center space-x-4">
              <Image
                src="/images/logo.png"
                alt="Logo"
                width={80}
                height={80}
                className="object-contain rounded-full"
              />
              <div className="flex flex-col leading-tight">
                <span className="text-2xl font-extrabold tracking-wide flex items-center gap-1">
                  😻 NNC PET SHOP
                </span>
                <span className="text-xs uppercase tracking-widest text-green-100">
                  Ngôi Nhà Của Những Người Yêu Pet
                </span>
              </div>
            </Link>
          </div>

          {/* Search bar */}
          <div className="flex-1 mx-8 hidden md:block relative">
            <form onSubmit={handleSearchSubmit}>
              <input
                type="text"
                placeholder="Bạn tìm gì hôm nay? Nhập tên sản phẩm..."
                className="w-full rounded-full pl-5 pr-12 py-3 text-gray-800 bg-white shadow-lg border border-transparent focus:outline-none focus:border-green-400 focus:ring-2 focus:ring-green-400 transition"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <button
                type="submit"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-green-700 hover:text-green-900 transition-colors"
              >
                <Search size={22} />
              </button>
            </form>

            {/* Search Results Dropdown */}
            {searchQuery && (
              <div className="absolute top-full mt-2 w-full bg-white shadow-2xl rounded-xl border border-green-200 overflow-hidden z-50 max-h-96 overflow-y-auto">
                {/* Header */}
                <div className="bg-green-50 px-4 py-3 border-b border-green-100">
                  <div className="flex justify-between items-center">
                    <span className="font-semibold text-green-900">
                      Kết quả tìm kiếm
                    </span>
                    <span className="text-sm text-green-700 bg-green-100 px-2 py-1 rounded-full">
                      {totalResults} sản phẩm
                    </span>
                  </div>
                </div>

                {/* Loading State */}
                {loading ? (
                  <div className="p-6 text-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600 mx-auto"></div>
                    <p className="text-gray-500 mt-2">Đang tìm kiếm...</p>
                  </div>
                ) : searchResults.length === 0 ? (
                  <div className="p-6 text-center">
                    <Search size={32} className="mx-auto text-gray-400 mb-2" />
                    <p className="text-gray-500">Không tìm thấy sản phẩm phù hợp</p>
                    <p className="text-sm text-gray-400 mt-1">Thử với từ khóa khác</p>
                  </div>
                ) : (
                  <>
                    {/* Results List */}
                    <div className="max-h-64 overflow-y-auto">
                      {searchResults.map((item, idx) => (
                        <Link
                          key={idx}
                          href={`/chi-tiet-san-pham/${item.slug}`}
                          className="flex items-center gap-3 px-4 py-3 hover:bg-green-50 transition border-b border-green-100 last:border-b-0"
                          onClick={() => {
                            setSearchQuery("");
                            setSearchResults([]);
                          }}
                        >
                          {/* Product Image */}
                          <div className="flex-shrink-0">
                            <img
                              src={item.image}
                              alt={item.name}
                              className="w-12 h-12 object-cover rounded-lg bg-gray-100"
                              onError={(e) => {
                                e.target.src = "/images/placeholder.png";
                              }}
                            />
                          </div>

                          {/* Product Info */}
                          <div className="flex-1 min-w-0">
                            <div className="font-semibold text-green-900 truncate">
                              {item.name}
                            </div>
                            <div className="flex items-center gap-2 mt-1">
                              <span className="text-green-600 font-bold">
                                {new Intl.NumberFormat('vi-VN', {
                                  style: 'currency',
                                  currency: 'VND'
                                }).format(item.price || 0)}
                              </span>
                              {item.oldPrice && item.oldPrice > item.price && (
                                <span className="text-sm text-gray-500 line-through">
                                  {new Intl.NumberFormat('vi-VN', {
                                    style: 'currency',
                                    currency: 'VND'
                                  }).format(item.oldPrice)}
                                </span>
                              )}
                            </div>
                            {item.has_sale && (
                              <span className="inline-block bg-red-100 text-red-600 text-xs px-2 py-1 rounded mt-1">
                                🔥 Đang giảm giá
                              </span>
                            )}
                          </div>
                        </Link>
                      ))}
                    </div>

                    {/* Pagination */}
                    {totalPages > 1 && (
                      <div className="bg-gray-50 px-4 py-3 border-t border-green-100">
                        <div className="flex items-center justify-between">
                          {/* Previous Button */}
                          <button
                            onClick={() => handlePageChange(currentPage - 1)}
                            disabled={currentPage === 1}
                            className="flex items-center gap-1 px-3 py-1 text-sm text-green-700 hover:bg-green-100 rounded disabled:opacity-50 disabled:cursor-not-allowed transition"
                          >
                            <ChevronLeft size={16} />
                            Trước
                          </button>

                          {/* Page Info */}
                          <div className="flex items-center gap-2">
                            <span className="text-sm text-gray-600">
                              Trang <span className="font-semibold">{currentPage}</span> / {totalPages}
                            </span>
                          </div>

                          {/* Next Button */}
                          <button
                            onClick={() => handlePageChange(currentPage + 1)}
                            disabled={currentPage === totalPages}
                            className="flex items-center gap-1 px-3 py-1 text-sm text-green-700 hover:bg-green-100 rounded disabled:opacity-50 disabled:cursor-not-allowed transition"
                          >
                            Sau
                            <ChevronRight size={16} />
                          </button>
                        </div>

                        {/* View All Link */}
                        <div className="text-center mt-2">
                          <Link
                            href={`/tim-kiem?q=${encodeURIComponent(searchQuery)}`}
                            className="text-green-600 hover:text-green-800 text-sm font-medium inline-flex items-center gap-1 transition"
                            onClick={() => {
                              setSearchQuery("");
                              setSearchResults([]);
                            }}
                          >
                            Xem tất cả {totalResults} kết quả
                            <ChevronRight size={14} />
                          </Link>
                        </div>
                      </div>
                    )}
                  </>
                )}
              </div>
            )}
          </div>

          {/* Icons */}
          <div className="hidden md:flex items-center space-x-6 text-sm">
            <div className="flex flex-col items-center cursor-pointer hover:text-green-200 transition">
              <Store size={22} />
              <span className="text-xs mt-1">Cửa hàng</span>
            </div>

            <div className="flex flex-col items-center cursor-pointer hover:text-green-200 transition relative">
              <Heart size={22} />
              <span className="text-xs mt-1">Yêu thích</span>
              <span className="absolute -top-1 -right-2 bg-pink-500 text-white text-[10px] font-bold px-1.5 rounded-full">3</span>
            </div>

            {/* User Account với Avatar */}
            <div className="relative">
              <div
                className="flex flex-col items-center cursor-pointer hover:text-green-200 transition"
                onClick={handleAccountClick}
              >
                <div className="relative">
                  {isAuthenticated && user?.avatar ? (
                    <img
                      src={getAvatarUrl(user.avatar)}
                      alt={user.name}
                      className="w-8 h-8 rounded-full object-cover border-2 border-white"
                      onError={(e) => {
                        e.target.src = "/images/default-avatar.png";
                      }}
                    />
                  ) : (
                    <div className="w-8 h-8 rounded-full bg-green-200 flex items-center justify-center border-2 border-white">
                      <User size={16} className="text-green-800" />
                    </div>
                  )}
                </div>
                <span className="text-xs mt-1">
                  {isAuthenticated ? (user?.name?.split(' ').pop() || 'Tài khoản') : 'Tài khoản'}
                </span>
              </div>

              {userDropdownOpen && isAuthenticated && (
                <div className="absolute top-full right-0 mt-2 w-64 bg-white shadow-2xl rounded-xl border border-green-100 z-50">
                  {/* User Info */}
                  <div className="p-4 border-b border-green-100">
                    <div className="flex items-center gap-3">
                      <img
                        src={getAvatarUrl(user.avatar)}
                        alt={user.name}
                        className="w-12 h-12 rounded-full object-cover border-2 border-green-200"
                        onError={(e) => {
                          e.target.src = "/images/default-avatar.png";
                        }}
                      />
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-green-900 truncate">{user.name}</p>
                        <p className="text-sm text-gray-500 truncate">{user.email}</p>
                        <span className="inline-block bg-green-100 text-green-800 text-xs px-2 py-1 rounded-full mt-1 capitalize">
                          {user.roles}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Menu Items */}
                  <div className="p-2">
                    <Link
                      href="/profile"
                      className="flex items-center gap-3 px-3 py-2 text-green-800 hover:bg-green-50 rounded-lg transition"
                      onClick={() => setUserDropdownOpen(false)}
                    >
                      <User size={18} />
                      Thông tin tài khoản
                    </Link>
                    <Link
                      href="/don-hang"
                      className="flex items-center gap-3 px-3 py-2 text-green-800 hover:bg-green-50 rounded-lg transition"
                      onClick={() => setUserDropdownOpen(false)}
                    >
                      <ShoppingCart size={18} />
                      Đơn hàng của tôi
                    </Link>
                    <Link
                      href="/yeu-thich"
                      className="flex items-center gap-3 px-3 py-2 text-green-800 hover:bg-green-50 rounded-lg transition"
                      onClick={() => setUserDropdownOpen(false)}
                    >
                      <Heart size={18} />
                      Sản phẩm yêu thích
                    </Link>
                  </div>

                  {/* Logout */}
                  <div className="p-2 border-t border-green-100">
                    <button
                      onClick={handleLogout}
                      className="w-full flex items-center gap-3 px-3 py-2 text-red-600 hover:bg-red-50 rounded-lg transition"
                    >
                      <LogOut size={18} />
                      Đăng xuất
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Cart Icon */}
            <Link
              href="/gio-hang"
              className="flex flex-col items-center cursor-pointer hover:text-green-200 transition relative"
            >
              <ShoppingCart size={22} />
              <span className="text-xs mt-1">Giỏ hàng</span>
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-2 bg-yellow-400 text-gray-900 text-[10px] font-bold px-1.5 rounded-full min-w-[18px] h-[18px] flex items-center justify-center">
                  {cartCount > 99 ? '99+' : cartCount}
                </span>
              )}
            </Link>
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden flex items-center">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 hover:bg-green-700 rounded-lg transition"
            >
              {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </div>

      {/* Desktop menu - MENU ĐỘNG ĐẸP HƠN */}
      <nav className="hidden md:block bg-green-50/80 backdrop-blur text-green-900 border-t border-green-100 shadow-sm">
        <DynamicMenu variant="desktop" />
      </nav>

      {/* Mobile menu - MENU ĐỘNG ĐẸP HƠN */}
      {mobileMenuOpen && (
        <nav className="md:hidden bg-white shadow-lg border-t border-green-100 z-50">
          <div className="flex flex-col px-4 py-4 space-y-2">
            {/* Mobile Search */}
            <div className="pb-4 border-b border-green-100">
              <form onSubmit={handleSearchSubmit} className="relative">
                <input
                  type="text"
                  placeholder="Tìm kiếm sản phẩm..."
                  className="w-full rounded-full pl-4 pr-10 py-2 text-gray-800 bg-gray-100 border border-transparent focus:outline-none focus:border-green-400 focus:ring-2 focus:ring-green-400 transition"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
                <button
                  type="submit"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-green-700"
                >
                  <Search size={18} />
                </button>
              </form>
            </div>

            {/* Dynamic Mobile Menu */}
            <DynamicMenu
              variant="mobile"
              onItemClick={handleMobileMenuClose}
            />

            {/* Mobile auth section */}
            <div className="border-t border-green-100 pt-4 mt-4">
              {isAuthenticated ? (
                <>
                  <div className="px-3 py-2 text-green-900">
                    <div className="flex items-center gap-3 mb-2">
                      <img
                        src={getAvatarUrl(user.avatar)}
                        alt={user.name}
                        className="w-10 h-10 rounded-full object-cover border-2 border-green-200"
                        onError={(e) => {
                          e.target.src = "/images/default-avatar.png";
                        }}
                      />
                      <div>
                        <p className="font-semibold">{user.name}</p>
                        <p className="text-sm text-gray-500">{user.email}</p>
                      </div>
                    </div>
                  </div>
                  <Link
                    href="/profile"
                    className="block px-3 py-2 text-green-800 hover:bg-green-50 rounded-lg transition"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    Thông tin tài khoản
                  </Link>
                  <Link
                    href="/don-hang"
                    className="block px-3 py-2 text-green-800 hover:bg-green-50 rounded-lg transition"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    Đơn hàng của tôi
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="w-full text-left px-3 py-2 text-red-600 hover:bg-red-50 rounded-lg transition flex items-center"
                  >
                    <LogOut size={16} className="mr-2" />
                    Đăng xuất
                  </button>
                </>
              ) : (
                <>
                  <Link
                    href="/dang-nhap"
                    className="block px-3 py-2 text-green-800 hover:bg-green-50 rounded-lg transition"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    Đăng nhập
                  </Link>
                  <Link
                    href="/dang-ky"
                    className="block px-3 py-2 text-green-800 hover:bg-green-50 rounded-lg transition"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    Đăng ký
                  </Link>
                </>
              )}
            </div>
          </div>
        </nav>
      )}
    </header>
  );
}